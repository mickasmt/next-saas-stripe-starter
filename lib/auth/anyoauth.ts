import type {
  GenericOAuthConfig,
  GenericOAuthUserInfo,
} from "better-auth/plugins"

export const ANYOAUTH_PROVIDER_ID = "anyoauth"

export type AnyOAuthProviderName = "google" | "github" | "email"

type AnyOAuthEnv = {
  ANYOAUTH_CLIENT_ID?: string
  ANYOAUTH_CLIENT_SECRET?: string
  ANYOAUTH_PROVIDER?: string
}

export function normalizeAnyOAuthProvider(
  provider?: string
): AnyOAuthProviderName {
  return provider === "github" || provider === "email" ? provider : "google"
}

export function isAnyOAuthConfigured(
  env: AnyOAuthEnv = {
    ANYOAUTH_CLIENT_ID: process.env.ANYOAUTH_CLIENT_ID,
    ANYOAUTH_CLIENT_SECRET: process.env.ANYOAUTH_CLIENT_SECRET,
  }
) {
  return Boolean(env.ANYOAUTH_CLIENT_ID && env.ANYOAUTH_CLIENT_SECRET)
}

export function getAnyOAuthSubject(profile: GenericOAuthUserInfo) {
  const subject =
    typeof profile.subject === "string" ? profile.subject.trim() : ""
  if (!subject) {
    throw new Error("AnyOAuth profile is missing subject")
  }
  return subject
}

export function mapAnyOAuthProfile(profile: GenericOAuthUserInfo) {
  getAnyOAuthSubject(profile)

  const email = typeof profile.email === "string" ? profile.email.trim() : ""
  if (!email) {
    throw new Error("AnyOAuth profile is missing email")
  }

  const name =
    typeof profile.name === "string" && profile.name.trim()
      ? profile.name
      : typeof profile.username === "string" && profile.username.trim()
        ? profile.username
        : email
  const image =
    typeof profile.avatarUrl === "string" && profile.avatarUrl
      ? profile.avatarUrl
      : undefined

  return {
    email,
    emailVerified: profile.emailVerified === true,
    image,
    name,
  }
}

export function buildAnyOAuthConfig(
  env: {
    clientId?: string
    clientSecret?: string
    provider?: string
  } = {
    clientId: process.env.ANYOAUTH_CLIENT_ID,
    clientSecret: process.env.ANYOAUTH_CLIENT_SECRET,
    provider: process.env.ANYOAUTH_PROVIDER,
  }
): GenericOAuthConfig | null {
  if (!env.clientId || !env.clientSecret) {
    return null
  }

  return {
    providerId: ANYOAUTH_PROVIDER_ID,
    name: "AnyOAuth",
    clientId: env.clientId,
    clientSecret: env.clientSecret,
    authorizationUrl: "https://api.anyoauth.com/authorize",
    authorizationUrlParams: {
      provider: normalizeAnyOAuthProvider(env.provider),
    },
    tokenUrl: "https://api.anyoauth.com/v1/token",
    userInfoUrl: "https://api.anyoauth.com/v1/profile",
    scopes: ["profile"],
    pkce: true,
    accountSubject: ({ profile }) => getAnyOAuthSubject(profile),
    mapProfileToUser: (profile) => mapAnyOAuthProfile(profile),
  }
}
