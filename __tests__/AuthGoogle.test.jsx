import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import "@testing-library/jest-dom"
import { getAuthErrorMessage, validateOAuthSignIn } from "../lib/authErrors"
import Login from "../app/login/page"
import Signup from "../app/signup/page"

const mockSignIn = jest.fn()
let mockUrlError = null

jest.mock("next-auth/react", () => ({
  signIn: (...args) => mockSignIn(...args),
}))

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() }),
  useSearchParams: () => ({ get: (key) => (key === "error" ? mockUrlError : null) }),
}))

jest.mock("@/app/actions/webauthn-login", () => ({
  getAuthenticationOptions: jest.fn(),
}))

jest.mock("@/app/actions/2fa", () => ({
  sendEmailOTP: jest.fn(),
}))

jest.mock("@simplewebauthn/browser", () => ({
  startAuthentication: jest.fn(),
}))

describe("Google OAuth sign-in validation and error messages", () => {
  it("maps Auth.js error codes to readable user-facing messages", () => {
    expect(getAuthErrorMessage("OAuthAccountNotLinked")).toMatch(/already exists/i)
    expect(getAuthErrorMessage("EmailNotVerified")).toMatch(/verified/i)
    expect(getAuthErrorMessage("ACCOUNT_BANNED")).toMatch(/suspended/i)
    expect(getAuthErrorMessage("Configuration")).toMatch(/not configured/i)
    expect(getAuthErrorMessage("UnknownCode")).toMatch(/Sign-in failed/i)
    expect(getAuthErrorMessage(null)).toBe("")
  })

  it("blocks Google OAuth when email_verified is explicitly false", async () => {
    const result = await validateOAuthSignIn({
      account: { provider: "google" },
      profile: { email: "test@gmail.com", email_verified: false },
      findUserByEmail: jest.fn(),
      updateUser: jest.fn(),
    })
    expect(result).toBe("/login?error=EmailNotVerified")
  })

  it("allows verified Google OAuth for an existing password user and marks emailVerified + image", async () => {
    const updateUser = jest.fn().mockResolvedValue({})
    const result = await validateOAuthSignIn({
      account: { provider: "google" },
      profile: { email: "User@Gmail.com", email_verified: true, picture: "https://example.com/pic.jpg" },
      findUserByEmail: jest.fn().mockResolvedValue({
        id: "u-1",
        status: "ACTIVE",
        emailVerified: null,
        image: null,
      }),
      updateUser,
    })
    expect(result).toBe(true)
    expect(updateUser).toHaveBeenCalledWith("u-1", expect.objectContaining({
      emailVerified: expect.any(Date),
      image: "https://example.com/pic.jpg",
    }))
  })

  it("blocks BANNED users on OAuth sign-in", async () => {
    const result = await validateOAuthSignIn({
      account: { provider: "google" },
      profile: { email: "banned@gmail.com", email_verified: true },
      findUserByEmail: jest.fn().mockResolvedValue({
        id: "u-banned",
        status: "BANNED",
      }),
      updateUser: jest.fn(),
    })
    expect(result).toBe("/login?error=ACCOUNT_BANNED")
  })

  it("restores recently ARCHIVED users on Google OAuth sign-in", async () => {
    const updateUser = jest.fn().mockResolvedValue({})
    const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    const result = await validateOAuthSignIn({
      account: { provider: "google" },
      profile: { email: "archived@gmail.com", email_verified: true },
      findUserByEmail: jest.fn().mockResolvedValue({
        id: "u-arch",
        status: "ARCHIVED",
        deletedAt: fiveDaysAgo,
        emailVerified: new Date(),
        image: "existing.png",
      }),
      updateUser,
    })
    expect(result).toBe(true)
    expect(updateUser).toHaveBeenCalledWith("u-arch", { status: "ACTIVE", deletedAt: null })
  })
})

describe("Login and Signup Google OAuth UI", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockUrlError = null
  })

  it("displays URL OAuth errors on the login page", () => {
    mockUrlError = "OAuthAccountNotLinked"
    render(<Login />)
    expect(screen.getByRole("alert")).toHaveTextContent(/already exists/i)
  })

  it("launches Google OAuth sign-in and surfaces provider errors", async () => {
    mockSignIn.mockResolvedValue({ error: "Configuration" })
    render(<Login />)

    fireEvent.click(screen.getByRole("button", { name: /Sign in with Google/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("google", { callbackUrl: "/" })
      expect(screen.getByRole("alert")).toHaveTextContent(/not configured/i)
    })
  })

  it("launches Google OAuth sign-up on the signup page", async () => {
    mockSignIn.mockResolvedValue(undefined)
    render(<Signup />)

    fireEvent.click(screen.getByRole("button", { name: /Sign up with Google/i }))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith("google", { callbackUrl: "/" })
    })
  })
})
