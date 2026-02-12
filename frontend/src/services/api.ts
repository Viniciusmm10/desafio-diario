import { API_BASE_URL } from "../config/environment";

type ApiError = {
  status: number;
  message: string;
  data?: unknown;
};

const buildUrl = (endpoint: string) => {
  const base = API_BASE_URL.replace(/\/$/, "");
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${base}${path}`;
};

const request = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
  const url = buildUrl(endpoint);

  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  const config: RequestInit = {
    ...options,
    headers
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    let data: any = null;

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const error: ApiError = {
        status: response.status,
        message:
          (data && (data.message || data.error)) ||
          "Erro na requisição",
        data
      };
      throw error;
    }

    return data as T;
  } catch (error: any) {
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      const networkError: ApiError = {
        status: 0,
        message: "Erro de conexão. Verifique sua internet."
      };
      throw networkError;
    }
    throw error;
  }
};

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: "GET" }),
  post: <T>(endpoint: string, body: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(body)
    })
};
