// server/src/vapi.ts
import { VapiClient } from '@vapi-ai/server-sdk';

const DEFAULT_BASE = 'https://api.vapi.ai';
const trimTrailingSlashes = (v: string) => v.replace(/\/+$/, '');

type VapiError = Error & { status?: number; url?: string };

const resolveToken = () => {
  const token = process.env.VAPI_API_KEY;
  if (token) return token;
  const err = new Error('Missing VAPI_API_KEY') as VapiError;
  err.status = 500;
  throw err;
};

const resolveBaseUrl = () =>
  trimTrailingSlashes(process.env.VAPI_API_BASE_URL ?? DEFAULT_BASE);

let cachedClient: VapiClient | null = null;
let cachedConfig: { token: string; baseUrl: string } | null = null;

export const getVapiClient = () => {
  const token = resolveToken();
  const baseUrl = resolveBaseUrl();
  if (cachedClient && cachedConfig?.token === token && cachedConfig?.baseUrl === baseUrl) {
    return cachedClient;
  }
  cachedClient = new VapiClient({ token, baseUrl });
  cachedConfig = { token, baseUrl };
  return cachedClient;
};

const createHeaders = (initHeaders?: HeadersInit, body?: unknown) => {
  const headers = new Headers(initHeaders);
  if (body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return headers;
};

export async function vapi<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const token = resolveToken();
  const base = resolveBaseUrl();
  const normalized = path.startsWith('/') ? path : `/${path}`;

  if (/^\/v\d+\//.test(normalized)) {
    const e = new Error(
      `Do not pass versioned paths to vapi(): received "${normalized}". Use unversioned paths like "/assistant".`
    ) as VapiError;
    e.status = 500;
    throw e;
  }

  const url = `${base}${normalized}`;
  const headers = createHeaders(init.headers, init.body);
  headers.set('Authorization', `Bearer ${token}`);

  const resp = await fetch(url, { ...init, headers });
  const text = await resp.text();
  if (!resp.ok) {
    const e = new Error(text || `${resp.status} ${resp.statusText}`) as VapiError;
    e.status = resp.status;
    e.url = url;
    throw e;
  }
  if (!text) return null as T;
  try { return JSON.parse(text) as T; } catch { return text as unknown as T; }
}
