import { toSecureAuthUrl, normalizeAuthUrlEnv } from "../lib/authUrl"

describe("toSecureAuthUrl", () => {
  it("upgrades http to https for public hosts (Google rejects http redirect URIs)", () => {
    expect(toSecureAuthUrl("http://verse.sno.center")).toBe("https://verse.sno.center")
    expect(toSecureAuthUrl("http://verse.sno.center/")).toBe("https://verse.sno.center/")
    expect(toSecureAuthUrl("http://example.com/api/auth")).toBe("https://example.com/api/auth")
  })

  it("leaves local development hosts on http", () => {
    expect(toSecureAuthUrl("http://localhost:3000")).toBe("http://localhost:3000")
    expect(toSecureAuthUrl("http://127.0.0.1:3000")).toBe("http://127.0.0.1:3000")
    expect(toSecureAuthUrl("http://verse.localhost")).toBe("http://verse.localhost")
  })

  it("leaves https, empty and malformed values untouched", () => {
    expect(toSecureAuthUrl("https://verse.sno.center")).toBe("https://verse.sno.center")
    expect(toSecureAuthUrl("")).toBe("")
    expect(toSecureAuthUrl(undefined)).toBeUndefined()
    expect(toSecureAuthUrl("not a url")).toBe("not a url")
  })
})

describe("normalizeAuthUrlEnv", () => {
  it("rewrites both AUTH_URL and NEXTAUTH_URL in place", () => {
    const env = { AUTH_URL: "http://a.example", NEXTAUTH_URL: "http://b.example", OTHER: "http://c.example" }
    normalizeAuthUrlEnv(env)
    expect(env).toEqual({ AUTH_URL: "https://a.example", NEXTAUTH_URL: "https://b.example", OTHER: "http://c.example" })
  })

  it("does not add keys that were unset", () => {
    const env = {}
    normalizeAuthUrlEnv(env)
    expect(env).toEqual({})
  })
})
