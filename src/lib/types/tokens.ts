
// TODO: must modify the structure on real environment

export type TokenData = {
  baseInfo: TokenBasicInfo
  marketInfo: TokenMarketInfo
  auditInfo: TokenAuditInfo
  pastData: {
    [K in TokenPastKind]: TokenPastData
  }
  myTokenData: MyTokenInfo
  txHistory: TokenTransaction[]
  holders: TokenHolder[]
  positionHistory: TokenPosition[]
  limitHistory: TokenLimit[]
}

export type TokenBasicInfo = {
  chainName: string
  address: string
  name?: string
  symbol?: string
  iconUrl?: string
  socials?: string[]
  uri?: string
}

export type TokenMarketInfo = {
  price: number
  marketCap: number
  dayVolume: number
  liquidity: number
  totalSupply: number
}

export type TokenAuditInfo = {
  hasNoMint: boolean
  hasBlackList: boolean
  hasBurn: boolean
  topTenPercent: number
}

export type TokenPastData = {
  changeRatio: number
  txCount: number
  volume: number
  traderCount: number
  buyCount: number
  sellCount: number
}

export type MyTokenInfo = {
  buyAmount: number
  sellAmount: number
  holdAmount: number
  pnlValue: number
}

export enum TokenPastKind {
  MIN_5 = '5m',
  HOUR_1 = '1h',
  HOUR_6 = '6h',
  HOUR_12 = '12h',
  HOUR_24 = '1d',
}

export type TokenTransaction = {
  id: string
  timestamp: Date
  type: 'buy' | 'sell'
  totalUsd: number
  tokenAmount: number
  price: number
  walletAddress: string
  isFirstBuyTx: boolean
  isTopHolder: boolean
  network: string
}

export type TokenPosition = {
  id: string
  timestamp: Date
  type: 'buy' | 'sell'
  totalUsd: number
  tokenAmount: number
  price: number
  walletAddress: string
  isFirstBuyTx: boolean
  isTopHolder: boolean
  status?: string
}

export type TokenLimit = {
  id: string
  timestamp: Date
  type: 'buy' | 'sell'
  totalUsd: number
  tokenAmount: number
  price: number
  walletAddress: string
  status?: string
  limit_type: string
}

export type TokenHolder = {
  id: string
  address: string
  ownedAmount: number
}

export type TPSLSetting = {
  id: string
  ratio: number
  sellAmount: number
}

// Mockup Data
export const dummyTransactions: TokenTransaction[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 6000),
    type: 'buy',
    totalUsd: 1234.56,
    tokenAmount: 1000,
    price: 1.23,
    walletAddress: '0x1234567890abcdef1234567890abcdef12345678',
    isFirstBuyTx: true,
    isTopHolder: false,
    network: 'Ethereum',
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 360000),
    type: 'sell',
    totalUsd: 2345.67,
    tokenAmount: 2000,
    price: 1.17,
    walletAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    isFirstBuyTx: false,
    isTopHolder: true,
    network: 'Ethereum',
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 7200000),
    type: 'buy',
    totalUsd: 3456.78,
    tokenAmount: 3000,
    price: 1.15,
    walletAddress: '0x9876543210fedcba9876543210fedcba98765432',
    isFirstBuyTx: false,
    isTopHolder: false,
    network: 'Ethereum',
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 10800000),
    type: 'sell',
    totalUsd: 4567.89,
    tokenAmount: 4000,
    price: 1.14,
    walletAddress: '0xfedcba9876543210fedcba9876543210fedcba98',
    isFirstBuyTx: true,
    isTopHolder: true,
    network: 'Ethereum',
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 14400000),
    type: 'buy',
    totalUsd: 5678.9,
    tokenAmount: 5000,
    price: 1.13,
    walletAddress: '0x5432109876fedcba5432109876fedcba54321098',
    isFirstBuyTx: false,
    isTopHolder: false,
    network: 'Ethereum',
  },
  {
    id: '6',
    timestamp: new Date(Date.now() - 18000000),
    type: 'sell',
    totalUsd: 6789.01,
    tokenAmount: 6000,
    price: 1.12,
    walletAddress: '0x1098765432fedcba1098765432fedcba10987654',
    isFirstBuyTx: false,
    isTopHolder: false,
    network: 'Ethereum',
  },
  {
    id: '7',
    timestamp: new Date(Date.now() - 21600000),
    type: 'buy',
    totalUsd: 7890.12,
    tokenAmount: 7000,
    price: 1.11,
    walletAddress: '0x3210987654fedcba3210987654fedcba32109876',
    isFirstBuyTx: false,
    isTopHolder: true,
    network: 'Ethereum',
  },
  {
    id: '8',
    timestamp: new Date(Date.now() - 25200000),
    type: 'sell',
    totalUsd: 8901.23,
    tokenAmount: 8000,
    price: 1.1,
    walletAddress: '0x7654321098fedcba7654321098fedcba76543210',
    isFirstBuyTx: true,
    isTopHolder: true,
    network: 'Ethereum',
  },
  {
    id: '9',
    timestamp: new Date(Date.now() - 28800000),
    type: 'buy',
    totalUsd: 9012.34,
    tokenAmount: 9000,
    price: 1.09,
    walletAddress: '0xba9876543210fedc ba9876543210fedcba987654',
    isFirstBuyTx: true,
    isTopHolder: false,
    network: 'Ethereum',
  },
  {
    id: '10',
    timestamp: new Date(Date.now() - 32400000),
    type: 'sell',
    totalUsd: 10123.45,
    tokenAmount: 10000,
    price: 1.08,
    walletAddress: '0xdcba9876543210fedcba9876543210fedcba9876',
    isFirstBuyTx: true,
    isTopHolder: true,
    network: 'Ethereum',
  },
]

// dummy data for token holders
export const dummyHolders: TokenHolder[] = [
  {
    id: '1',
    address: '0x1234567890abcdef1234567890abcdef12345678',
    ownedAmount: 155000,
  },
]

export const mockupTokenDetailData = (
  chainName: string,
  tokenAddress: string
): TokenData => {
  return {
    baseInfo: {
      chainName: chainName,
      address: tokenAddress,
      name: 'catwifmask',
      symbol: 'MASK',
      iconUrl:
        'https://gmgn.ai/external-res/0abfd74531d5cfeb461b36e7e93b05c8.webp',
      socials: ['https://twitter.com/sampletoken', 'https://t.me/sampletoken'],
    },
    marketInfo: {
      price: 0.00005234,
      marketCap: 1230000,
      dayVolume: 50000,
      liquidity: 1000000,
      totalSupply: 1000000000,
    },
    auditInfo: {
      hasNoMint: true,
      hasBlackList: false,
      hasBurn: true,
      topTenPercent: 7,
    },
    pastData: {
      '5m': {
        changeRatio: 2.5,
        txCount: 50,
        volume: 25000,
        traderCount: 30,
        buyCount: 35,
        sellCount: 15,
      },
      '1h': {
        changeRatio: 5.8,
        txCount: 180,
        volume: 95000,
        traderCount: 120,
        buyCount: 110,
        sellCount: 70,
      },
      '6h': {
        changeRatio: 10.2,
        txCount: 450,
        volume: 280000,
        traderCount: 320,
        buyCount: 280,
        sellCount: 170,
      },
      '12h': {
        changeRatio: 15.5,
        txCount: 890,
        volume: 520000,
        traderCount: 650,
        buyCount: 520,
        sellCount: 370,
      },
      '1d': {
        changeRatio: 22.3,
        txCount: 1500,
        volume: 980000,
        traderCount: 1100,
        buyCount: 850,
        sellCount: 650,
      },
    },
    myTokenData: {
      buyAmount: 1000,
      sellAmount: 200,
      holdAmount: 800,
      pnlValue: 180.5,
    },
    txHistory: dummyTransactions,
    holders: dummyHolders,
    positionHistory: dummyTransactions,
    limitHistory: [],
  }
}
