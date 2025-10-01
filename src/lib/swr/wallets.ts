import { useEffect } from 'react'
import useSWR from 'swr'
import {
  getNativeBalance,
  getERC20Balance,
  getSolanaWalletBalance,
} from '@/lib/rpc/getTokens'
import { useWalletStore } from '@/lib/stores/walletStore'
import { useReferStore } from '@/lib/stores/refererStore'
import { ChainType } from '@/lib/types/network'
import { MyWalletInfo, WalletInfo, TokenInfo } from '@/lib/types/wallet'
import { getERC20TokenInfo } from '@/lib/utils/tokenUtils'
import { client } from './client'
import ethLogo from '@/assets/eth-logo.svg'
import bscLogo from '@/assets/bsc-logo.svg'
import solLogo from '@/assets/sol-logo.svg'

const EVM_RPC_URL =
  import.meta.env.VITE_EVM_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
const BSC_RPC_URL =
  import.meta.env.VITE_BSC_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
const SOL_RPC_URL =
  import.meta.env.VITE_SOL_RPC_ALCH_URL + '/' + import.meta.env.VITE_EVM_RPC_PK

const getNativeTokenInfo = (chainType: ChainType): TokenInfo => {
  switch (chainType.toLowerCase()) {
    case 'eth':
      return {
        name: 'Ethereum',
        symbol: 'ETH',
        network: ChainType.CHAIN_ETHEREUM,
        address: undefined,
      }
    case 'bsc':
      return {
        name: 'Binance Coin',
        symbol: 'BNB',
        network: ChainType.CHAIN_BINANCE,
        address: undefined,
      }
    case 'sol':
      return {
        name: 'Solana',
        symbol: 'SOL',
        network: ChainType.CHAIN_SOLANA,
        address: undefined,
      }
    default:
      return {
        name: 'Unknown',
        symbol: 'UNKNOWN',
        network: chainType,
        address: undefined,
      }
  }
}

export function useWalletsSWR() {
  const setWallets = useWalletStore((state) => state.setWallets)
  const setReferers = useReferStore((state) => state.setReferers)
  const fetcher = async (): Promise<MyWalletInfo> => {
    const userId = localStorage.getItem('user_id')
    const rawData = await client.get<MyWalletInfo>('/wallets/info', {
      user_id: userId ?? '',
    })

    const updatedWallets: WalletInfo[] = await Promise.all(
      rawData.wallet_info.map(async (wallet) => {
        // Create native token info and prepend it to the tokens array
        const nativeToken = getNativeTokenInfo(wallet.network)
        const tokensWithNative = [nativeToken, ...wallet.tokens]

        const updatedTokens: TokenInfo[] = await Promise.all(
          tokensWithNative.map(async (token) => {
            // Case 1: Native Token (distinguished by having no address)
            if (!token.address) {
              const balance = await getNativeBalance(
                wallet.address,
                wallet.network,
                EVM_RPC_URL,
                BSC_RPC_URL,
                SOL_RPC_URL
              )
              let logo = ''
              switch (wallet.network.toLocaleLowerCase()) {
                case ChainType.CHAIN_ETHEREUM.toLocaleLowerCase():
                  logo = ethLogo
                  break
                case ChainType.CHAIN_BINANCE.toLocaleLowerCase():
                  logo = bscLogo
                  break
                case ChainType.CHAIN_SOLANA.toLocaleLowerCase():
                  logo = solLogo
                  break
                default:
                  logo = 'https://example.com/default_logo.png'
              }
              return { ...token, balance, logo }
            }

            // Case 2: ERC20 or SPL Token (has an address)
            const enrichedToken: Partial<TokenInfo> = { ...token }
            try {
              if (wallet.network.toLowerCase() === 'sol') {
                // const meta = await getSPLTokenInfo(token.address, SOL_RPC_URL)
                // if (meta) Object.assign(enrichedToken, meta)

                enrichedToken.balance = await getSolanaWalletBalance(wallet.address, token.address)

                if (token.uri) {
                  try {
                    const resp = await fetch(token.uri)
                    const data = await resp.json()
                    if (data.name) {
                      enrichedToken.name = data.name
                    }
                    if (data.image) {
                      enrichedToken.image = data.image
                    }
                  } catch (err) {
                    console.log(err)
                  }
                }

                enrichedToken.network = ChainType.CHAIN_SOLANA
              } else {
                // Assumes ETH or BSC
                const rpcUrl =
                  wallet.network.toLowerCase() === 'eth'
                    ? EVM_RPC_URL
                    : BSC_RPC_URL
                const meta = await getERC20TokenInfo(
                  token.address,
                  rpcUrl,
                  wallet.network as ChainType
                )
                if (meta) Object.assign(enrichedToken, meta)
                enrichedToken.balance = await getERC20Balance(
                  token.address,
                  wallet.address,
                  EVM_RPC_URL,
                  BSC_RPC_URL,
                  wallet.network as ChainType
                )
                enrichedToken.network =
                  wallet.network.toLowerCase() === 'eth'
                    ? ChainType.CHAIN_ETHEREUM
                    : ChainType.CHAIN_BINANCE
              }
            } catch (error) {
              console.error(`Failed to enrich token ${token.address}:`, error)
            }
            return enrichedToken as TokenInfo
          })
        )
        return { ...wallet, tokens: updatedTokens }
      })
    )

    return {
      ...rawData,
      wallet_info: updatedWallets,
    }
  }

  const { data, error, isLoading } = useSWR<MyWalletInfo>('wallets', fetcher, {
    refreshInterval: 60000,
    revalidateOnFocus: true,
    errorRetryCount: 3,
  })

  useEffect(() => {
    if (data) {
      setWallets(data)
      setReferers(data)
    }
  }, [data, setWallets, setReferers])

  return { data, error, isLoading }
}
