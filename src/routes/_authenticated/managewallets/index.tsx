import { createFileRoute } from '@tanstack/react-router'
import ManageWallets from '@/features/managewallets'

export const Route = createFileRoute('/_authenticated/managewallets/')({
  component: ManageWallets,
})
