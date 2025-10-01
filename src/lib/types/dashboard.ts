import { ChainType } from '@/lib/types/network'
import { timeAgo, parseISODate } from '@/lib/utils/timeUtils'

export enum TokenStatus {
  TOKEN_STATUS_NEW_CREATED = 0,
  TOKEN_STATUS_COMPLETING = 1,
  TOKEN_STATUS_MIGRATED = 2,
}

export type DashboardRespData = {
  name: string
  symbol: string
  address: string
  network: string
  price: number
  time: string
  uri: string
  status: number
  top10holders: number
  dev_holds: number
  cnt_sniper: number
  cnt_holder: number
  mc: number
  vol_1h: number
  vol_6h: number
  vol_24h: number
  txs_1h: number
  one_h_percent: number
  price_change_24h: number
}

export type TrendingRespData = {
  name: string
  address: string
  symbol: string
  network: string
  time: string
  uri: string
  liquidity: number
  mc: number
  holders: number
  txs: number
  price: number
  vol_1h?: number
  vol_6h?: number
  vol_24h?: number
  degen_audit: string
  change: number
  vol: number
}

export type WatchListRespData = {
  name: string
  address: string
  symbol: string
  network: string
  time: string
  uri: string
  liquidity: number
  mc: number
  holders: number
  txs: number
  price: number
  vol_1h?: number
  vol_6h?: number
  vol_24h?: number
  degen_audit: string
  change: number
  vol: number
}

export type SearchRespData = {
  name: string
  address: string
  network: string
  uri: {
    image: string
    name: string
    symbol: string
    description: string
    twitter: string
    telegram: string
    createdOn: string
  } | string
  liquidity: number
  '24h_mc': number
  '24h_vol': number
  mc: number
}

export type DashboardTokenData = {
  id: string
  network: ChainType
  name: string
  symbol: string
  image: string
  price: number
  marketCap: number
  change24h: number
  volume: number
  volume_6h: number
  volume_1h: number
  timeAgo: string
  holders: number
  transactions: number
  isRunning: boolean
  buyPressure: number
  sellPressure: number
  tokenStatus: TokenStatus
  tokenAddress: string
}

const defaultTokenData: DashboardTokenData = {
  id: '0x123456789012345678901234567890',
  network: ChainType.CHAIN_SOLANA,
  name: 'TESTCOIN',
  symbol: 'TEST',
  image: 'http://example.com/1.webp',
  price: 0.0001234,
  marketCap: 1234567890,
  change24h: 45.67,
  volume: 12345678,
  volume_6h: 18561,
  volume_1h: 8165,
  timeAgo: timeAgo(new Date()),
  holders: 567,
  transactions: 345,
  isRunning: false,
  buyPressure: 0,
  sellPressure: 0,
  tokenStatus: TokenStatus.TOKEN_STATUS_NEW_CREATED,
  tokenAddress: '0x123456789012345678901234567890',
}

export function dashboardRespToTokenData(
  resp: DashboardRespData
): DashboardTokenData {
  if (resp.name === undefined) {
    console.log(resp)
  }

  if (resp === undefined) {
    return defaultTokenData
  }
  return {
    id: resp.address ?? defaultTokenData.id,
    network: (
      resp.network ?? defaultTokenData.network
    ).toUpperCase() as ChainType,
    name: (resp.name ?? defaultTokenData.name).toUpperCase(),
    symbol: resp.symbol ?? defaultTokenData.symbol,
    image: resp.uri ?? defaultTokenData.image,
    price: resp.price ?? defaultTokenData.price,
    marketCap: resp.mc ?? defaultTokenData.marketCap,
    change24h: resp.price_change_24h ?? defaultTokenData.change24h,
    volume: resp.vol_24h ?? defaultTokenData.volume,
    volume_6h: resp.vol_6h ?? defaultTokenData.volume_6h,
    volume_1h: resp.vol_1h ?? defaultTokenData.volume_1h,
    timeAgo: timeAgo(parseISODate(resp.time) ?? new Date()),
    holders: resp.cnt_holder ?? defaultTokenData.holders,
    transactions: resp.txs_1h ?? defaultTokenData.transactions,
    isRunning: false,
    buyPressure: 0,
    sellPressure: 0,
    tokenStatus: resp.status ?? (defaultTokenData.tokenStatus as TokenStatus),
    tokenAddress: resp.address ?? defaultTokenData.tokenAddress,
  }
}

export function trendingRespToTokenData(
  resp: TrendingRespData
): DashboardTokenData {
  return {
    id: resp.address ?? defaultTokenData.id,
    network: (
      resp.network ?? defaultTokenData.network
    ).toUpperCase() as ChainType,
    name: (resp.name ?? defaultTokenData.name).toUpperCase(),
    symbol: resp.symbol ?? defaultTokenData.symbol,
    image: resp.uri ?? defaultTokenData.image,
    price: resp.price ?? 0,
    marketCap: resp.mc ?? 0,
    change24h: resp.change ?? 0, // TODO : no field data in API
    volume: resp.vol ?? 0,
    volume_6h: resp.vol_6h ?? 0,
    volume_1h: resp.vol_1h ?? 0,
    timeAgo: timeAgo(parseISODate(resp.time) ?? new Date()),
    holders: resp.holders ?? 0,
    transactions: resp.txs ?? 0,
    isRunning: false,
    buyPressure: 0,
    sellPressure: 0,
    tokenStatus: TokenStatus.TOKEN_STATUS_NEW_CREATED,
    tokenAddress: resp.address ?? '',
  }
}

export function watchListRespToTokenData(
  resp: WatchListRespData
): DashboardTokenData {
  return {
    id: resp.address ?? defaultTokenData.id,
    network: (
      resp.network ?? defaultTokenData.network
    ).toUpperCase() as ChainType,
    name: (resp.name ?? defaultTokenData.name).toUpperCase(),
    symbol: resp.symbol ?? defaultTokenData.symbol,
    image: resp.uri ?? defaultTokenData.image,
    price: resp.price ?? 0,
    marketCap: resp.mc ?? 0,
    change24h: resp.change ?? 0, // TODO : no field data in API
    volume: resp.vol ?? 0,
    volume_6h: resp.vol_6h ?? 0,
    volume_1h: resp.vol_1h ?? 0,
    timeAgo: timeAgo(parseISODate(resp.time) ?? new Date()),
    holders: resp.holders ?? 0,
    transactions: resp.txs ?? 0,
    isRunning: false,
    buyPressure: 0,
    sellPressure: 0,
    tokenStatus: TokenStatus.TOKEN_STATUS_NEW_CREATED,
    tokenAddress: resp.address ?? '',
  }
}

export function searchRespToTokenData(
  resp: SearchRespData
): DashboardTokenData {
  let image = defaultTokenData.image
  let symbol = defaultTokenData.symbol
  if (typeof resp.uri === 'object' && resp.uri !== null) {
    image = resp.uri.image ?? image
    symbol = resp.uri.symbol ?? symbol
  }
  if (typeof resp.uri === 'string') {
    image = resp.uri
  }
  return {
    id: resp.address ?? defaultTokenData.id,
    network: (
      resp.network ?? defaultTokenData.network
    ).toUpperCase() as ChainType,
    name: (resp.name ?? defaultTokenData.name).toUpperCase(),
    symbol,
    image,
    price: 0,
    marketCap: resp.mc ?? defaultTokenData.marketCap,
    change24h: 0, // TODO : no exist field data
    volume: resp['24h_vol'] ?? defaultTokenData.volume,
    volume_6h: 0,
    volume_1h: 0,
    timeAgo: '',
    holders: 0,
    transactions: 0,
    isRunning: false,
    buyPressure: 0,
    sellPressure: 0,
    tokenStatus: TokenStatus.TOKEN_STATUS_NEW_CREATED,
    tokenAddress: resp.address ?? defaultTokenData.tokenAddress,
  }
}

export enum QuickWalletSelectType {
  WALLET_SELECT_MANUAL = 'MANUAL',
  WALLET_SELECT_AUTO = 'AUTO',
}
