"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { getEditableAnonShare } from "@/app/actions/poems"
import { saveQuickShare } from "@/lib/quickShareClient"
import styles from "./QuickShare.module.css"

const DRAFT_STORAGE_KEY = "verse_quick_share_draft"

function readStoredDraft() {
  if (typeof window === "undefined") return null
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== "object") return null
    return {
      poemId: typeof parsed.poemId === "string" ? parsed.poemId : null,
      title: typeof parsed.title === "string" ? parsed.title : "",
      content: typeof parsed.content === "string" ? parsed.content : "",
      authorName: typeof parsed.authorName === "string" ? parsed.authorName : "",
    }
  } catch {
    return null
  }
}

function writeStoredDraft(draft) {
  if (typeof window === "undefined") return
  try {
    if (!draft.poemId && !draft.title && !draft.content && !draft.authorName) {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY)
    } else {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft))
    }
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function QuickShareForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryPoemId = searchParams.get("id")

  const [editingPoemId, setEditingPoemId] = useState(null)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [authorName, setAuthorName] = useState("")
  const [hydrated, setHydrated] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    async function hydrateDraft() {
      const stored = readStoredDraft()

      if (queryPoemId) {
        if (stored && stored.poemId === queryPoemId) {
          setEditingPoemId(stored.poemId)
          setTitle(stored.title)
          setContent(stored.content)
          setAuthorName(stored.authorName)
        }
        try {
          const res = await getEditableAnonShare(queryPoemId)
          if (!cancelled && res?.poem) {
            setEditingPoemId(res.poem.id)
            setTitle(res.poem.title)
            setContent(res.poem.fullText)
            setAuthorName(res.poem.customAuthorName || "")
            writeStoredDraft({
              poemId: res.poem.id,
              title: res.poem.title,
              content: res.poem.fullText,
              authorName: res.poem.customAuthorName || "",
            })
          }
        } catch {
          // Keep any sessionStorage draft already restored
        }
      } else if (stored) {
        setEditingPoemId(stored.poemId)
        setTitle(stored.title)
        setContent(stored.content)
        setAuthorName(stored.authorName)
      }

      if (!cancelled) {
        setHydrated(true)
      }
    }

    hydrateDraft()
    return () => {
      cancelled = true
    }
  }, [queryPoemId])

  useEffect(() => {
    if (!hydrated) return
    writeStoredDraft({
      poemId: editingPoemId,
      title,
      content,
      authorName,
    })
  }, [hydrated, editingPoemId, title, content, authorName])

  const handleStartFresh = () => {
    setEditingPoemId(null)
    setTitle("")
    setContent("")
    setAuthorName("")
    setError("")
    writeStoredDraft({ poemId: null, title: "", content: "", authorName: "" })
    if (queryPoemId) {
      router.replace("/quick-share")
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      // Saved through /api/quick-share (not a Server Action) so the push below adds a
      // real history entry and the browser Back button returns to this draft.
      const res = await saveQuickShare({
        poemId: editingPoemId,
        title,
        fullText: content,
        customAuthorName: authorName,
      })

      if (res?.poemId) {
        setEditingPoemId(res.poemId)
        writeStoredDraft({
          poemId: res.poemId,
          title,
          content,
          authorName,
        })
        router.push(`/export/${res.poemId}?template=siteview`)
      } else {
        setError(res?.error || "Could not prepare layouts. Please try again.")
        setIsSubmitting(false)
      }
    } catch (err) {
      console.error(err)
      setError("Something went wrong. Your text is still saved here — please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className={`container ${styles.wrapper}`}>
      <h1 className={styles.heading}>Quick Share</h1>
      <p className={styles.subtitle}>
        Generate a beautiful layout to share instantly, without logging in or saving to your profile.
      </p>

      {editingPoemId && (
        <div className={styles.editingBanner} role="status">
          <div className={styles.editingBannerText}>
            <i className={`ti ti-edit ${styles.editingBannerIcon}`} aria-hidden="true"></i>
            <span>Editing your current piece — changes update the same layout without duplicates.</span>
          </div>
          <button
            type="button"
            className={styles.startFreshBtn}
            onClick={handleStartFresh}
          >
            Start new piece
          </button>
        </div>
      )}

      {error && (
        <div className={styles.errorBox} role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className="form-group">
          <label htmlFor="quick-share-title" className="label">Title</label>
          <input
            id="quick-share-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="E.g., Whispers of the Wind"
            className="input"
            maxLength={100}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="quick-share-body" className="label">Poem Body</label>
          <textarea
            id="quick-share-body"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your poem here..."
            className={`input ${styles.textarea}`}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="quick-share-author" className="label">Author Name (Optional)</label>
          <input
            id="quick-share-author"
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="E.g., Jane Doe"
            className="input"
            maxLength={50}
          />
        </div>

        <div className={styles.actions}>
          <button
            type="submit"
            className={`btn btn-primary ${styles.submitBtn}`}
            disabled={isSubmitting || !content.trim() || !title.trim()}
          >
            {isSubmitting
              ? "Preparing Layouts..."
              : editingPoemId
                ? "Update & Continue to Layouts"
                : "Continue to Layouts"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function QuickSharePage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "40px 20px", maxWidth: "600px", margin: "0 auto" }}>Loading...</div>}>
      <QuickShareForm />
    </Suspense>
  )
}
