/**
 * Static-site utility helpers (backend removed).
 * All portfolio data is loaded directly from `src/data/resume.json` and `src/data/certificates.json`.
 */

export function resolveBackendAssetUrl(path?: string | null): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return path.startsWith("/") ? path : `/${path}`;
}

export function getResumeViewUrl(): string {
  return "/Hari_Sharma_Resume.pdf";
}

export function getResumeDownloadUrl(): string {
  return "/Hari_Sharma_Resume.pdf";
}

export function trackPageVisit(_pagePath: string): void {
  // No-op in static JSON mode (backend removed)
  void _pagePath;
}
