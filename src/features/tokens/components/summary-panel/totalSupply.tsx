import { useTokenStore } from '@/lib/stores/tokenStore'
import { formatCompactNumber } from '@/lib/utils/mathUtils'

export function TotalSupply() {
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const totalSupply = marketInfo?.totalSupply ?? 0

  if (!marketInfo) return null

  return (
    <div className='flex flex-col items-center justify-between'>
      <span className='text-muted-foreground text-xs'>Total Supply</span>
      <span className='font-bold'>{formatCompactNumber(totalSupply, 2)}</span>
    </div>
  )
}
