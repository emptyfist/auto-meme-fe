import { useAuthStore } from '@/lib/stores/authStore'
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogContent,
} from '@/components/ui/dialog'
import { UserAuthForm } from './components/user-auth-form'
import { VerificationForm } from './components/verification-form'

export default function SignIn() {
  const step = useAuthStore((s) => s.step)
  const email = useAuthStore((s) => s.email)

  return (
    <DialogContent className='w-sm'>
      <DialogHeader>
        <DialogTitle>
          {step === 'email' ? 'Log In' : 'Verify Email'}
        </DialogTitle>
        <DialogDescription>
          {step === 'email'
            ? "First time? We'll sign you up automatically."
            : `We've sent a verification code to ${email}`}
        </DialogDescription>
      </DialogHeader>

      {step === 'email' ? <UserAuthForm /> : <VerificationForm />}
    </DialogContent>
  )
}
