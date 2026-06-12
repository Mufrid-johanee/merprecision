/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';

export type ApiResult<T> = {
  success: boolean;
  message: string;
  data: T;
  errors: Record<string, string[] | string>;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors: Record<string, unknown> = {}
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const TOKEN_KEY = 'medprecision_token';

export const tokenStorage = {
  get: (): string | null => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

type ForbiddenHandler = () => void;
let forbiddenHandler: ForbiddenHandler | null = null;
let forbiddenHandling = false;

function isRoleMismatch403(status: number, message: unknown): boolean {
  if (status !== 403 || !tokenStorage.get() || typeof message !== 'string') {
    return false;
  }
  const normalized = message.toLowerCase();
  return normalized.includes('permission') || normalized.includes('do not have permission');
}

function notifyForbidden(status: number, message: unknown): void {
  if (!isRoleMismatch403(status, message) || forbiddenHandling || !forbiddenHandler) return;
  forbiddenHandling = true;
  try {
    forbiddenHandler();
  } finally {
    window.setTimeout(() => {
      forbiddenHandling = false;
    }, 1500);
  }
}

/** Register handler for role-mismatch 403 responses from the API. */
export function setForbiddenHandler(handler: ForbiddenHandler | null): void {
  forbiddenHandler = handler;
}

function logBodyPreview(body: unknown): unknown {
  if (body === undefined || body === null) return body;
  if (typeof body === 'string') {
    return body.length > 200 ? `${body.slice(0, 200)}…` : body;
  }
  try {
    const str = JSON.stringify(body);
    return str.length > 400 ? `${str.slice(0, 400)}…` : body;
  } catch {
    return '[unserializable]';
  }
}

async function executeRequest<T>(
  url: string,
  options: RequestInit
): Promise<ApiResult<T>> {
  const method = (options.method ?? 'GET').toUpperCase();
  let parsedBody: unknown;
  if (typeof options.body === 'string') {
    try {
      parsedBody = JSON.parse(options.body);
    } catch {
      parsedBody = options.body;
    }
  }

  console.log('[API] Request:', method, url, logBodyPreview(parsedBody));

  const token = tokenStorage.get();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type'] && !headers['content-type']) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'omit',
    });

    let body: ApiResult<T>;
    try {
      body = (await response.json()) as ApiResult<T>;
    } catch {
      console.log('[API] Error:', 'Invalid server response', response.status);
      throw new ApiError('Invalid server response', response.status);
    }

    console.log('[API] Response:', response.status, logBodyPreview(body));

    if (!response.ok || !body.success) {
      console.log('[API] Error:', body.message || 'Request failed');
      if (response.status === 403) {
        notifyForbidden(response.status, body.message);
      }
      throw new ApiError(body.message || 'Request failed', response.status, body.errors as Record<string, string[]>);
    }

    return body;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const message = err instanceof Error ? err.message : 'Network error';
    console.log('[API] Error:', message);
    throw err;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  return executeRequest<T>(`${API_BASE}${path}`, options);
}

export async function apiRequestFormData<T>(
  path: string,
  formData: FormData,
  method: 'POST' | 'PUT' = 'POST'
): Promise<ApiResult<T>> {
  console.log('[API] Request:', method, `${API_BASE}${path}`, '[FormData]');
  const token = tokenStorage.get();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: formData,
      credentials: 'omit',
    });

    const body = (await response.json()) as ApiResult<T>;
    console.log('[API] Response:', response.status, logBodyPreview(body));

    if (!response.ok || !body.success) {
      console.log('[API] Error:', body.message || 'Request failed');
      if (response.status === 403) {
        notifyForbidden(response.status, body.message);
      }
      throw new ApiError(body.message || 'Request failed', response.status, body.errors as Record<string, string[]>);
    }
    return body;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.log('[API] Error:', err instanceof Error ? err.message : 'Network error');
    throw err;
  }
}
