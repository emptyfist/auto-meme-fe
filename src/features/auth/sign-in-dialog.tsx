import { useAuthStore } from '@/lib/stores/authStore'
import { Dialog } from '@/components/ui/dialog'
import SignIn from '@/features/auth/sign-in'

export function SignInDialog() {
  const isOpen = useAuthStore((state) => state.isOpen)
  const setOpen = useAuthStore((state) => state.setOpen)
  return (
    <Dialog
      modal={false}
      open={isOpen}
      onOpenChange={(open) => {
        setOpen(open)
      }}
    >
      <SignIn />
    </Dialog>
  )
}
