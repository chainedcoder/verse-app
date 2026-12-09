const AUTH_ERROR_MESSAGES = {
  OAuthAccountNotLinked:
    "An account with this email already exists with a different sign-in method. Please sign in with your original method or link your account in settings.",
  OAuthSignin:
    "Could not start Google sign-in. Please check your connection and try again.",
  OAuthCallback:
    "Sign-in could not be completed. Please try again.",
  OAuthCallbackError:
    "Sign-in with your provider failed. Please try again.",
  OAuthCreateAccount:
    "We could not create your account from this provider. Please try again or sign up with email.",
  Callback:
    "Authentication callback failed. Please try again.",
  AccessDenied:
    "Access was denied. Please grant permission or try another sign-in method.",
  Configuration:
    "Social sign-in is not configured properly on the server right now. Please try email login or contact support.",
  EmailNotVerified:
    "Your Google account email must be verified before signing in.",
  ACCOUNT_BANNED:
    "This account has been suspended. Please contact support for assistance.",
  ACCOUNT_PERMANENTLY_DELETED:
    "This account is no longer available because its deletion window has passed.",
  CredentialsSignin:
    "Invalid email or password.",
}

export function getAuthErrorMessage(errorCode) {
  if (!errorCode) return ""
  return AUTH_ERROR_MESSAGES[errorCode] || "Sign-in failed. Please try again."
}

export async function validateOAuthSignIn({ account, profile, findUserByEmail, updateUser }) {
  if (!account || account.provider === "credentials") {
    return true
  }

  if (account.provider === "google" && profile && profile.email_verified === false) {
    return "/login?error=EmailNotVerified"
  }

  const email = profile?.email?.toLowerCase()
  if (!email) {
    return true
  }

  const existingUser = await findUserByEmail(email)
  if (!existingUser) {
    return true
  }

  if (existingUser.status === "BANNED") {
    return "/login?error=ACCOUNT_BANNED"
  }

  const updates = {}

  if (existingUser.status === "ARCHIVED" && existingUser.deletedAt) {
    const daysSinceDeletion =
      (Date.now() - new Date(existingUser.deletedAt).getTime()) / (1000 * 60 * 60 * 24)
    if (daysSinceDeletion <= 30) {
      updates.status = "ACTIVE"
      updates.deletedAt = null
    } else {
      return "/login?error=ACCOUNT_PERMANENTLY_DELETED"
    }
  }

  if (account.provider === "google" && profile?.email_verified === true) {
    if (!existingUser.emailVerified) {
      updates.emailVerified = new Date()
    }
    if (!existingUser.image && profile.picture) {
      updates.image = profile.picture
    }
  }

  if (Object.keys(updates).length > 0) {
    await updateUser(existingUser.id, updates)
  }

  return true
}
