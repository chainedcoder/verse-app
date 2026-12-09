import crypto from "crypto"

export const ANON_SHARE_COOKIE = "verse_anon_shares"
const MAX_TRACKED_SHARES = 20

function getSecret() {
  return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "verse-anon-share-fallback-secret"
}

function createSignature(payload) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url")
}

export function signAnonShareIds(ids) {
  const uniqueIds = Array.from(new Set(ids.filter(id => typeof id === "string" && id.length > 0)))
    .slice(-MAX_TRACKED_SHARES)
  const payload = Buffer.from(JSON.stringify(uniqueIds), "utf8").toString("base64url")
  const signature = createSignature(payload)
  return `${payload}.${signature}`
}

export function verifyAnonShareIds(cookieValue) {
  if (!cookieValue || typeof cookieValue !== "string") return []
  const dotIndex = cookieValue.indexOf(".")
  if (dotIndex <= 0) return []

  const payload = cookieValue.slice(0, dotIndex)
  const signature = cookieValue.slice(dotIndex + 1)
  if (!payload || !signature) return []

  try {
    const expected = createSignature(payload)
    const sigBuf = Buffer.from(signature, "utf8")
    const expBuf = Buffer.from(expected, "utf8")
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return []
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    if (!Array.isArray(parsed)) return []
    return parsed.filter(id => typeof id === "string" && id.length > 0)
  } catch {
    return []
  }
}

export function addAnonShareId(existingIds, poemId) {
  const filtered = existingIds.filter(id => id !== poemId)
  filtered.push(poemId)
  return filtered.slice(-MAX_TRACKED_SHARES)
}
