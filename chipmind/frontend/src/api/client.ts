import axios, { AxiosError } from "axios";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api/v1";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5 * 60 * 1000,
});

// Every request/response goes through here, so this is the single place
// that answers "which URL did the frontend actually call, and what came
// back" - check the browser console when a call looks like it silently
// failed or hit the wrong endpoint.
apiClient.interceptors.request.use((config) => {
  const fullUrl = `${config.baseURL ?? ""}${config.url ?? ""}`;
  console.log(
    `[api] -> ${(config.method ?? "get").toUpperCase()} ${fullUrl}`,
    config.params ?? "",
    config.data ?? "",
  );
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log(
      `[api] <- ${response.status} ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      const fullUrl = `${error.config?.baseURL ?? ""}${error.config?.url ?? ""}`;
      if (error.response) {
        console.error(
          `[api] <- ${error.response.status} ${fullUrl}`,
          error.response.data,
        );
      } else {
        console.error(`[api] <- NO RESPONSE ${fullUrl}`, error.message);
      }
    } else {
      console.error("[api] <- unexpected error", error);
    }
    return Promise.reject(error);
  },
);

export class ApiError extends Error {
  status: number | null;
  detail: unknown;

  constructor(message: string, status: number | null, detail: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function extractDetailMessage(detail: unknown): string | null {
  if (!detail) return null;

  if (typeof detail === "string") return detail;

  if (typeof detail === "object" && detail !== null) {
    const record = detail as Record<string, unknown>;

    if (typeof record.detail === "string") return record.detail;
    if (typeof record.reason === "string") return record.reason;
    if (typeof record.error === "string") return record.error;
  }

  return null;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;

    if (!axiosError.response) {
      return new ApiError(
        "Backend unavailable. Is the ChipMind API server running?",
        null,
        null,
      );
    }

    const detail = axiosError.response.data;
    const message =
      extractDetailMessage(detail) ??
      axiosError.message ??
      "Request failed";

    return new ApiError(message, axiosError.response.status, detail);
  }

  if (error instanceof Error) {
    return new ApiError(error.message, null, null);
  }

  return new ApiError("Unknown error", null, null);
}
