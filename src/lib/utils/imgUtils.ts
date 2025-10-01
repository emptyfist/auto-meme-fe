import allLogo from '@/assets/all-logo.svg'
import bscLogo from '@/assets/bsc-logo.svg'
import ethLogo from '@/assets/eth-logo.svg'
import facebookLogo from '@/assets/sns/facebook-logo.svg'
import instagramLogo from '@/assets/sns/instagram-logo.svg'
import worldLogo from '@/assets/sns/internet-logo.svg'
import redditLogo from '@/assets/sns/reddit-logo.svg'
import telegramLogo from '@/assets/sns/telegram-logo.svg'
import tiktokLogo from '@/assets/sns/tiktok-logo.svg'
// SNS Logos
import xLogo from '@/assets/sns/x-logo.svg'
// import twitterLogo from '@/assets/sns/x-logo.svg'
import youtubeLogo from '@/assets/sns/youtube-logo.svg'
import solLogo from '@/assets/sol-logo.svg'
import { ChainType } from '@/lib/types/network'

// const PUMPPY = 'https://gmgn.ai/external-res/cc273b6cf157c80b150195b9be17ad44.webp'
// const BUBBY = 'https://gmgn.ai/external-res/420975e518b9f0fa72ef3bafe10e5c84.webp'
// const B651 = 'https://gmgn.ai/external-res/b651fd8d467d1df09791ed707632c4bf.webp'

export function getChainIcon(chain: ChainType): string {
  switch (chain.toLocaleLowerCase() as string) {
    case ChainType.CHAIN_ALL.toLocaleLowerCase():
      return allLogo
    case ChainType.CHAIN_ETHEREUM.toLocaleLowerCase():
    case 'ETHEREUM'.toLocaleLowerCase():
      return ethLogo
    case ChainType.CHAIN_BINANCE.toLocaleLowerCase():
    case 'BINANCE'.toLocaleLowerCase():
      return bscLogo
    case ChainType.CHAIN_SOLANA.toLocaleLowerCase():
    case 'SOLANA'.toLocaleLowerCase():
      return solLogo
  }
  return allLogo
}

/**
 * Get the token icon from the token symbol
 * @param tokenSymbol - The symbol of the token
 * @returns The token icon
 */
export function getTokenIcon(tokenSymbol: string): string {
  return tokenIconMap[tokenSymbol.toUpperCase()] || ''
}

export function getSNSIconSingle(url: string): string {
  const snsIcons: Record<string, string> = {
    x: xLogo,
    twitter: xLogo,
    telegram: telegramLogo,
    youtube: youtubeLogo,
    facebook: facebookLogo,
    instagram: instagramLogo,
    reddit: redditLogo,
    tiktok: tiktokLogo,
    website: worldLogo,
  }

  const lowerUrl = url.toLowerCase()
  if (lowerUrl.includes('x.com') || lowerUrl.includes('twitter.com'))
    return snsIcons['x']
  if (lowerUrl.includes('t.me')) return snsIcons['telegram']
  if (lowerUrl.includes('youtube.com')) return snsIcons['youtube']
  if (lowerUrl.includes('facebook.com')) return snsIcons['facebook']
  if (lowerUrl.includes('instagram.com')) return snsIcons['instagram']
  if (lowerUrl.includes('reddit.com')) return snsIcons['reddit']
  if (lowerUrl.includes('tiktok.com')) return snsIcons['tiktok']
  if (lowerUrl.startsWith('http')) return snsIcons['website']

  return ''
}

export function getSNSUrlSingle(url: string): string {
  return typeof url === 'string' ? url : ''
}

// dummy icon datas
// TODO: must get the icon datas from real data
export const tokenIconMap: Record<string, string> = {
  ETH: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
  BTC: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png',
  SOL: 'https://assets.coingecko.com/coins/images/4128/large/solana.png',
  BNB: 'https://assets.coingecko.com/coins/images/825/large/bnb-icon2_2x.png',
  ADA: 'https://assets.coingecko.com/coins/images/975/large/cardano.png',
  XRP: 'https://assets.coingecko.com/coins/images/44/large/xrp-symbol-white-128.png',
  DOGE: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
  DOT: 'https://assets.coingecko.com/coins/images/12171/large/polkadot.png',
  LTC: 'https://assets.coingecko.com/coins/images/2/large/litecoin.png',
  LINK: 'https://assets.coingecko.com/coins/images/877/large/chainlink-new-logo.png',
  // SHIB: 'https://assets.coingecko.com/coins/images/11939/large/shiba.png',
  AVAX: 'https://assets.coingecko.com/coins/images/12559/large/Avalanche_Circle_RedWhite_Trans.png',
  LUNA: 'https://assets.coingecko.com/coins/images/8284/large/luna1557227471663.png',
  ALGO: 'https://assets.coingecko.com/coins/images/4380/large/download.png',
  XLM: 'https://assets.coingecko.com/coins/images/100/large/Stellar_symbol_black_RGB.png',
  XMR: 'https://assets.coingecko.com/coins/images/69/large/monero_logo.png',
  EOS: 'https://assets.coingecko.com/coins/images/738/large/eos-eos-logo.png',
  XTZ: 'https://assets.coingecko.com/coins/images/976/large/Tezos-logo.png',
  MIOTA: 'https://assets.coingecko.com/coins/images/692/large/IOTA_Swirl.png',
  DASH: 'https://assets.coingecko.com/coins/images/19/large/dash-logo.png',
  USDT: 'https://assets.coingecko.com/coins/images/325/standard/Tether.png',
  USDC: 'https://assets.coingecko.com/coins/images/6319/standard/usdc.png',
  PUPPY: 'https://gmgn.ai/external-res/8e2459b224419acf8e12c1428b19f8d6.webp',
  PIGGY: 'https://gmgn.ai/external-res/1aaec7fb5b0d32a422cee1f5da1ec109.webp',
  LABUBU: 'https://gmgn.ai/external-res/1aaec7fb5b0d32a422cee1f5da1ec109.webp',
  MIRAI: 'https://gmgn.ai/external-res/12484ba9c0e5a33cfceb834608fad203.webp',
  // SHIBBU: 'https://gmgn.ai/external-res/4420a45bd90d88636d581c78d1c4159e.webp',
  PEPPE: 'https://gmgn.ai/external-res/2c52a4f3535549f78e41e9a17c795da6.webp',
  HBUD: 'https://gmgn.ai/external-res/5849474eab91cab6417ca84aaba1d121.webp',
  GRE: 'https://gmgn.ai/external-res/3db68a0f20cb3ee609dd293a6df96566.webp',
  PUMPPY: 'https://gmgn.ai/external-res/cc273b6cf157c80b150195b9be17ad44.webp',
  MATIC: 'https://assets.coingecko.com/coins/images/4713/standard/polygon.png',
  ARB: 'https://assets.coingecko.com/coins/images/16547/standard/arb.jpg',
}
