import { useNavigate } from '@tanstack/react-router'
import { ChainType } from '@/lib/types/network'

export const navigateToTokenDetail = (
  navigate: ReturnType<typeof useNavigate>,
  network?: ChainType | ChainType.CHAIN_ALL,
  tokenAddress?: string | ''
) => {
  if (network === ChainType.CHAIN_ALL || tokenAddress === '') return

  console.log('nagivation ' + tokenAddress)
  // const refererId = '123123' // TODO: must to get the user's referal id
  // const refererAndTokenId = refererId + '_' + tokenAddress // TODO: must use the toke address when implementing the interactive code with backend
  const refererAndTokenId = tokenAddress ? tokenAddress : ''
  navigate({
    to: '/tokens/$chainName/$refererAndTokenId',
    params: {
      chainName: network as string,
      refererAndTokenId: refererAndTokenId,
    },
  })
}
