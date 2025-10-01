import { useEffect } from 'react'
import useSWR from 'swr'
import { useSearchTokenStore } from '@/lib/stores/searchTokenStore'
import {
  DashboardTokenData,
  SearchRespData,
  searchRespToTokenData,
} from '@/lib/types/dashboard'
import { ChainType } from '@/lib/types/network'
import { client } from './client'

const fetcher = async (
  _key: string,
  keyword: string,
  network: ChainType
): Promise<DashboardTokenData[]> => {
  // For real API calls, uncomment the following code block and use the client to fetch data

  try {
    // GET /api/wallets
    const response = await client.get<{ searched_tokens: SearchRespData[] }>(
      '/tokens/search',
      { keyword }
    )
    return response.searched_tokens.map(searchRespToTokenData)
  } catch (error) {
    console.error('Something went wrong. Please try again later. ', error)
    throw error
  }

  // return dummy data for testing purposes
  console.log('selected network : ', network, ', keyword: ', keyword)
  return []
}

export function useSearchTokenSWR(
  keyword: string,
  network?: ChainType | ChainType.CHAIN_ALL
) {
  const setIsLoading = useSearchTokenStore((state) => state.setIsLoading)
  const setTokens = useSearchTokenStore((state) => state.setTokens)
  const { data, error, isLoading } = useSWR(
    ['searchTokens', keyword, network],
    ([key, keyword, network]) => fetcher(key, keyword, network as ChainType),
    {
      dedupingInterval: 5000,
      revalidateOnFocus: true,
      errorRetryCount: 3,
    }
  )
  // when loading state was changed, set it to the store value
  useEffect(() => {
    setIsLoading(isLoading)
  }, [isLoading, setIsLoading])

  useEffect(() => {
    if (data) setTokens(data)
  }, [data, setTokens])

  return { data, error, isLoading }
}
