import { cookies } from "next/headers";

const ACCESS_COOKIE = "farm_access";
const REFRESH_COOKIE = "farm_refresh";
const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

type RouteContext = { params: Promise<{ path: string[] }> };
type TokenPayload = { access?: unknown; refresh?: unknown; [key: string]: unknown };

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function tokenExpiry(token: string, fallback: number): number {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")) as { exp?: number };
    if (typeof payload.exp === "number") return Math.max(0, payload.exp - Math.floor(Date.now() / 1000));
  } catch {
    return fallback;
  }
  return fallback;
}

function clearTokens(store: Awaited<ReturnType<typeof cookies>>) {
  store.set(ACCESS_COOKIE, "", cookieOptions(0));
  store.set(REFRESH_COOKIE, "", cookieOptions(0));
}

function apiBaseUrl(): string {
  const base = process.env.API_BASE_URL;
  if (!base) throw new Error("API_BASE_URL is not configured.");
  return base.replace(/\/+$/, "");
}

async function forward(
  url: string,
  method: string,
  body: string | undefined,
  contentType: string | null,
  accessToken?: string,
) {
  const headers = new Headers();
  if (contentType) headers.set("Content-Type", contentType);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(url, { method, headers, body, cache: "no-store" });
}

async function refreshAccess(baseUrl: string, refreshToken: string) {
  const response = await fetch(`${baseUrl}/api/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const payload = await response.json() as TokenPayload;
  if (typeof payload.access !== "string") return null;
  return {
    access: payload.access,
    refresh: typeof payload.refresh === "string" ? payload.refresh : refreshToken,
  };
}

async function attemptRefresh(baseUrl: string, refreshToken: string) {
  try {
    return await refreshAccess(baseUrl, refreshToken);
  } catch (cause) {
    console.error("Could not refresh the account session.", cause);
    return null;
  }
}

async function handle(request: Request, context: RouteContext) {
  const { path } = await context.params;
  const store = await cookies();

  if (path.length === 1 && path[0] === "logout" && request.method === "POST") {
    clearTokens(store);
    return Response.json({ success: true });
  }

  const origin = request.headers.get("origin");
  if (request.method !== "GET" && origin && origin !== new URL(request.url).origin) {
    return Response.json({ detail: "Cross-origin request rejected." }, { status: 403 });
  }

  let baseUrl: string;
  try {
    baseUrl = apiBaseUrl();
  } catch (cause) {
    return Response.json(
      { detail: cause instanceof Error ? cause.message : "API_BASE_URL is not configured." },
      { status: 500 },
    );
  }

  const suffix = path.map((segment) => encodeURIComponent(segment)).join("/");
  const upstreamUrl = `${baseUrl}/api/auth/${suffix}/${new URL(request.url).search}`;
  const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
  const contentType = request.headers.get("content-type");
  let accessToken = store.get(ACCESS_COOKIE)?.value;
  const refreshToken = store.get(REFRESH_COOKIE)?.value;

  if (path.length === 1 && path[0] === "refresh" && request.method === "POST") {
    if (!refreshToken) {
      clearTokens(store);
      return Response.json(
        { detail: "Your session has expired. Please sign in again." },
        { status: 401, headers: { "X-Session-Expired": "true" } },
      );
    }
    const tokens = await attemptRefresh(baseUrl, refreshToken);
    if (!tokens) {
      clearTokens(store);
      return Response.json(
        { detail: "Your session has expired. Please sign in again." },
        { status: 401, headers: { "X-Session-Expired": "true" } },
      );
    }
    store.set(ACCESS_COOKIE, tokens.access, cookieOptions(tokenExpiry(tokens.access, ACCESS_MAX_AGE)));
    store.set(REFRESH_COOKIE, tokens.refresh, cookieOptions(tokenExpiry(tokens.refresh, REFRESH_MAX_AGE)));
    return Response.json({ success: true });
  }

  let upstream: Response;
  try {
    upstream = await forward(upstreamUrl, request.method, body, contentType, accessToken);
    if (upstream.status === 401 && path[0] !== "login" && path[0] !== "register") {
      const tokens = refreshToken ? await attemptRefresh(baseUrl, refreshToken) : null;
      if (!tokens) {
        const sessionExpired = Boolean(refreshToken || accessToken);
        clearTokens(store);
        return Response.json(
          { detail: "Your session has expired. Please sign in again." },
          {
            status: 401,
            headers: sessionExpired ? { "X-Session-Expired": "true" } : undefined,
          },
        );
      }
      accessToken = tokens.access;
      store.set(ACCESS_COOKIE, tokens.access, cookieOptions(tokenExpiry(tokens.access, ACCESS_MAX_AGE)));
      store.set(REFRESH_COOKIE, tokens.refresh, cookieOptions(tokenExpiry(tokens.refresh, REFRESH_MAX_AGE)));
      upstream = await forward(upstreamUrl, request.method, body, contentType, accessToken);
      if (upstream.status === 401) {
        clearTokens(store);
        return Response.json(
          { detail: "Your session has expired. Please sign in again." },
          { status: 401, headers: { "X-Session-Expired": "true" } },
        );
      }
    }
  } catch (cause) {
    console.error("Could not reach the account API.", cause);
    return Response.json({ detail: "The account service is currently unavailable." }, { status: 502 });
  }

  const responseText = await upstream.text();
  let responseBody: unknown = responseText;
  const responseType = upstream.headers.get("content-type") ?? "";
  if (responseType.includes("application/json") && responseText) {
    try {
      responseBody = JSON.parse(responseText) as unknown;
    } catch {
      return Response.json({ detail: "The account service returned an invalid response." }, { status: 502 });
    }
  }

  if (upstream.ok && path.length === 1 && path[0] === "login") {
    if (!responseBody || typeof responseBody !== "object" || Array.isArray(responseBody)) {
      return Response.json({ detail: "The account service returned an invalid login response." }, { status: 502 });
    }
    const tokens = responseBody as TokenPayload;
    if (typeof tokens.access !== "string" || typeof tokens.refresh !== "string") {
      return Response.json({ detail: "The account service did not return valid login tokens." }, { status: 502 });
    }
    store.set(ACCESS_COOKIE, tokens.access, cookieOptions(tokenExpiry(tokens.access, ACCESS_MAX_AGE)));
    store.set(REFRESH_COOKIE, tokens.refresh, cookieOptions(tokenExpiry(tokens.refresh, REFRESH_MAX_AGE)));
    const safePayload = { ...tokens };
    delete safePayload.access;
    delete safePayload.refresh;
    return Response.json(safePayload, { status: upstream.status });
  }

  if (upstream.status === 204 || upstream.status === 205) return new Response(null, { status: upstream.status });
  if (responseType.includes("application/json")) {
    return Response.json(responseBody, { status: upstream.status });
  }
  return new Response(responseText, {
    status: upstream.status,
    headers: { "Content-Type": responseType || "text/plain; charset=utf-8" },
  });
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
