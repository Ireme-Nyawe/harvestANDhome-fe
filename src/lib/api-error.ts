export type ApiErrorPayload = Record<string, unknown> | string | null;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly payload: ApiErrorPayload,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function formatApiError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : "Something went wrong. Please try again.";
  }
  if (error.payload && typeof error.payload === "object") {
    const fieldErrors = Object.entries(error.payload)
      .filter(([, value]) => Array.isArray(value) || typeof value === "string")
      .map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(" ") : value}`)
      .join(" ");
    if (fieldErrors) return fieldErrors;
  }
  return error.message;
}

export function getApiErrorMessage(payload: ApiErrorPayload, status: number): string {
  if (typeof payload === "string" && payload) return payload;
  if (payload && typeof payload === "object") {
    if (typeof payload.detail === "string") return payload.detail;
    if (typeof payload.message === "string") return payload.message;
    const fieldErrors = Object.entries(payload)
      .filter(([, value]) => Array.isArray(value) || typeof value === "string")
      .map(([field, value]) => `${field}: ${Array.isArray(value) ? value.join(" ") : value}`)
      .join(" ");
    if (fieldErrors) return fieldErrors;
  }
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You don’t have permission to do that.";
  if (status === 404) return "The requested account resource could not be found.";
  return "The request could not be completed. Please try again.";
}
