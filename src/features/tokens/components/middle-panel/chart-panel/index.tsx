import { useTokenStore } from '@/lib/stores/tokenStore'

export function TokenChart() {
  const baseInfo = useTokenStore((s) => s.tokenData?.baseInfo)

  if (!baseInfo) return null

  const rawChainName = baseInfo.chainName?.toLowerCase() || ''
  const chainName = rawChainName === 'solana' ? 'sol' : rawChainName

  return (
    <div className='x-full h-[calc(100%+36px)] border'>
      <iframe
        className='size-full'
        src={`https://www.gmgn.cc/kline/${chainName}/${baseInfo.address}`}
      />
    </div>
  )
}
