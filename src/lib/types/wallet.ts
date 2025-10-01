import { ChainType } from '@/lib/types/network'

export interface TokenInfo {
  name?: string
  symbol?: string
  balance?: number
  price?: number
  network?: ChainType
  address?: string
  logo?: string
  decimals?: number
  uri?: string
  image?: string
}

export interface WalletInfo {
  id?: string
  address: string
  name: string
  network: ChainType
  is_default: boolean
  tokens: TokenInfo[]
  nativeBalance?: number
}

export interface InvitedFriend {
  friend_id: string
  trading_volume: number
  joined_at: string
}

export interface RefererInfo {
  referral_id: string
  invited_cnt: number
  friends_list: InvitedFriend[]
  total_rewards: number
}

export interface PnLData {
  date: string
  pnl: number
}

export interface HistoryInfo {
  id: string
  uri: string
  token: string
  network: string
  price: number
  amount: number
  payment_detail: number
  trade_type: 'buy' | 'sell'
  time: string
  date?: string // Added for compatibility, can be merged with `time`
  pnl?: number // Added for compatibility
}

export interface MyWalletInfo {
  wallet_info: WalletInfo[]
  history_info: HistoryInfo[]
  referral_info: RefererInfo
  pnl_info: PnLData[]
}

// get the token balance from wallet infos
// TODO: change this function to get a balance by using token address in production mode
export function getTokenBalance(wallet: WalletInfo, tokenName: string): number {
  if (wallet === null || wallet.tokens == null || wallet.tokens.length == 0)
    return 0

  const token: TokenInfo | undefined = wallet.tokens.find(
    (t) => t.symbol?.toLowerCase() === tokenName?.toLowerCase()
  )

  if (token) return token.balance ?? 0

  return 0
}

// Dummy datas
export const mockWallets: WalletInfo[] = [
  // Ethereum Wallets
  {
    id: '1',
    address: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    name: 'My ETH Wallet 1',
    network: ChainType.CHAIN_ETHEREUM,
    is_default: true,
    tokens: [
      {
        address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
      },
      {
        address: '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE',
      },
    ],
  },
  {
    id: '2',
    address: '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf',
    name: 'My ETH Wallet 2',
    is_default: true,
    network: ChainType.CHAIN_ETHEREUM,
    tokens: [
      {
        address: '0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f',
      },
      {
        address: '0x514910771af9ca656af840dff83e8264ecf986ca',
      },
    ],
  },
  // Solana Wallets
  {
    id: '3',
    address: '4HXAekL7JBMwZyeaCMurEMQZGxLHv4nZ5mnKVfPNu86V',
    name: 'My Solana Wallet',
    is_default: true,
    network: ChainType.CHAIN_SOLANA,
    tokens: [
      {
        address: 'AYZNqrbLyzW7oCZbi6yLsCm3WUtWZaUe3DkoHov5pump',
      },
      {
        address: '2xxwPRWQQEBpqApMi9EaVe2wLuLBSPTpzEG6kFT2Vhts',
      },
      {
        address: 'EnhML1BQjj2DxZgM1PyYjvQs5DnU18S4i3AbMKLTTbWo',
      },
    ],
  },
  // BSC Wallets
  {
    id: '5',
    address: '0x8894E0a0c962CB723c1976a4421c95949bE2D4E3',
    name: 'My BSC Wallet',
    is_default: true,
    network: ChainType.CHAIN_BINANCE,
    tokens: [
      {
        address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
      },
      {
        address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c',
      },
    ],
  },
]

export const mockHistory: HistoryInfo[] = [
  {
    id: '1',
    uri: '/images/ethereum.png',
    token: 'ETH',
    network: 'Ethereum',
    price: 3200.5,
    amount: 0.5,
    payment_detail: 1600.25,
    trade_type: 'buy',
    time: '2024-05-20 14:30',
  },
  {
    id: '2',
    uri: '/images/bitcoin.png',
    token: 'BTC',
    network: 'Bitcoin',
    price: 45000.0,
    amount: 0.1,
    payment_detail: 4500.0,
    trade_type: 'sell',
    time: '2024-05-19 10:00',
  },
  {
    id: '3',
    uri: '/images/cardano.png',
    token: 'ADA',
    network: 'Cardano',
    price: 0.6,
    amount: 5000,
    payment_detail: 3000.0,
    trade_type: 'buy',
    time: '2024-05-18 20:15',
  },
]

export const mockReferalInfo: RefererInfo = {
  referral_id: 'REF123XYZ',
  total_rewards: 150.75,
  invited_cnt: 1,
  friends_list: [
    {
      friend_id: 'friend1@example.com',
      trading_volume: 2500,
      joined_at: '2024-04-15',
      
    },
    {
      friend_id: 'friend2@example.com',
      trading_volume: 1500,
      joined_at: '2024-04-20',
    },
  ],
}

export const mockPnLData: PnLData[] = [
  { date: '2024-05-01', pnl: 150 },
  { date: '2024-05-02', pnl: -50 },
  { date: '2024-05-03', pnl: 200 },
]

export const mockWalletData: MyWalletInfo = {
  wallet_info: mockWallets,
  history_info: mockHistory,
  referral_info: mockReferalInfo,
  pnl_info: mockPnLData,
}
