import { create } from 'zustand'

interface DepositDialogState {
  open: boolean
  evmAddress: string
  solAddress: string
  show: (evm: string, sol: string) => void
  hide: () => void
}

export const useDepositDialogStore = create<DepositDialogState>((set) => ({
  open: false,
  evmAddress: '',
  solAddress: '',
  show: (evm, sol) => set({ open: true, evmAddress: evm, solAddress: sol }),
  hide: () => set({ open: false }),
}))
