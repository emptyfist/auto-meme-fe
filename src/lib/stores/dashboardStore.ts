import { create } from 'zustand'
import { wsManager } from '@/lib/stores/wsTokensListManager'
import { client } from '@/lib/swr/client'
import {
  DashboardTokenData,
  QuickWalletSelectType,
  DashboardRespData,
  dashboardRespToTokenData,
  TokenStatus,
  // TrendingRespData,
  // trendingRespToTokenData,
  WatchListRespData,
  watchListRespToTokenData,
} from '@/lib/types/dashboard'
import { ChainType } from '@/lib/types/network'

export type TokenListPageType = 'dashboard' | 'trending' | 'watchlist'
const MAX_TOKENS_PER_STATUS = 50

const fetchDashboardTokens = async (
  page: TokenListPageType,
  network: ChainType,
  timeWindow?: string,
  userId?: string
): Promise<DashboardTokenData[]> => {
  try {
    const endpoints = {
      dashboard: '/tokens/dashboard',
      trending: '/tokens/trending',
      watchlist: '/tokens/watchlist',
    }

    switch (page) {
      case 'dashboard': {
        const response = await client.get<{ data: DashboardRespData[] }>(
          endpoints[page],
          { network: network.toLowerCase() }
        )
        return response.data.map(dashboardRespToTokenData)
      }
      case 'trending': {
        // const response = await client.get<{ data: TrendingRespData[] }>(
        //   endpoints[page],
        //   { network: network.toLowerCase(), category: timeWindow || '5m' }
        // )
        // return response.data.map(trendingRespToTokenData)
        const response = await client.get<{ data: DashboardRespData[] }>(
          endpoints[page],
          { network: network.toLowerCase() }
        )
        return response.data.map(dashboardRespToTokenData)
      }
      case 'watchlist': {
        const response = await client.get<{ data: WatchListRespData[] }>(
          endpoints[page],
          {
            network: network.toLowerCase(),
            category: timeWindow || '5m',
            user_id: userId,
          }
        )

        return response.data.map(watchListRespToTokenData)
      }
    }
  } catch (error) {
    console.error(
      `Something went wrong. Please try again later. ${page} tokens:`,
      error
    )
    throw error
  }
}

const convertWSDataToDashboardToken: (
  page: TokenListPageType,
  data: unknown
) => DashboardTokenData = (page, data) => {
  switch (page) {
    case 'dashboard': {
      return dashboardRespToTokenData(data as DashboardRespData)
    }
    case 'trending': {
      // return trendingRespToTokenData(data as TrendingRespData)
      return dashboardRespToTokenData(data as DashboardRespData)
    }
    case 'watchlist': {
      return watchListRespToTokenData(data as WatchListRespData)
    }
  }
}

type DashboardState = {
  tokensByStatus: Record<TokenStatus, DashboardTokenData[]>
  tokensMap: Record<string, DashboardTokenData>
  currentPage: TokenListPageType | null
  selectedNetwork: ChainType
  selectedTimeWindow: string
  selectedUserId: string | null
  quickBuyWalletType: QuickWalletSelectType
  quickBuyWalletAddress: string
  quickBuyAmount: number // temporary value for quick buy button only
  isConnected: boolean
  isLoading: boolean
  error: string | null

  // actions
  subscribe: (subscribe: TokenListPageType, userId?: string) => void
  unsubscribe: (subscribe: TokenListPageType) => void
  switchNetwork: (network: ChainType) => void
  setSelectedTimeWindow: (timeWindow: string, userId?: string) => void
  setQuickBuyWalletType: (quickSelectType: QuickWalletSelectType) => void
  setQuickBuyWalletAddress: (walletAddress: string) => void
  setQuickBuyAmount: (quickBuyAmount: number) => void
  retry: () => void

  // _internal
  _updateToken: (tokenUpdate: DashboardTokenData) => void
  // _removeToken: (tnetwork: ChainType) => void
  _setLoading: (loading: boolean) => void
  _setError: (error: string | null) => void
}

let wsUpdateBuffer: Map<string, DashboardTokenData> = new Map()
let wsUpdateTimer: NodeJS.Timeout | null = null

export const useDashboardStore = create<DashboardState>((set, get) => ({
  tokensByStatus: {
    [TokenStatus.TOKEN_STATUS_NEW_CREATED]: [],
    [TokenStatus.TOKEN_STATUS_COMPLETING]: [],
    [TokenStatus.TOKEN_STATUS_MIGRATED]: [],
  },
  tokensMap: {},
  currentPage: null,
  isConnected: false,
  isLoading: false,
  error: null,
  selectedNetwork: ChainType.CHAIN_ALL,
  selectedTimeWindow: '5m',
  selectedUserId: null,
  quickBuyWalletType: QuickWalletSelectType.WALLET_SELECT_AUTO,
  quickBuyWalletAddress: '',
  quickBuyAmount: 0,

  _setLoading: (loading) => set({ isLoading: loading }),
  _setError: (error) => set({ error }),

  _updateToken: (newToken: DashboardTokenData) => {
    const { tokensMap } = get()
    const existingToken = tokensMap[newToken.tokenAddress]
    if (newToken.name === 'TESTCOIN') {
      return
    }

    set((state) => {
      const newTokensByStatus = { ...state.tokensByStatus }
      const newTokenMap = { ...state.tokensMap }
      let removedTokenId: string = ''
      // is existing token
      if (existingToken) {
        // status was changed
        if (existingToken.tokenStatus !== newToken.tokenStatus) {
          // remove from old status category
          newTokensByStatus[existingToken.tokenStatus] = newTokensByStatus[
            existingToken.tokenStatus
          ].filter((token) => token.id !== newToken.id)

          if (!newTokensByStatus[newToken.tokenStatus]) {
            newTokensByStatus[newToken.tokenStatus] = []
          }

          // add to new status category
          newTokensByStatus[newToken.tokenStatus] = [
            newToken,
            ...newTokensByStatus[newToken.tokenStatus],
          ]

          // if new category countover maximum, remove last one
          if (
            newTokensByStatus[newToken.tokenStatus].length >
            MAX_TOKENS_PER_STATUS
          ) {
            const removedToken =
              newTokensByStatus[newToken.tokenStatus][MAX_TOKENS_PER_STATUS]
            removedTokenId = removedToken.tokenAddress
            newTokensByStatus[newToken.tokenStatus] = newTokensByStatus[
              newToken.tokenStatus
            ].slice(0, MAX_TOKENS_PER_STATUS)
          }
        } else {
          // update in same category
          if (newToken.tokenStatus === TokenStatus.TOKEN_STATUS_NEW_CREATED) {
            newTokensByStatus[newToken.tokenStatus] = newTokensByStatus[
              newToken.tokenStatus
            ].map((token) =>
              token.tokenAddress === newToken.tokenAddress ? newToken : token
            )
          } else {
            const findIndex = newTokensByStatus[newToken.tokenStatus].findIndex(
              (token) => token.tokenAddress === newToken.tokenAddress
            )
            newTokensByStatus[newToken.tokenStatus] = [
              newToken,
              ...newTokensByStatus[newToken.tokenStatus].slice(0, findIndex),
              ...newTokensByStatus[newToken.tokenStatus].slice(findIndex + 1),
            ]
          }
        }
      } else {
        if (!newTokensByStatus[newToken.tokenStatus]) {
          newTokensByStatus[newToken.tokenStatus] = []
        }

        // add new token
        newTokensByStatus[newToken.tokenStatus] = [
          newToken,
          ...newTokensByStatus[newToken.tokenStatus],
        ]

        // if new category count over maximum, remove last one
        if (
          newTokensByStatus[newToken.tokenStatus].length > MAX_TOKENS_PER_STATUS
        ) {
          const removedToken =
            newTokensByStatus[newToken.tokenStatus][MAX_TOKENS_PER_STATUS]
          removedTokenId = removedToken.id
          newTokensByStatus[newToken.tokenStatus] = newTokensByStatus[
            newToken.tokenStatus
          ].slice(0, MAX_TOKENS_PER_STATUS)
        }
      }

      // update tokensMap
      newTokenMap[newToken.id] = newToken
      if (removedTokenId) {
        delete newTokenMap[removedTokenId]
      }

      // newTokensByStatus[newToken.tokenStatus].sort(
      //   (a: DashboardTokenData, b: DashboardTokenData) => {
      //     return a.timeAgo.localeCompare(b.timeAgo)
      //   }
      // )

      return {
        tokensByStatus: newTokensByStatus,
        tokensMap: newTokenMap,
      }
    })
  },

  /*
  _removeToken: (network: ChainType) => {
    set((state) => {
      const newTokensByStatus: Record<TokenStatus, DashboardTokenData[]> = {
        [TokenStatus.TOKEN_STATUS_NEW_CREATED]: [],
        [TokenStatus.TOKEN_STATUS_COMPLETING]: [],
        [TokenStatus.TOKEN_STATUS_MIGRATED]: [],
      }
  
      const newTokenMap: Record<string, DashboardTokenData> = {}
  
      const allStatuses = Object.values(TokenStatus) as TokenStatus[]
  
      for (const status of allStatuses) {
        const tokens = state.tokensByStatus[status] || []
  
        const filtered = tokens.filter((token) => {
          // Fallback if network info is missing in token
          const tokenNetwork = (token as any).chain || (token as any).network
          return tokenNetwork?.toLowerCase() === network.toLowerCase()
        })
  
        newTokensByStatus[status] = filtered
  
        for (const token of filtered) {
          newTokenMap[token.tokenAddress] = token
        }
      }
  
      return {
        tokensByStatus: newTokensByStatus,
        tokensMap: newTokenMap,
      }
    })
  },
  */

  switchNetwork: (network) => {
    console.log(`Network changed to: ${network}`)
    set({ selectedNetwork: network })
    // Re-subscribe only for token list pages (skip for token detail pages)
    const state = get()
    if (state.currentPage) {
      console.log(`Re-subscribing for page: ${state.currentPage}`)
      state.unsubscribe(state.currentPage)
      //wsManager.unsubscribePageChannels(state.currentPage)
      state.subscribe(state.currentPage)
    } else {
      console.log(
        'No current page or in token detail page, skipping re-subscription'
      )
    }
  },

  setSelectedTimeWindow: (timeWindow, userId) => {
    console.log(`Time window changed to: ${timeWindow}`)
    set({ selectedTimeWindow: timeWindow, selectedUserId: userId || null })
    // Re-subscribe for trending and watchlist pages
    const state = get()
    if (state.currentPage === 'trending' || state.currentPage === 'watchlist') {
      console.log(
        `Re-subscribing for ${state.currentPage} page with time window: ${timeWindow}`
      )
      state.unsubscribe(state.currentPage)
      state.subscribe(state.currentPage, userId)
    }
  },

  setQuickBuyWalletType: (quickSelectType) =>
    set(() => ({
      quickBuyWalletType: quickSelectType,
    })),

  setQuickBuyWalletAddress: (walletAddress) =>
    set(() => ({
      quickBuyWalletAddress: walletAddress,
    })),

  setQuickBuyAmount: (amount) =>
    set(() => ({
      quickBuyAmount: amount,
    })),

  subscribe: async (page: TokenListPageType, userId?: string) => {
    const state = get()
    const network = state.selectedNetwork || ChainType.CHAIN_ALL
    const pageId = `${page}`

    console.log(`Subscribing to ${page} page with network: ${network}`)

    if (state.currentPage && state.currentPage !== page) {
      wsManager.unsubscribePageChannels(state.currentPage.toLowerCase())
    }

    set({
      currentPage: page,
      isLoading: true,
      error: null,
    })

    try {
      // RestAPI - initial Data
      console.log(`Fetching ${page} tokens from REST API...`)

      const data = await fetchDashboardTokens(
        page,
        network,
        state.selectedTimeWindow,
        userId
      )

      for (const token of data) {
        get()._updateToken(token)
      }

      const categorized = data.reduce(
        (acc, token) => {
          acc[token.tokenStatus].push(token)
          return acc
        },
        {
          [TokenStatus.TOKEN_STATUS_NEW_CREATED]: [],
          [TokenStatus.TOKEN_STATUS_COMPLETING]: [],
          [TokenStatus.TOKEN_STATUS_MIGRATED]: [],
        } as Record<TokenStatus, DashboardTokenData[]>
      )

      // generate tokenMap
      const tokenMapTmp = data.slice(0, MAX_TOKENS_PER_STATUS * 3).reduce(
        (acc, token) => {
          acc[token.tokenAddress] = token
          return acc
        },
        {} as Record<string, DashboardTokenData>
      )

      set({
        tokensMap: tokenMapTmp,
        tokensByStatus: categorized,
        isLoading: false,
        error: null,
      })

      console.log(`Starting WebSocket subscription for dashboard:${page}...`)

      const batchUpdateTokens = (tokens: DashboardTokenData[]) => {
        tokens.forEach(token => get()._updateToken(token))
      }

      const handleDashboardMessages = (data: unknown) => {
        if (!get().currentPage) {
          return
        }
        if (Array.isArray(data)) {
          const respDatas = data as DashboardTokenData[]
          respDatas.forEach(token => {
            wsUpdateBuffer.set(token.tokenAddress, convertWSDataToDashboardToken(get().currentPage ?? 'dashboard', token))
          })
        } else {
          const token = convertWSDataToDashboardToken(get().currentPage ?? 'dashboard', data)
          wsUpdateBuffer.set(token.tokenAddress, token)
        }
        if (!wsUpdateTimer) {
          wsUpdateTimer = setTimeout(() => {
            batchUpdateTokens(Array.from(wsUpdateBuffer.values()))
            wsUpdateBuffer.clear()
            wsUpdateTimer = null
          }, 1000)
        }
      }

      // subscribe to websocket
      await wsManager.subscribe(pageId, page, handleDashboardMessages, {
        network: network.toLowerCase(),
        ...((page === 'trending' || page === 'watchlist') && {
          category: state.selectedTimeWindow,
        }),
        ...(page === 'watchlist' && { user_id: userId }),
      })

      set({ isConnected: true })
      console.log(`WebSocket subscription completed for dashboard:${page}`)
    } catch (error) {
      console.error(`Failed to subscribe to ${page}:`, error)
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        isConnected: false,
      })
    }
  },

  unsubscribe: (page: TokenListPageType) => {
    set({
      isConnected: false,
      tokensMap: {},
      tokensByStatus: {
        [TokenStatus.TOKEN_STATUS_NEW_CREATED]: [],
        [TokenStatus.TOKEN_STATUS_COMPLETING]: [],
        [TokenStatus.TOKEN_STATUS_MIGRATED]: [],
      },
    })

    console.log('unsubscribe %s is happened', page)

    wsManager.unsubscribePageChannels(page.toLowerCase())

    set({
      currentPage: null,
    })
  },

  retry: async () => {
    const state = get()
    if (state.currentPage) {
      console.log(`Retrying ${state.currentPage}`)
      await state.subscribe(
        state.currentPage,
        state.selectedUserId || undefined
      )
    }
  },
}))

// Hook for unmounting
export const useDashboardCleanup = () => {
  const unsubscribe = useDashboardStore((state) => state.unsubscribe)
  const currentPage = useDashboardStore((state) => state.currentPage)

  return () => {
    unsubscribe(currentPage ?? 'dashboard')
    wsManager.disconnect()
  }
}

export const useTokensByStatus = (status: TokenStatus) => {
  return useDashboardStore((state) => state.tokensByStatus[status] || [])
}
