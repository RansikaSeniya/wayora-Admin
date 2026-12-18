export const API_BASE_URL =
  process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://127.0.0.1:8000/api/admin";

export class ApiError extends Error {
  status: number;
  errorCode: string;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status = 500,
    errorCode = "API_ERROR",
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  token?: string | null;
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
    fallbackError = "Unable to communicate with the Wayora Admin API.",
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

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the Wayora backend API. Ensure Laravel is running on http://127.0.0.1:8000.",
      0,
      "NETWORK_ERROR"
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      typeof data?.message === "string" && data.message.trim() !== ""
        ? data.message
        : fallbackError;
    throw new ApiError(
      message,
      res.status,
      typeof data?.error_code === "string" ? data.error_code : "API_ERROR",
      data?.errors
    );
  }

  return data as T;
}

/**
 * Planned Laravel Admin API endpoints (ready for backend integration):
 * - POST   /api/admin/login
 * - POST   /api/admin/logout
 * - GET    /api/admin/overview
 * - GET    /api/admin/orders, PATCH /api/admin/orders/{id}
 * - GET    /api/admin/recipes, POST /api/admin/recipes, PATCH /api/admin/recipes/{id}, DELETE /api/admin/recipes/{id}
 * - GET    /api/admin/meal-plans, PATCH /api/admin/meal-plans/{id}
 * - GET    /api/admin/customers
 * - GET    /api/admin/reviews, PATCH /api/admin/reviews/{id}, DELETE /api/admin/reviews/{id}
 * - GET    /api/admin/inquiries, PATCH /api/admin/inquiries/{id}
 */
