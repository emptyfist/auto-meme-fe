import { DayVolume } from '@/features/tokens/components/summary-panel/dayVolume'
import { Liquidity } from '@/features/tokens/components/summary-panel/liquidity'
import { MarketCap } from '@/features/tokens/components/summary-panel/marketCap'
import { MarketPrice } from '@/features/tokens/components/summary-panel/marketPrice'
import { TotalSupply } from '@/features/tokens/components/summary-panel/totalSupply'

export function MarketInfo() {
  return (
    <div className='flex w-full items-center justify-between px-4 py-2'>
      {/* Price */}
      <MarketPrice />

      {/* Market Stats */}
      <div className='flex gap-18 pr-12'>
        <MarketCap />
        <DayVolume />
        <Liquidity />
        <TotalSupply />
      </div>
    </div>
  )
}
