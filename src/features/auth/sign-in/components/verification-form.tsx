// src/features/auth/sign-in/components/verification-form.tsx
import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { ReloadIcon } from '@radix-ui/react-icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useAuthStore } from '@/lib/stores/authStore'
import { useAuth } from '@/lib/swr/auth'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'

const verificationSchema = z.object({
  verification_code: z
    .string()
    .min(6, { message: 'Verification code must be 6 digits' })
    .max(6, { message: 'Verification code must be 6 digits' })
    .regex(/^[0-9]+$/, { message: 'Only numbers are allowed' }),
  email_address: z.string().email(),
})

export function VerificationForm() {
  const navigate = useNavigate()
  const { email } = useAuthStore()
  const { verify, resendCode, isVerifying } = useAuth()
  const [resendDisabled, setResendDisabled] = useState(false)
  const [countdown, setCountdown] = useState(60)

  const form = useForm<z.infer<typeof verificationSchema>>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      verification_code: '',
      email_address: email,
    },
  })

  const handleResend = async () => {
    if (!email) return

    try {
      await resendCode({ email })

      setResendDisabled(true)

      await new Promise((resolve) => setTimeout(resolve, 1000))

      // countdown logic
      let count = 60
      const timer = setInterval(() => {
        count--
        setCountdown(count)
        if (count === 0) {
          clearInterval(timer)
          setResendDisabled(false)
        }
      }, 1000)
    } catch (error) {
      console.error('Failed to resend code:', error)
    }
  }

  async function handleSubmit(formData: z.infer<typeof verificationSchema>) {
    if (!email) return
    try {
      const response = await verify({
        email_address: email,
        verification_code: formData.verification_code,
      })

      if (response.user_id) {
        useAuthStore.getState().setUserId(response.user_id)
      }
      if (response.token) {
        const { access_token, refresh_token } = response.token
        useAuthStore.getState().setEmail(email)

        useAuthStore.getState().setAccessToken(access_token)
        useAuthStore.getState().setRefreshToken(refresh_token)
        useAuthStore.getState().setOpen(false)
        // go to dashboard
        navigate({ to: '/' })
      }

      // Close the dialog
      useAuthStore.getState().setOpen(false)
    } catch (error) {
      console.error('Verification failed:', error)
      form.setError('verification_code', {
        type: 'manual',
        message: (error as Error).message,
      })
    }
  }

  return (
    <div className='space-y-4'>
      <div className='space-y-2 text-center'>
        <p className='text-muted-foreground text-sm'>Enter verification code</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>
          <FormField
            control={form.control}
            name='verification_code'
            render={({ field }) => (
              <FormItem className='flex flex-col items-center'>
                <FormLabel className='sr-only'>Verification Code</FormLabel>
                <FormControl>
                  <InputOTP maxLength={6} {...field}>
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='space-y-2'>
            <Button type='submit' className='w-full' disabled={isVerifying}>
              {isVerifying && (
                <ReloadIcon className='mr-2 h-4 w-4 animate-spin' />
              )}
              Verify
            </Button>

            <Button
              type='button'
              variant='ghost'
              className='w-full text-sm'
              onClick={handleResend}
              disabled={resendDisabled}
            >
              {resendDisabled
                ? `Resending... (${countdown}s)`
                : 'Resend Verification Code'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
