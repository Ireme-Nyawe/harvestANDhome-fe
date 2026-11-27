import { cookies } from "next/headers";

const ACCESS_COOKIE = "farm_access";
const REFRESH_COOKIE = "farm_refresh";
const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

type RouteContext = { params: Promise<{ path: string[] }> };
type TokenPayload = { access?: unknown; refresh?: unknown };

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
    console.error("Could not refresh the marketplace session.", cause);
    throw cause;
  }
}

async function forward(url: string, request: Request, accessToken: string | undefined, body: ArrayBuffer | undefined) {
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (key !== "host" && key !== "content-length" && key !== "origin") headers.set(key, value);
  });
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(url, { method: request.method, headers, body, cache: "no-store" });
}

async function handle(request: Request, context: RouteContext) {
  const { path } = await context.params;
  if (!path.length) return Response.json({ detail: "Missing API path." }, { status: 400 });

  const base = process.env.API_BASE_URL?.replace(/\/+$/, "");
  if (!base) return Response.json({ detail: "API_BASE_URL is not configured." }, { status: 500 });

  const store = await cookies();
  const refreshToken = store.get(REFRESH_COOKIE)?.value;
  let accessToken = store.get(ACCESS_COOKIE)?.value;
  const suffix = path.map((segment) => encodeURIComponent(segment)).join("/");
  const search = new URL(request.url).search;
  const upstreamUrl = `${base}/api/${suffix}/${search}`;
  const body = request.method === "GET" || request.method === "HEAD"
    ? undefined
    : await request.arrayBuffer();

  let upstream: Response;
  try {
    upstream = await forward(upstreamUrl, request, accessToken, body);
    if (upstream.status === 401 && refreshToken) {
      const tokens = await attemptRefresh(base, refreshToken);
      if (!tokens) {
        clearTokens(store);
        return Response.json(
          { detail: "Your session has expired. Please sign in again." },
          { status: 401, headers: { "X-Session-Expired": "true" } },
        );
      }
      accessToken = tokens.access;
      store.set(ACCESS_COOKIE, tokens.access, cookieOptions(tokenExpiry(tokens.access, ACCESS_MAX_AGE)));
      store.set(REFRESH_COOKIE, tokens.refresh, cookieOptions(tokenExpiry(tokens.refresh, REFRESH_MAX_AGE)));
      upstream = await forward(upstreamUrl, request, accessToken, body);
      if (upstream.status === 401) {
        clearTokens(store);
        return Response.json(
          { detail: "Your session has expired. Please sign in again." },
          { status: 401, headers: { "X-Session-Expired": "true" } },
        );
      }
    }
  } catch (cause) {
    console.error("Could not reach the marketplace API.", cause);
    return Response.json({ detail: "The marketplace service is currently unavailable." }, { status: 502 });
  }

  if (upstream.status === 204 || upstream.status === 205) return new Response(null, { status: upstream.status });
  const responseText = await upstream.text();
  const responseType = upstream.headers.get("content-type") ?? "";
  if (responseType.includes("application/json") && responseText) {
    try {
      return Response.json(JSON.parse(responseText), { status: upstream.status });
    } catch {
      return Response.json({ detail: "The marketplace service returned an invalid response." }, { status: 502 });
    }
  }
  return new Response(responseText, {
    status: upstream.status,
    headers: { "Content-Type": responseType || "text/plain; charset=utf-8" },
  });
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
