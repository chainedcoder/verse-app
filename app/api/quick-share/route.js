import { NextResponse } from "next/server"
import { createAnonShare, updateAnonShare } from "@/app/actions/poems"

// Quick Share saves through a route handler rather than a Server Action on purpose:
// creating a piece sets the ownership cookie, and a cookie set inside a Server Action
// makes Next re-render the page. That refresh landed after the client's router.push
// and turned it into a history *replace*, so the phone's Back button left the site
// and the guest's draft was lost. Route handler responses never touch the router.
export async function POST(req) {
  let body
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }

  const { poemId, title, fullText, customAuthorName } = body || {}
  if (typeof title !== "string" || !title.trim() || typeof fullText !== "string" || !fullText.trim()) {
    return NextResponse.json({ error: "A title and poem are required." }, { status: 400 })
  }

  const fields = { title, fullText, customAuthorName: typeof customAuthorName === "string" ? customAuthorName : "" }

  let result = null
  if (typeof poemId === "string" && poemId) {
    result = await updateAnonShare(poemId, fields)
  }
  // Not ours (or gone): save it as a new piece rather than losing the text.
  if (!result || result.error) {
    result = await createAnonShare(fields)
  }

  if (!result?.poemId) {
    return NextResponse.json({ error: result?.error || "Could not save your piece." }, { status: 500 })
  }
  return NextResponse.json({ poemId: result.poemId, updated: Boolean(result.updated) })
}
