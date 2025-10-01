type COIN_PRICE = {
  price: number
  change24h: number
}

export type CryptoPrices = Record<'SOL' | 'ETH' | 'BSC', COIN_PRICE>
