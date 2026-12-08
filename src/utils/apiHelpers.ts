function extractMessage(data: any, status: number): string {
  if (!data) return `Ошибка запроса: ${status}`;
  if (typeof data === 'string') return data;
  if (data.detail || data.error || data.message) return data.detail || data.error || data.message;
  const parts = Object.entries(data).map(([k, v]) => `${k}: ${[v].flat().join(', ')}`);
  return parts.join('; ') || `Ошибка запроса: ${status}`;
}

export class ApiError extends Error {
  constructor(public status: number, public data: any) {
    super(extractMessage(data, status));
  }
}

const SAFE = ['GET', 'HEAD', 'OPTIONS'];

function getCookie(name: string) {
  const v = document.cookie.split('; ').find(c => c.startsWith(name + '='))?.split('=')[1];
  return v ? decodeURIComponent(v) : '';
}

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

export async function apiFetch(url: string, options: RequestInit = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);
  if (!SAFE.includes(method)) headers.set('X-CSRFToken', getCookie('csrftoken'));

  const response = await fetch(url, { ...options, headers, credentials: 'include' });

  // сессия истекла или разлогинили в другой вкладке
  if (response.status === 401) onUnauthorized?.();
  return response;
}

async function request(url: string, options: RequestInit = {}) {
  const response = await apiFetch(url, options);
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);   // не JSON — не падаем
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  get:       (url: string) => request(url),
  post:      (url: string, body: unknown) => request(url, json('POST', body)),
  put:       (url: string, body: unknown) => request(url, json('PUT', body)),
  patch:     (url: string, body: unknown) => request(url, json('PATCH', body)),
  delete:    (url: string) => request(url, { method: 'DELETE' }),
  postForm:  (url: string, fd: FormData) => request(url, { method: 'POST', body: fd }),   // Content-Type не ставим: браузер сам добавит boundary
  patchForm: (url: string, fd: FormData) => request(url, { method: 'PATCH', body: fd }),
};