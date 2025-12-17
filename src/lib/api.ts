const stripTrailingSlashes = (value: string) => {
  let trimmed = value;
  while (trimmed.endsWith("/")) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed;
};

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").trim();
const DEFAULT_API_ORIGIN = "http://localhost:8787";
const API_ORIGIN =
  stripTrailingSlashes(RAW_API_BASE || DEFAULT_API_ORIGIN) || DEFAULT_API_ORIGIN;

export const buildApiUrl = (path: string) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_ORIGIN}${normalizedPath}`;
};
