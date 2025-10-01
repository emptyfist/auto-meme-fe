export type AuthTokenResponse = {
  access_token: string
  refresh_token: string
}

export type UserData = {
  id: string
  email: string
  name?: string
  avatar?: string
}

export type SignInRequest = {
  email_address: string
  password: string
  inviteCode?: string
  fingerprint?: string
}

export type SignInResponse = {
  status: number
  message?: string
  needs_verification: boolean
  user_id?: string
  token?: AuthTokenResponse
}

export type VerifyCodeResendRequest = {
  email: string
}

export type VerifyCodeResendResponse = {
  success: boolean
  message: string
}

export type VerifyRequest = {
  email_address: string
  verification_code: string
}

export type VerifyResponse = {
  status: number
  message: string
  user_id: string
  token?: AuthTokenResponse
}

export type AuthError = {
  status: number
  message: string
  errors?: Record<string, string[]>
}
