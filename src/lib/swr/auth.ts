import useSWRMutation from 'swr/mutation'
// In mockup version client library is not used, but in real application you would import it from your API client library
import { client } from '@/lib/swr/client'
import type { AuthError } from '@/lib/types/auth'
import type {
  SignInRequest,
  SignInResponse,
  VerifyCodeResendRequest,
  VerifyCodeResendResponse,
  VerifyRequest,
  VerifyResponse,
} from '@/lib/types/auth'

// SignIn
const signIn = async (url: string, { arg }: { arg: SignInRequest }) => {
  const response = await client.post<SignInResponse>(url, arg)
  // here is mockup code for testing purposes
  // delay 3 seconds to simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 1000))
  // if you want to test the actual API endpoint, remove the mockup code below
  // url is not used in this mockup, but in order to avoid TypeScript errors, we keep it in the function signature
  // and use it as a placeholder
  // console.log('Mock signIn called with:', url, arg)
  // const needs_verification = arg.email_address.includes('verify')

  // Simulate a successful sign-in response
  // In a real application, you would replace this with an actual API call
  /*
  const response: SignInResponse = {
    needs_verification,
    // Mocked token and user data
    ...(needs_verification
      ? {}
      : {
          user: {
            id: 'mocked-user-id',
            email: arg.email,
            name: 'Great Alex',
            avatar: 'https://example.com/avatar.png',
          },
          token: {
            token: 'test-token',
            refreshToken: 'test-refresh-token',
          },
        }),
  }
  */
  return response
}

// Resend Verification Code
const resendVerificationCode = async (
  url: string,
  { arg }: { arg: VerifyCodeResendRequest }
) => {
  //const response = await client.post<VerifyCodeResendResponse>(url, arg)

  // Test Mockup Response
  await new Promise((resolve) => setTimeout(resolve, 1500))
  console.log('Mock resend called with:', url, arg)
  const response: VerifyCodeResendResponse = {
    success: true,
    message: 'success',
  }
  return response
}

// Verify Code
const verifyCode = async (url: string, { arg }: { arg: VerifyRequest }) => {
  //const response = await client.post<VerifyResponse>(url, arg)

  console.log('Mock verify called with:', url, arg)
  await new Promise((resolve) => setTimeout(resolve, 1500))
  if (arg.verification_code === '000000') {
    throw {
      status: 400,
      message: 'Invalid verification code',
      errors: {
        verification_code: ['Invalid verification code'],
      },
    } as AuthError
  }
  const response = await client.post<VerifyResponse>(url, arg)
  if (response.status === undefined || response.status !== 200) {
    throw {
      status: response.status,
      message: response.message,
      errors: {
        verification_code: ['Invalid verification code'],
      },
    } as AuthError
  }
  /*
  const response: VerifyResponse = {
    user: {
      id: 'user-1',
      email: arg.email,
      name: 'Test User',
      avatar: 'https://example.com/avatar.png',
    },
    token: {
      token: 'verified-token',
      refreshToken: 'verified-refresh-token',
    },
  }
  */
  return response
}

// Custom hook for signing in
export function useAuth() {
  const { trigger: login, isMutating: isLoggingIn } = useSWRMutation(
    '/users/signin',
    signIn
  )

  const { trigger: resendCode, isMutating: isResending } = useSWRMutation(
    '/auth/resend-code',
    resendVerificationCode
  )

  const { trigger: verify, isMutating: isVerifying } = useSWRMutation(
    '/users/emailverify',
    verifyCode
  )

  return {
    login,
    resendCode,
    verify,
    isLoggingIn,
    isResending,
    isVerifying,
  }
}
