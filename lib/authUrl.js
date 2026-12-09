const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"])

function isLocalHost(hostname) {
  return LOCAL_HOSTS.has(hostname) || hostname.endsWith(".localhost") || hostname.endsWith(".test")
}

/**
 * Google (and most OAuth providers) reject plain-http redirect URIs for public
 * hosts with "redirect_uri_mismatch". If the deployment's AUTH_URL/NEXTAUTH_URL
 * was configured as http://example.com, Auth.js builds an http callback URL and
 * every social sign-in fails. Upgrade such URLs to https; leave local dev alone.
 */
export function toSecureAuthUrl(value) {
  if (!value || typeof value !== "string") return value
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return value
  }
  if (parsed.protocol !== "http:" || isLocalHost(parsed.hostname)) return value
  parsed.protocol = "https:"
  // Keep the caller's formatting (no forced trailing slash) when there is no path.
  const upgraded = parsed.toString()
  return value.endsWith("/") || parsed.pathname !== "/" ? upgraded : upgraded.replace(/\/$/, "")
}

export function normalizeAuthUrlEnv(env = process.env) {
  for (const key of ["AUTH_URL", "NEXTAUTH_URL"]) {
    if (env[key]) env[key] = toSecureAuthUrl(env[key])
  }
  return env
}
