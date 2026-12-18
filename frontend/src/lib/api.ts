export const API_BASE_URL =
  process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://127.0.0.1:8001/api/admin";

export class ApiError extends Error {
  status: number;
  errorCode: string;

  constructor(message: string, status = 500, errorCode = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function sanitizeApiError(message: string, fallback: string): string {
  const lower = message.toLowerCase();
  if (
    lower.includes("sqlstate") ||
    lower.includes("select ") ||
    lower.includes("insert into") ||
    lower.includes("update ") ||
    lower.includes("er_") ||
    lower.includes("stack trace")
  ) {
    return fallback;
  }
  return message;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
  fallbackError?: string;
}

export async function adminApiRequest<T = unknown>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    token,
    timeoutMs = 12000,
    fallbackError = "Something went wrong while talking to the Wayora Admin API.",
  } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "Request timed out. Check that the Wayora Admin backend and MySQL are responsive.",
        408,
        "TIMEOUT_ERROR"
      );
    }
    throw new ApiError(
      "Cannot reach Wayora Admin backend on http://127.0.0.1:8001. Run `npm run dev` in backend/.",
      0,
      "NETWORK_ERROR"
    );
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const rawMessage =
      typeof data?.message === "string" && data.message.trim() !== ""
        ? data.message
        : fallbackError;
    throw new ApiError(
      sanitizeApiError(rawMessage, fallbackError),
      res.status,
      typeof data?.error_code === "string" ? data.error_code : "API_ERROR"
    );
  }

  return data as T;
}
