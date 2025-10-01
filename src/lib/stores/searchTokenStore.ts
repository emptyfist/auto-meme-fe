import { create } from 'zustand'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { ChainType } from '@/lib/types/network'

//import { wsManager } from '@/lib/stores/wsManager'

// TODO: must implement the feature to save and load recent history from local storage
type TokenSearchState = {
  tokens: DashboardTokenData[]
  keyword: string
  network: ChainType
  recentTokens: DashboardTokenData[]
  isLoading: boolean

  // actions
  setTokens: (tokens: DashboardTokenData[]) => void
  setKeyword: (keyword: string) => void
  // switchNetwork: (network: ChainType) => void  // TODO: add Later with feature
  addRecentToken: (token: DashboardTokenData) => void
  clearRecentTokens: () => void
  setIsLoading: (loading: boolean) => void

  // mockup env variable
  _mockIntervalId?: NodeJS.Timeout
}

export const useSearchTokenStore = create<TokenSearchState>((set) => ({
  tokens: [],
  keyword: '',
  network: ChainType.CHAIN_ALL,
  recentTokens: [],
  isLoading: false,

  setTokens: (tokenDatas) =>
    set(() => ({
      tokens: tokenDatas,
    })),

  setKeyword: (value) =>
    set(() => ({
      keyword: value,
    })),

  addRecentToken: (token) =>
    set((state) => {
      // prevent duplicates, max 5 items
      const filtered = state.recentTokens.filter(
        (t) => t.tokenAddress !== token.tokenAddress
      )
      return { recentTokens: [token, ...filtered].slice(0, 5) }
    }),

  clearRecentTokens: () =>
    set((_) => {
      return { recentTokens: [] }
    }),

  setIsLoading: (isLoading) => set({ isLoading }),
}))
