const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean) ?? [];

function isWildcard(): boolean {
  return ALLOWED_ORIGINS.includes("*");
}

function isVercelPreview(origin: string): boolean {
  return origin.endsWith(".vercel.app");
}

function getAppUrl(): string | null {
  return process.env.NEXT_PUBLIC_APP_URL ?? null;
}

export function isAllowedOrigin(origin: string | null): boolean {
  // Same-origin requests (no Origin header) always pass
  if (!origin) return true;

  // Wildcard — allow everything
  if (isWildcard()) return true;

  // If ALLOWED_ORIGINS is configured, use it
  if (ALLOWED_ORIGINS.length > 0) {
    return ALLOWED_ORIGINS.includes(origin);
  }

  // Fallback: allow the app's own URL from env
  const appUrl = getAppUrl();
  if (appUrl && origin === appUrl) return true;

  // Fallback: allow any Vercel preview/production URL (*.vercel.app)
  if (isVercelPreview(origin)) return true;

  // Fallback: allow localhost in any port (dev)
  if (origin.startsWith("http://localhost:") || origin === "http://localhost") return true;

  return false;
}

export function getAllowedOrigin(origin: string | null): string {
  if (isWildcard()) return "*";
  if (origin && isAllowedOrigin(origin)) return origin;
  return ALLOWED_ORIGINS[0] ?? getAppUrl() ?? "";
}
