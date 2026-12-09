/**
 * Save a Quick Share piece from the browser. Pass poemId to update the piece the
 * guest already created (no duplicate); the server falls back to creating a new
 * one if that piece isn't theirs. Resolves to { poemId, updated } or { error }.
 */
export async function saveQuickShare({ poemId, title, fullText, customAuthorName }) {
  try {
    const res = await fetch("/api/quick-share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ poemId: poemId || null, title, fullText, customAuthorName }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { error: data.error || "Could not prepare layouts. Please try again." }
    return data
  } catch {
    return { error: "Something went wrong. Your text is still saved here — please try again." }
  }
}
