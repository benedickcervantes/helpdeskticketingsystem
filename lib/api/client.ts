export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';
export const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

const TOKEN_KEY = 'helpdesk_access_token';
const REFRESH_KEY = 'helpdesk_refresh_token';
export const SESSION_EXPIRED_EVENT = 'helpdesk:session-expired';
export const TOKEN_REFRESHED_EVENT = 'helpdesk:token-refreshed';

let refreshInFlight: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

function notifySessionExpired(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
}

function notifyTokenRefreshed(accessToken: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(TOKEN_REFRESHED_EVENT, { detail: { accessToken } }),
  );
}

function isAuthFailureStatus(status: number): boolean {
  return status === 401 || status === 403;
}

/**
 * Error thrown for any non-2xx API response. `status`, `code` (stable machine
 * readable, e.g. NOT_FOUND) and `requestId` come from the API's standard error
 * body; `requestId` matches the server log line, so quote it when reporting.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly requestId?: string;

  constructor(
    message: string,
    status: number,
    details: { code?: string; requestId?: string } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = details.code;
    this.requestId = details.requestId;
  }
}

/** Human-readable text for anything thrown while calling the API. */
export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  return fallback;
}

type ErrorBody = { message: string; code?: string; requestId?: string };

async function readErrorBody(res: Response): Promise<ErrorBody> {
  const body: ErrorBody = { message: `Request failed (${res.status})` };
  try {
    const err = (await res.json()) as {
      message?: string | string[];
      code?: string;
      requestId?: string;
    };
    if (Array.isArray(err.message)) body.message = err.message.join(', ');
    else if (err.message) body.message = err.message;
    body.code = err.code;
    body.requestId = err.requestId;
  } catch {
    /* ignore */
  }
  return body;
}

function isRateLimitMessage(message: string): boolean {
  const value = message.toLowerCase();
  return (
    value.includes('throttlerexception') ||
    value.includes('too many requests') ||
    value.includes('too many attempts') ||
    value.includes('rate limit')
  );
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
      const res = await fetch(`${API_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        clearTokens();
        notifySessionExpired();
        return null;
      }

      const data = (await res.json()) as {
        access_token: string;
        refresh_token: string;
      };
      setTokens(data.access_token, data.refresh_token);
      notifyTokenRefreshed(data.access_token);
      return data.access_token;
    } catch {
      clearTokens();
      notifySessionExpired();
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export type ApiFetchOptions = RequestInit & {
  headers?: Record<string, string>;
};

export async function apiFetch<T = any>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T | null> {
  const url = path.startsWith('http') ? path : `${API_URL}${path}`;
  const headers: Record<string, string> = {
    'x-api-key': API_KEY,
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const token = getAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(url, { ...options, headers });
  let preReadBody: ErrorBody | null = null;

  if (isAuthFailureStatus(res.status) && getRefreshToken()) {
    let shouldAttemptRefresh = res.status === 401;
    if (res.status === 403) {
      // Backend currently returns 403 for expired sessions; preserve that while
      // avoiding refresh/logout on genuine RBAC 403 permission denials.
      preReadBody = await readErrorBody(res);
      shouldAttemptRefresh = preReadBody.message.toLowerCase().includes('session expired');
    }

    if (shouldAttemptRefresh) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        headers.Authorization = `Bearer ${newToken}`;
        res = await fetch(url, { ...options, headers });
        preReadBody = null;
      }
    }
  }

  if (!res.ok) {
    const body = preReadBody ?? (await readErrorBody(res));
    let message: string = body.message;

    if (res.status === 429 || isRateLimitMessage(message)) {
      const alreadyFriendly = /please wait/i.test(message);
      if (!alreadyFriendly) {
        message =
          'You have made too many attempts. Please wait about a minute, then try again.';
      }
    }

    if (
      isAuthFailureStatus(res.status) &&
      message.toLowerCase().includes('session expired')
    ) {
      clearTokens();
      notifySessionExpired();
    }

    // Server faults: add a short reference so the user can quote it to IT.
    if (res.status >= 500 && body.requestId) {
      message = `${message} (Ref: ${body.requestId.slice(0, 8)})`;
    }

    throw new ApiError(message, res.status, {
      code: body.code,
      requestId: body.requestId,
    });
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : null;
}

export const api = {
  get: <T = any>(path: string, init?: Pick<RequestInit, 'signal'>) =>
    apiFetch<T>(path, init),
  post: <T = any>(path: string, body: unknown) =>
    apiFetch<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
  patch: <T = any>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T = any>(path: string) =>
    apiFetch<T>(path, { method: 'DELETE' }),
};
