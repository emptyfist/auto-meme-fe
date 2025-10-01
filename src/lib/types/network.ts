export enum ChainType {
  CHAIN_ALL = 'ALL',
  CHAIN_ETHEREUM = 'ETH',
  CHAIN_BINANCE = 'BSC',
  CHAIN_SOLANA = 'SOL',
}

export const networkNames: Record<ChainType, string> = {
  [ChainType.CHAIN_ALL]: 'All',
  [ChainType.CHAIN_ETHEREUM]: 'ETH',
  [ChainType.CHAIN_BINANCE]: 'BSC',
  [ChainType.CHAIN_SOLANA]: 'SOL',
}

export const nativeCoinNames: Record<ChainType, string> = {
  [ChainType.CHAIN_ALL]: '---',
  [ChainType.CHAIN_ETHEREUM]: 'ETH',
  [ChainType.CHAIN_BINANCE]: 'BNB',
  [ChainType.CHAIN_SOLANA]: 'SOL',
}
