const API_BASE_URL = import.meta.env.VITE_API_URL as string;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: response.statusText }));
    throw new ApiError(response.status, data.message || 'Request failed');
  }

  const text = await response.text();

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

async function uploadRequest<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: response.statusText }));
    throw new ApiError(response.status, data.message || 'Request failed');
  }

  return response.json() as Promise<T>;
}

async function requestWithRefresh<T>(path: string, options: RequestInit = {}): Promise<T> {
  try {
    return await request<T>(path, options);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      await request('/auth/refresh', { method: 'POST' });
      return await request<T>(path, options);
    }
    throw err;
  }
}

export const api = {
  get: <T>(path: string) => requestWithRefresh<T>(path),

  post: <T>(path: string, body?: unknown) =>
    requestWithRefresh<T>(path, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(path: string, body?: unknown) =>
    requestWithRefresh<T>(path, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string) => requestWithRefresh<T>(path, { method: 'DELETE' }),

  upload: <T>(path: string, formData: FormData) => uploadRequest<T>(path, formData),
};
