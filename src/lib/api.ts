import { ApiError, getApiErrorMessage, type ApiErrorPayload } from "@/lib/api-error";

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/auth/${path}`, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (response.status === 204 || response.status === 205) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  const payload: ApiErrorPayload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (
      response.status === 401 &&
      response.headers.get("x-session-expired") === "true" &&
      typeof window !== "undefined" &&
      window.location.pathname !== "/join"
    ) {
      window.dispatchEvent(new Event("auth:session-expired"));
    }
    throw new ApiError(getApiErrorMessage(payload, response.status), response.status, payload);
  }
  return payload as T;
}

export async function backendApiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/backend/${path.replace(/^\/+|\/+$/g, "")}`, {
    ...init,
    credentials: "same-origin",
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload: ApiErrorPayload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    if (
      response.status === 401 &&
      response.headers.get("x-session-expired") === "true" &&
      typeof window !== "undefined" &&
      window.location.pathname !== "/join"
    ) {
      window.dispatchEvent(new Event("auth:session-expired"));
    }
    throw new ApiError(getApiErrorMessage(payload, response.status), response.status, payload);
  }

  if (response.status === 204) return undefined as T;
  return payload as T;
}
