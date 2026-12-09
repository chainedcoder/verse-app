"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { signIn } from "next-auth/react"
import { getAuthErrorMessage } from "@/lib/authErrors"

function SignupForm() {
  const searchParams = useSearchParams()
  const urlError = searchParams.get("error")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  // Auth.js redirects back with ?error=<code>; show it as a readable message.
  const [error, setError] = useState(() => getAuthErrorMessage(urlError))
  const [oauthLoading, setOauthLoading] = useState(null)
  const router = useRouter()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      })

      if (res.ok) {
        router.push("/login")
      } else {
        const data = await res.json()
        setError(data.error || "Registration failed")
      }
    } catch {
      setError("An unexpected error occurred")
    }
  }

  const handleOAuthSignUp = async (provider) => {
    setError("")
    setOauthLoading(provider)
    try {
      const result = await signIn(provider, { callbackUrl: "/" })
      if (result?.error) {
        setError(getAuthErrorMessage(result.error))
        setOauthLoading(null)
      }
    } catch (err) {
      console.error(`Error signing up with ${provider}:`, err)
      setError(getAuthErrorMessage("OAuthSignin"))
      setOauthLoading(null)
    }
  }

  return (
    <div className="container" style={{ padding: "60px 0", maxWidth: "400px" }}>
      <div className="card">
        <h1 className="serif" style={{ fontSize: "28px", marginBottom: "8px" }}>Create account</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px", fontSize: "14px" }}>
          Join Verse to discover and share poetry
        </p>

        {error && (
          <div role="alert" style={{ background: "#fee2e2", color: "#b91c1c", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "500", marginBottom: "6px" }}>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--border-secondary)", background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              required
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "500", marginBottom: "6px" }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--border-secondary)", background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              required
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "500", marginBottom: "6px" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid var(--border-secondary)", background: "var(--bg-secondary)", color: "var(--text-primary)" }}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: "8px" }}>
            Sign Up
          </button>
        </form>

        <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <hr style={{ flex: 1, borderColor: "var(--border-secondary)" }} />
            <span style={{ fontSize: "12px", color: "var(--text-tertiary)" }}>OR</span>
            <hr style={{ flex: 1, borderColor: "var(--border-secondary)" }} />
          </div>

          <button
            type="button"
            onClick={() => handleOAuthSignUp("github")}
            disabled={oauthLoading !== null}
            className="btn btn-ghost btn-full"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", border: "1px solid var(--border-secondary)" }}
          >
            <i className="ti ti-brand-github" style={{ fontSize: "18px" }}></i>
            {oauthLoading === "github" ? "Connecting to GitHub..." : "Sign up with GitHub"}
          </button>

          <button
            type="button"
            onClick={() => handleOAuthSignUp("google")}
            disabled={oauthLoading !== null}
            className="btn btn-ghost btn-full"
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", border: "1px solid var(--border-secondary)" }}
          >
            <i className="ti ti-brand-google" style={{ fontSize: "18px" }}></i>
            {oauthLoading === "google" ? "Connecting to Google..." : "Sign up with Google"}
          </button>
        </div>

        <div style={{ marginTop: "24px", textAlign: "center", fontSize: "13px", color: "var(--text-secondary)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--accent)", fontWeight: "500" }}>Log in</Link>
        </div>
      </div>
    </div>
  )
}

export default function Signup() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "60px 0", maxWidth: "400px" }}><div className="card">Loading...</div></div>}>
      <SignupForm />
    </Suspense>
  )
}
