// Simple API client and endpoints configuration
// Central place to configure base URL and endpoints.

const API_BASE = import.meta.env.VITE_REACT_APP_API_BASE || '';
// Base URL for the statements fetch API (distinct from general API base)
const FETCH_BASE = import.meta.env.VITE_REACT_APP_FETCH_BASE || 'http://10.132.227.39:9005';

export const ENDPOINTS = {
  me: '/api/me',
  login: '/api/login',
  logout: '/api/logout',
  // New unified fetch endpoint for statements (supports json/csv/txt/xlsx via `format`)
  statements: `${FETCH_BASE}/api/fetch`, // expects: msisdn, fromDate, toDate, format=json
  statementsExport: `${FETCH_BASE}/api/fetch`, // expects: msisdn, fromDate, toDate, format=csv|txt|xlsx
};

export async function apiFetch(path: string, options: any = {}) {
  const url = path.startsWith('http') ? path : API_BASE + path;
  const dev = import.meta.env.MODE !== 'production';
  try {
    if (dev) console.info('[apiFetch] →', options.method || 'GET', url, options.body ? { body: options.body } : '');
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      cache: 'no-store', // <-- Force no cache
      ...options,
    });
    if (dev) console.info('[apiFetch] ←', res.status, res.statusText, 'CT:', res.headers.get('content-type'));
    return res;
  } catch (e) {
    if (dev) console.error('[apiFetch] Network error for', url, e);
  }
}

async function parseError(res: Response) {
  let text;
  try {
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const data = await res.json();
      text = data?.message || data?.error || JSON.stringify(data);
    } else {
      text = await res.text();
    }
  } catch {
    text = res.statusText || 'Request failed';
  }
  if (res.status === 401) {
    return 'Authentication failed. Please login and try again.' + (text ? ` (${text})` : '');
  }
  if (res.status === 403) {
    return 'You do not have permission to perform this action.' + (text ? ` (${text})` : '');
  }
  return text || `Request failed with status ${res.status}`;
}

export async function getJSON(path: string, params?: any) {
  const search = params ? '?' + new URLSearchParams(params).toString() : '';
  const url = path + search;
  const res = await apiFetch(url, { method: 'GET', headers: {} });
  if (!res.ok) throw new Error(await parseError(res));
  try {
    const json = await res.json();
    if (import.meta.env.MODE !== 'production') console.debug('[getJSON]', url, '→ parsed JSON keys:', typeof json === 'object' && json ? Object.keys(json).slice(0,5) : typeof json);
    return json;
  } catch (e) {
    if (import.meta.env.MODE !== 'production') console.error('[getJSON] Failed to parse JSON from', url, e);
    throw e;
  }
}

export async function postJSON(path: string, body: any) {
  const res = await apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

// Download a file (blob) from an endpoint with optional query parameters.
// It attempts to read filename from Content-Disposition; falls back to provided fallbackName.
export async function downloadFrom(path: string, { params, method = 'GET', body, fallbackName = 'download' }: any = {}) {
  const search = params ? '?' + new URLSearchParams(params).toString() : '';
  const url = path + search;
  if (import.meta.env.MODE !== 'production') console.info('[downloadFrom] →', method, url);
  const res = await apiFetch(url, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : {},
  });
  if (!res.ok) throw new Error(await parseError(res));
  const blob = await res.blob();
  if (import.meta.env.MODE !== 'production') console.info('[downloadFrom] blob size:', blob.size);
  // Try parse filename
  let filename = fallbackName;
  const cd = res.headers.get('Content-Disposition') || res.headers.get('content-disposition');
  if (cd) {
    const match = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(cd);
    const name = decodeURIComponent(match?.[1] || match?.[2] || '');
    if (name) filename = name;
  }
  const urlObj = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = urlObj;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(urlObj);
}