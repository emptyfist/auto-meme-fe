import { useTokenStore } from '@/lib/stores/tokenStore'
import { formatCompactNumber } from '@/lib/utils/mathUtils'

export function MarketCap() {
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const marketCap = marketInfo?.marketCap ?? 0

  if (!marketInfo) return null

  return (
    <div className='flex flex-col items-center justify-between'>
      <span className='text-muted-foreground text-xs'>Market Cap</span>
      <div className='text-muted-foreground flex'>
        $
        <span className='text-foreground font-bold'>
          {formatCompactNumber(marketCap, 2)}
        </span>
      </div>
    </div>
  )
}
