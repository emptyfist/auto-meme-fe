import { toast } from 'sonner'
import { create } from 'zustand'
import { subscriptionManager } from '@/lib/stores/subscriptionManager'
import { wsManager } from '@/lib/stores/wsManager'
// import { mockupTokenDetailData } from '@/lib/types/tokens'

import { client } from '@/lib/swr/client'
import type { TokenData } from '@/lib/types/tokens'

type LimitOrderRespType = {
  amount: number;
  created: string;
  limitId: string;
  limit_type: string;
  network: string;
  order_price: number;
  status: string;
  token: string;
  type: string;
  wallet: string;
}

interface TokenDetailResponse {
  current_info: {
    uri?: string
    price?: number
    mc?: number
    vol?: number
    liquidity?: number
    change?: number
    tsx?: number
    trader_cnt?: number
    buy_cnt?: number
    sell_cnt?: number
    degen_audit?: {
      no_mint?: boolean
      blacklist?: boolean
      burnt?: boolean
    }
    total_supply?: number
    price_change_1m?: number
    price_change_5m?: number
    price_change_15m?: number
    price_change_30m?: number
    price_change_1h?: number
    price_change_6h?: number
    price_change_12h?: number
    price_change_24h?: number
    buy_cnt_1m?: number
    buy_cnt_5m?: number
    buy_cnt_15m?: number
    buy_cnt_30m?: number
    buy_cnt_1h?: number
    buy_cnt_6h?: number
    buy_cnt_12h?: number
    buy_cnt_24h?: number
    sell_cnt_1m?: number
    sell_cnt_5m?: number
    sell_cnt_15m?: number
    sell_cnt_30m?: number
    sell_cnt_1h?: number
    sell_cnt_6h?: number
    sell_cnt_12h?: number
    sell_cnt_24h?: number
    trader_cnt_1m?: number
    trader_cnt_5m?: number
    trader_cnt_15m?: number
    trader_cnt_30m?: number
    trader_cnt_1h?: number
    trader_cnt_6h?: number
    trader_cnt_12h?: number
    trader_cnt_24h?: number
    vol_1m?: number
    vol_5m?: number
    vol_15m?: number
    vol_30m?: number
    vol_1h?: number
    vol_6h?: number
    vol_12h?: number
    vol_24h?: number
    one_h_percent?: number
    top10holders?: number
  }
  recent_transactions: Array<{
    time: string | number
    tx?: string
    type: boolean
    total_usd: number
    amount: number
    price: number
    wallet: {
      wallet_address: string
      first_buy?: boolean
      top10holder?: boolean
    }
  }>
  position_info: Array<{
    positionId?: string
    time: string | number
    type: string
    total_usd: number
    amount: number
    price: number
    wallet: {
      wallet_address: string
      first_buy?: boolean
      top10holder?: boolean
    }
    status?: string
  }>
  limit_info: Array<{
    limitId?: string
    time: string | number
    type: string
    limit_type: string
    total_usd: number
    amount: number
    price: number
    wallet: string
    status?: string
  }>
  holder_list: Array<{
    id: string
    address: string
    ownedAmount: number
  }>
}

const isMockUpDataUse: boolean = import.meta.env.VITE_USE_MOCKUP_DATA === 'true'

// WebSocket chanel list
const TOKEN_CHANNELS = [
  'token_detail',
  'position_info',
  'limit_info',
] as const

type TokenState = {
  tokenData: TokenData | null
  isConnected: boolean
  isLoading: boolean
  subscribe: (chainName: string, tokenAddress: string) => void
  unsubscribe: () => void
  getHoldAmount: () => number
  getBuyAmount: () => number
  getSellAmount: () => number
  getPnlValue: () => number
  _mockIntervalId?: ReturnType<typeof setInterval>
}

// REST API Function for baseInfo
const userId = localStorage.getItem('user_id') ?? ''

const fetchTokenBaseInfo = async (
  chainName: string,
  tokenAddress: string
): Promise<TokenDetailResponse> => {
  try {
    const sendTokenAddress = tokenAddress
    
    const response = await client.get<TokenDetailResponse>(
      `/tokens/detail?address=${sendTokenAddress}&network=${chainName}&user_id=${userId}`
    )
    return response
  } catch (error) {
    console.error('Failed to fetch token base info:', error)
    return {
      current_info: {
        uri: 'https://gmgn.ai/external-res/0abfd74531d5cfeb461b36e7e93b05c8.webp',
        price: 0.00005234,
        mc: 1230000,
        vol: 50000,
        liquidity: 1000000,
        change: 2.5,
        tsx: 50,
        trader_cnt: 30,
        buy_cnt: 35,
        sell_cnt: 15,
        degen_audit: {
          no_mint: true,
          blacklist: false,
          burnt: true,
        },
      },
      recent_transactions: [],
      position_info: [],
      limit_info: [],
      holder_list: [],
    }
  }
}

export const useTokenStore = create<TokenState>((set, get) => ({
  tokenData: null,
  isConnected: false,
  isLoading: false,

  getHoldAmount: () => {
    const state = get()
    const positionHistory = (state.tokenData?.positionHistory || []).filter(pos => pos.status === 'success')

    if (positionHistory.length === 0) return 0

    const buyAmount = positionHistory
      .filter((pos) => pos.type === 'buy')
      .reduce((sum, pos) => sum + (pos.tokenAmount || 0), 0)

    const sellAmount = positionHistory
      .filter((pos) => pos.type === 'sell')
      .reduce((sum, pos) => sum + (pos.tokenAmount || 0), 0)

    return buyAmount - sellAmount
  },

  getBuyAmount: () => {
    const state = get()
    const positionHistory = (state.tokenData?.positionHistory || []).filter(pos => pos.status === 'success')

    if (positionHistory.length === 0) return 0

    return positionHistory
      .filter((pos) => pos.type === 'buy')
      .reduce((sum, pos) => sum + (pos.totalUsd || 0), 0)
  },

  getSellAmount: () => {
    const state = get()
    const positionHistory = (state.tokenData?.positionHistory || []).filter(pos => pos.status === 'success')

    if (positionHistory.length === 0) return 0

    return positionHistory
      .filter((pos) => pos.type === 'sell')
      .reduce((sum, pos) => sum + (pos.totalUsd || 0), 0)
  },

  getPnlValue: () => {
    const state = get()
    const positionHistory = (state.tokenData?.positionHistory || []).filter(pos => pos.status === 'success')
    const currentPrice = state.tokenData?.marketInfo.price || 0
    if (positionHistory.length === 0 || currentPrice === 0) return 0

    const buyTransactions = positionHistory.filter((pos) => pos.type === 'buy')
    const totalBuyAmount = buyTransactions.reduce(
      (sum, pos) => sum + (pos.totalUsd || 0),
      0
    )
    const totalBuyTokens = buyTransactions.reduce(
      (sum, pos) => sum + (pos.tokenAmount || 0),
      0
    )

    const sellTransactions = positionHistory.filter(
      (pos) => pos.type === 'sell'
    )
    const totalSellAmount = sellTransactions.reduce(
      (sum, pos) => sum + (pos.totalUsd || 0),
      0
    )
    const totalSellTokens = sellTransactions.reduce(
      (sum, pos) => sum + (pos.tokenAmount || 0),
      0
    )

    const currentHoldTokens = totalBuyTokens - totalSellTokens

    if (currentHoldTokens <= 0) {
      return totalSellAmount - totalBuyAmount
    }

    const averageBuyPrice = totalBuyAmount / totalBuyTokens

    const currentMarketValue = currentHoldTokens * currentPrice

    const unrealizedPnL =
      currentMarketValue - averageBuyPrice * currentHoldTokens
    const realizedPnL = totalSellAmount - averageBuyPrice * totalSellTokens

    return unrealizedPnL + realizedPnL
  },

  subscribe: async (chainName: string, tokenAddress: string) => {
    const state = get()
    const subscriptionKey = `token-detail-${chainName}-${tokenAddress}`

    if (subscriptionManager.hasSubscription(subscriptionKey)) {
      console.log('Same subscription already active, skipping')
      return
    }

    subscriptionManager.setSubscription(
      subscriptionKey,
      () => state.unsubscribe(),
      false,
      'token-detail'
    )

    set({ isLoading: true })

    //[1] REST API => tokenData setting
    const baseInfoData = await fetchTokenBaseInfo(chainName, tokenAddress)
    const current = baseInfoData.current_info
    set({
      isLoading: false,
      isConnected: true,
      tokenData: {
        baseInfo: {
          chainName,
          address: tokenAddress,
          uri: current.uri,
        },
        marketInfo: {
          price: current.price ?? 0,
          marketCap: current.mc ?? 0,
          dayVolume: current.vol_24h ?? 0,
          liquidity: current.liquidity ?? 0,
          totalSupply: current.total_supply ?? 0,
        },
        auditInfo: {
          hasNoMint: current.degen_audit?.no_mint ?? true,
          hasBlackList: current.degen_audit?.blacklist ?? false,
          hasBurn: current.degen_audit?.burnt ?? true,
          topTenPercent: 0,
        },
        pastData: {
          '5m': {
            changeRatio: current.price_change_5m ?? 0,
            txCount: (current.buy_cnt_5m ?? 0) + (current.sell_cnt_5m ?? 0),
            volume: current.vol_5m ?? 0,
            traderCount: current.trader_cnt_5m ?? 0,
            buyCount: current.buy_cnt_5m ?? 0,
            sellCount: current.sell_cnt_5m ?? 0,
          },
          '1h': {
            changeRatio: current.price_change_1h ?? 0,
            txCount: (current.buy_cnt_1h ?? 0) + (current.sell_cnt_1h ?? 0),
            volume: current.vol_1h ?? 0,
            traderCount: current.trader_cnt_1h ?? 0,
            buyCount: current.buy_cnt_1h ?? 0,
            sellCount: current.sell_cnt_1h ?? 0,
          },
          '6h': {
            changeRatio: current.price_change_6h ?? 0,
            txCount: (current.buy_cnt_6h ?? 0) + (current.sell_cnt_6h ?? 0),
            volume: current.vol_6h ?? 0,
            traderCount: current.trader_cnt_6h ?? 0,
            buyCount: current.buy_cnt_6h ?? 0,
            sellCount: current.sell_cnt_6h ?? 0,
          },
          '12h': {
            changeRatio: current.price_change_12h ?? 0,
            txCount: (current.buy_cnt_12h ?? 0) + (current.sell_cnt_12h ?? 0),
            volume: current.vol_12h ?? 0,
            traderCount: current.trader_cnt_12h ?? 0,
            buyCount: current.buy_cnt_12h ?? 0,
            sellCount: current.sell_cnt_12h ?? 0,
          },
          '1d': {
            changeRatio: current.price_change_24h ?? 0,
            txCount: (current.buy_cnt_24h ?? 0) + (current.sell_cnt_24h ?? 0),
            volume: current.vol_24h ?? 0,
            traderCount: current.trader_cnt_24h ?? 0,
            buyCount: current.buy_cnt_24h ?? 0,
            sellCount: current.sell_cnt_24h ?? 0,
          },
        },
        myTokenData: {
          buyAmount: 0,
          sellAmount: 0,
          holdAmount: 0,
          pnlValue: 0,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        txHistory: baseInfoData.recent_transactions.map((tx: any) => ({
          id: tx.tx ?? undefined,
          // timestamp: new Date(Number(tx.time)),
          timestamp: tx.time.toString(),
          type: tx.type ? 'buy' : 'sell',
          totalUsd: tx.total_usd,
          tokenAmount: tx.amount,
          price: tx.price,
          walletAddress: tx.wallet.wallet_address,
          isFirstBuyTx: tx.wallet.first_buy ?? false,
          isTopHolder: tx.wallet.top10holder ?? false,
          network: chainName,
        })),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        positionHistory: baseInfoData.position_info.map((tx: any, idx: number) => ({
          id: tx.positionId ?? `position_rest_data_id_${tx.type}_${tx.time}_${idx}`,
          // timestamp: new Date(Number(tx.time)),
          timestamp: tx.time.toString(),
          type: tx.type ?? '',
          totalUsd: tx.total_usd,
          tokenAmount: tx.amount,
          price: tx.price,
          walletAddress: tx.wallet.wallet_address,
          isFirstBuyTx: tx.wallet.first_buy ?? false,
          isTopHolder: tx.wallet.top10holder ?? false,
          status: tx.status ?? 'success',
        })),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        limitHistory: baseInfoData?.limit_info ? baseInfoData?.limit_info.map((tx: any, idx: number) => ({
          id: tx.limitId ?? `limit_rest_data_id_${tx.type}_${tx.time}_${idx}`,
          // timestamp: new Date(Number(tx.time)),
          timestamp: tx?.time?.toString() ?? '',
          type: tx.type ?? '',
          totalUsd: tx.total_usd,
          tokenAmount: tx.amount,
          price: tx.order_price,
          limit_type: tx.limit_type,
          walletAddress: tx.wallet,
          isFirstBuyTx: tx.wallet.first_buy ?? false,
          isTopHolder: tx.wallet.top10holder ?? false,
          status: tx.status ?? 'success',
        })) : [],
        holders: baseInfoData.holder_list,
      },
    })

    const params = {
      address: tokenAddress,
      network: chainName,
      user_id: userId,
    }

    TOKEN_CHANNELS.forEach((channel) => {
      wsManager.subscribe(
        channel,
        (payload: any) => {
          set((currentState) => {
            const currentTokenData = currentState.tokenData
            if (!currentTokenData) return currentState;

            if (channel === 'token_detail') {
              const { token, trades } = payload
              const prevTxHistory = currentTokenData.txHistory || [];
              const chainName = token.network;
              const allTx = [
                ...trades.map((tx: any) => ({
                  id: tx.tx,
                  timestamp: '',
                  type: tx.is_buy ? 'buy' : 'sell',
                  totalUsd: tx.total_usd,
                  tokenAmount: tx.amount,
                  price: tx.price,
                  walletAddress: tx.wallet.address,
                  isFirstBuyTx: tx.wallet.first_buy ?? false,
                  isTopHolder: tx.wallet.top10holder ?? false,
                  network: chainName,
                })),
                ...prevTxHistory.filter(
                  (restTx: any) => !trades.some((tx: any) => tx.tx === restTx.id)
                ),
              ];
              return {
                ...currentState,
                tokenData: {
                  ...currentTokenData,
                  baseInfo: {
                    chainName: token.network,
                    address: token.address,
                    uri: token.uri,
                  },
                  marketInfo: {
                    price: token.price ?? 0,
                    marketCap: token.mc ?? 0,
                    dayVolume: token.vol_24h ?? 0,
                    liquidity: token.liquidity ?? 0,
                    totalSupply: token.total_supply ?? 0,
                  },
                  auditInfo: {
                    hasNoMint: true,
                    hasBlackList: false,
                    hasBurn: true,
                    topTenPercent: token.top10holders ?? 0,
                  },
                  pastData: {
                    '5m': {
                      changeRatio: token.price_change_5m ?? 0,
                      txCount: (token.buy_cnt_5m ?? 0) + (token.sell_cnt_5m ?? 0),
                      volume: token.vol_5m ?? 0,
                      traderCount: token.trader_cnt_5m ?? 0,
                      buyCount: token.buy_cnt_5m ?? 0,
                      sellCount: token.sell_cnt_5m ?? 0,
                    },
                    '1h': {
                      changeRatio: token.price_change_1h ?? 0,
                      txCount: (token.buy_cnt_1h ?? 0) + (token.sell_cnt_1h ?? 0),
                      volume: token.vol_1h ?? 0,
                      traderCount: token.trader_cnt_1h ?? 0,
                      buyCount: token.buy_cnt_1h ?? 0,
                      sellCount: token.sell_cnt_1h ?? 0,
                    },
                    '6h': {
                      changeRatio: token.price_change_6h ?? 0,
                      txCount: (token.buy_cnt_6h ?? 0) + (token.sell_cnt_6h ?? 0),
                      volume: token.vol_6h ?? 0,
                      traderCount: token.trader_cnt_6h ?? 0,
                      buyCount: token.buy_cnt_6h ?? 0,
                      sellCount: token.sell_cnt_6h ?? 0,
                    },
                    '12h': {
                      changeRatio: token.price_change_12h ?? 0,
                      txCount: (token.buy_cnt_12h ?? 0) + (token.sell_cnt_12h ?? 0),
                      volume: token.vol_12h ?? 0,
                      traderCount: token.trader_cnt_12h ?? 0,
                      buyCount: token.buy_cnt_12h ?? 0,
                      sellCount: token.sell_cnt_12h ?? 0,
                    },
                    '1d': {
                      changeRatio: token.price_change_24h ?? 0,
                      txCount: (token.buy_cnt_24h ?? 0) + (token.sell_cnt_24h ?? 0),
                      volume: token.vol_24h ?? 0,
                      traderCount: token.trader_cnt_24h ?? 0,
                      buyCount: token.buy_cnt_24h ?? 0,
                      sellCount: token.sell_cnt_24h ?? 0,
                    },
                  },
                  txHistory: allTx,
                },
              }
            }
            if (channel === 'position_info') {
              const isPositionData = (
                data: unknown
              ): data is {
                positionId: string
                time: string | number
                type: string
                total_usd: number
                amount: number
                price: number
                wallet?: {
                  wallet_address: string
                  first_buy?: boolean
                  top10holder?: boolean
                }
                status?: string
              } => {
                return (
                  typeof data === 'object' &&
                  data !== null &&
                  'positionId' in data
                )
              }
              const data = payload
              if (isPositionData(data)) {
                const newPosition = {
                  id: data.positionId,
                  timestamp: new Date(data.time),
                  type: data.type as 'buy' | 'sell',
                  totalUsd: data.total_usd,
                  tokenAmount: data.amount,
                  price: data.price,
                  walletAddress: data.wallet?.wallet_address ?? '',
                  isFirstBuyTx: data.wallet?.first_buy ?? false,
                  isTopHolder: data.wallet?.top10holder ?? false,
                  status: data.status,
                }
                const prev = currentTokenData.positionHistory.find(
                  (tx) => tx.id === newPosition.id
                )
                const prevStatus = prev?.status?.toLowerCase()
                const currStatus = newPosition.status?.toLowerCase()
                if (
                  prevStatus !== currStatus &&
                  (currStatus === 'success' || currStatus === 'failed')
                ) {
                  const toastType =
                    currStatus === 'failed' ? 'error' : 'success'
                  const statusText =
                    currStatus === 'failed' ? 'Failed' : 'Success'
                  toast[toastType](`Transaction ${statusText}`, {
                    description: `Position ID: ${newPosition.id}\nType: ${newPosition.type?.toUpperCase()}\nAmount: ${newPosition.tokenAmount}\nPrice: $${newPosition.price}\nWallet: ${newPosition.walletAddress}`,
                    duration: 5000,
                  })
                }
                return {
                  ...currentState,
                  tokenData: {
                    ...currentTokenData,
                    positionHistory: [
                      newPosition,
                      ...currentTokenData.positionHistory.filter(
                        tx => tx.id !== newPosition.id
                      ),
                    ].slice(0, 500),
                  },
                }
              }
              return currentState
            }
            if (channel === 'limit_info') {
              const data = payload as LimitOrderRespType[];

              data.map(order => {
                const currStatus = order.status.toLowerCase()
                if (currStatus === 'success' || currStatus === 'failed') {
                  toast[currStatus === 'success' ? 'success' : 'error'](`Transaction ${currStatus === 'success' ? 'Success' : 'Failed'}`, {
                    description: `Limit ID: ${order.limitId}\nType: ${order.type.toUpperCase()}\nAmount: ${order.amount}\nPrice: $${order.order_price}\n${order.wallet ? 'Wallet:' + order.wallet : ''}`,
                    duration: 5000,
                  })
                }

                const prevIndex = currentTokenData.limitHistory.findIndex(
                  (tx) => tx.id === order.limitId
                )
                if (prevIndex < 0) {
                  if (currStatus === 'success' || currStatus === 'failed') return;

                  currentTokenData.limitHistory.push({
                    id: order.limitId,
                    timestamp: new Date(order.created),
                    type: order.type as 'buy' | 'sell',
                    limit_type: order.limit_type,
                    totalUsd: order.amount * order.order_price,
                    tokenAmount: order.amount,
                    price: order.order_price,
                    walletAddress: order.wallet ?? '',
                    status: order.status
                  })

                  return;
                }

                if (currStatus === 'success' || currStatus === 'failed') {
                  currentTokenData.limitHistory.splice(prevIndex, 1);
                } else {
                  currentTokenData.limitHistory[prevIndex] = {
                    ...currentTokenData.limitHistory[prevIndex],
                    timestamp: new Date(order.created),
                    type: order.type as 'buy' | 'sell',
                    limit_type: order.limit_type,
                    totalUsd: order.amount * order.order_price,
                    tokenAmount: order.amount,
                    price: order.order_price,
                    walletAddress: order.wallet ?? '',
                    status: order.status
                  }
                }
              })

              return {
                ...currentState,
                tokenData: {
                  ...currentTokenData,
                  limitHistory: [
                    ...currentTokenData.limitHistory
                  ]
                },
              };
            }

            return currentState;
        })},
        params
      )
    })
  },

  unsubscribe: () => {
    const state = get()

    if (!isMockUpDataUse) {
      TOKEN_CHANNELS.forEach((channel) => {
        wsManager.unsubscribe(channel)
      })
    }

    if (isMockUpDataUse && state._mockIntervalId) {
      clearInterval(state._mockIntervalId)
    }

    set({
      isConnected: false,
      isLoading: false,
      tokenData: null,
      _mockIntervalId: undefined,
    })
  },
}))
