import { useTokenStore } from '@/lib/stores/tokenStore'
import { formatCompactNumber } from '@/lib/utils/mathUtils'

export function DayVolume() {
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const dayVolume = marketInfo?.dayVolume ?? 0

  if (!marketInfo) return null

  return (
    <div className='flex flex-col items-center justify-between'>
      <span className='text-muted-foreground text-xs'>24H Volume</span>
      <div className='text-muted-foreground flex'>
        $
        <span className='text-foreground font-bold'>
          {formatCompactNumber(dayVolume, 2)}
        </span>
      </div>
    </div>
  )
}
