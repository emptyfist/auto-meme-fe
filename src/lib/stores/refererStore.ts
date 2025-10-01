import { create } from 'zustand'
import { MyWalletInfo, RefererInfo } from '@/lib/types/wallet'

export type RefererState = {
  walletData: MyWalletInfo | null
  
  setReferers: (wallet: MyWalletInfo) => void

  getReferers: () => RefererInfo | null
}

export const useReferStore = create<RefererState>((set, get) => ({
  walletData: null,
  setReferers: (wallet) => set({ walletData: wallet }),

  getReferers: () => {
    const { walletData } = get()
    return walletData?.referral_info ?? null
  },
}))
