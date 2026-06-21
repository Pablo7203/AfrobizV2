import { getDirectusUrl } from "@/lib/directus/client";
import type { DirectusFileReference } from "@/types/directus";

const placeholderSvg = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#f5f5f5"/><path d="M0 640h1200v160H0z" fill="#ff6b00" opacity=".12"/><text x="80" y="420" fill="#6b7280" font-family="Arial, sans-serif" font-size="42" font-weight="700">Afritechbizhub</text></svg>`,
);

export const placeholderAssetUrl = `data:image/svg+xml;charset=utf-8,${placeholderSvg}`;

export type AssetOptions = {
  width?: number;
  height?: number;
  quality?: number;
  fit?: "cover" | "contain" | "inside" | "outside";
};

export function getAssetUrl(
  file: DirectusFileReference | undefined,
  options: AssetOptions = {},
) {
  const baseUrl = getDirectusUrl();
  if (!baseUrl || !file) return placeholderAssetUrl;

  const id = typeof file === "string" ? file : file.id;
  if (!id) return placeholderAssetUrl;

  const url = new URL(`${baseUrl}/assets/${id}`);
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}
