/**
 * Resolves public/asset URLs safely under Vite's configured `base`
 * (e.g. `/hibrahim-nsita-official-site/` on GitHub Pages).
 */
export function getBasePath(): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  if (rawBase === '/') return '';
  return rawBase.replace(/\/+$/, '');
}

export function resolvePublicAssetUrl(src: string): string {
  if (!src) return '';
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('blob:')
  ) {
    return src;
  }
  const basePath = getBasePath();
  if (!basePath) {
    return src.startsWith('/') ? src : `/${src}`;
  }
  if (src === basePath || src.startsWith(`${basePath}/`)) {
    return src;
  }
  const normalizedSrc = src.startsWith('/') ? src : `/${src}`;
  return `${basePath}${normalizedSrc}`;
}
