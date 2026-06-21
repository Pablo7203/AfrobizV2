import type {
  DirectusFileReference,
  DirectusQueryParams,
} from "@/types/directus";

export type DirectusFetchOptions = RequestInit & {
  token?: string;
};

export class DirectusApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "DirectusApiError";
  }
}

export function getDirectusUrl() {
  const url = process.env.NEXT_PUBLIC_DIRECTUS_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

export function getRevalidateSeconds() {
  const value = Number(process.env.DIRECTUS_REVALIDATE_SECONDS ?? 60);
  return Number.isFinite(value) ? value : 60;
}

export function directusAssetUrl(
  file: DirectusFileReference | undefined,
  options: {
    width?: number;
    height?: number;
    quality?: number;
    fit?: "cover" | "contain" | "inside" | "outside";
  } = {},
) {
  const baseUrl = getDirectusUrl();
  if (!baseUrl || !file) return undefined;

  const id = typeof file === "string" ? file : file.id;
  const url = new URL(`${baseUrl}/assets/${id}`);

  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export function buildDirectusUrl(path: string, params: DirectusQueryParams = {}) {
  const baseUrl = getDirectusUrl();
  if (!baseUrl) {
    throw new DirectusApiError("NEXT_PUBLIC_DIRECTUS_URL is not configured.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

export async function directusFetch<T>(
  path: string,
  params: DirectusQueryParams = {},
  init: DirectusFetchOptions = {},
) {
  const url = buildDirectusUrl(path, params);
  const { token, ...requestInit } = init;
  const isFormData =
    typeof FormData !== "undefined" && requestInit.body instanceof FormData;
  const hasBody = requestInit.body !== undefined;
  const response = await fetch(url, {
    ...requestInit,
    headers: {
      Accept: "application/json",
      ...(hasBody && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...requestInit.headers,
    },
    next: {
      ...(requestInit.next ?? {}),
    },
  });

  if (!response.ok) {
    throw new DirectusApiError(
      `Directus request failed for ${path}.`,
      response.status,
    );
  }

  if (response.status === 204) {
    return null as T;
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function safeDirectusFetch<T>(
  path: string,
  params: DirectusQueryParams = {},
  fallback: T,
  init: DirectusFetchOptions = {},
) {
  try {
    return await directusFetch<T>(path, params, init);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(error);
    }

    return fallback;
  }
}
