import { MarketInfo } from '@/features/tokens/components/summary-panel/marketInfo'
import { TokenBasicInfo } from '@/features/tokens/components/summary-panel/tokenBasicInfo'

export function TokenSummaryBar() {
  return (
    <div className='flex w-full items-center justify-between rounded-2xl bg-gradient-to-t from-transparent to-[#16161606] dark:to-[#161616e6]'>
      <TokenBasicInfo />
      <MarketInfo />
    </div>
  )
}
