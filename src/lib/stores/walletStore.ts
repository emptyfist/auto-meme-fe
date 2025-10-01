import { create } from 'zustand'
import { ChainType } from '@/lib/types/network'
import { MyWalletInfo, WalletInfo } from '@/lib/types/wallet'

export type WalletState = {
  walletData: MyWalletInfo | null

  setWallets: (wallet: MyWalletInfo) => void

  // get wallet info
  getWallets: (is_default?: boolean, network?: ChainType) => WalletInfo[] // get the default wallets
}

export const useWalletStore = create<WalletState>((set, get) => ({
  walletData: null,
  setWallets: (wallet) => set({ walletData: wallet }),

  getWallets: (
    is_default: boolean = true,
    network: ChainType = ChainType.CHAIN_ALL
  ) => {
    const { walletData } = get()
    const wallets = walletData?.wallet_info || []
    // network filter
    let filteredWallets = wallets
    if (network !== ChainType.CHAIN_ALL) {
      filteredWallets = wallets.filter(
        (wallet) => wallet.network === network
      )
    }
    if (is_default) {
    }
    // is_default filter
    // if (is_default) {
    //   filteredWallets = filteredWallets.filter((wallet) => wallet.is_default)
    // }

    return filteredWallets
  },
}))
