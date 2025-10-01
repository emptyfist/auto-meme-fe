import { useDepositDialogStore } from '@/lib/stores/depositDialogStore'
import { DepositDialog } from '@/components/deposit-dialog'

export default function RootLayout() {
  const { open, evmAddress, solAddress, hide } = useDepositDialogStore()

  return (
    <>
      <DepositDialog
        open={open}
        onClose={hide}
        evmAddress={evmAddress}
        solAddress={solAddress}
      />
    </>
  )
}
