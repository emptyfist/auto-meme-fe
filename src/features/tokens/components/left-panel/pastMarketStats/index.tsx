import { useState } from 'react'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { TokenPastKind } from '@/lib/types/tokens'
import { formatCompactNumber } from '@/lib/utils/mathUtils'

const PAST_KINDS = [
  { key: TokenPastKind.MIN_5, label: '5m' },
  { key: TokenPastKind.HOUR_1, label: '1h' },
  { key: TokenPastKind.HOUR_6, label: '6h' },
  { key: TokenPastKind.HOUR_12, label: '12h' },
  { key: TokenPastKind.HOUR_24, label: '1d' },
]

export function PastMarketStats() {
  const [selected, setSelected] = useState<TokenPastKind>(TokenPastKind.MIN_5)
  const pastData = useTokenStore((s) => s.tokenData?.pastData?.[selected])

  if (!pastData) return null

  const { changeRatio, txCount, volume, traderCount, buyCount, sellCount } =
    pastData
  const total = buyCount + sellCount
  const buyRatio = total ? buyCount / total : 0
  const sellRatio = total ? sellCount / total : 0

  return (
    <div className='w-full p-3 pr-1'>
      {/* Time Range Tabs */}
      <div className='flex items-center justify-between rounded-lg border p-1 text-sm font-medium'>
        {PAST_KINDS.map((k) => {
          const isSelected = selected === k.key
          return (
            <div
              key={k.key}
              onClick={() => setSelected(k.key)}
              className={`flex-1 cursor-pointer text-center transition-colors ${
                isSelected
                  ? 'rounded-lg bg-[#1a1a1a] px-2 py-1 font-semibold text-[#FFA100]'
                  : 'text-[#6e6e73]'
              }`}
            >
              {k.label}
            </div>
          )
        })}
      </div>
      {/* Stats Card */}
      <div className='bg-muted mt-4 rounded-xl px-3 py-3 text-sm shadow dark:bg-[#1a1a1a] dark:text-white'>
        <div className='flex divide-x text-center'>
          <div className='flex-1 px-2'>
            <div
              className={`text-base font-bold ${
                changeRatio > 0
                  ? 'text-[#3C8D59]'
                  : changeRatio < 0
                    ? 'text-[#C74444]'
                    : 'dark:text-white'
              }`}
            >
              {changeRatio > 0 ? '+' : ''}
              {formatCompactNumber(changeRatio, 2)}%
            </div>
            <div className='text-xs text-[#999]'>Change</div>
          </div>
          <div className='flex-1 px-2'>
            <div className='text-base font-bold'>
              {txCount.toLocaleString()}
            </div>
            <div className='text-xs text-[#999]'>Transactions</div>
          </div>
          <div className='flex-1 px-2'>
            <div className='text-base font-bold'>
              ${formatCompactNumber(volume, 2)}
            </div>
            <div className='text-xs text-[#999]'>Volume</div>
          </div>
          <div className='flex-1 px-2'>
            <div className='text-base font-bold'>
              {traderCount.toLocaleString()}
            </div>
            <div className='text-xs text-[#999]'>Traders</div>
          </div>
        </div>
      </div>
      {/* Buyers/Sellers Ratio Bar */}
      <div className='mt-5 px-6'>
        <div className='mb-1 flex justify-between text-sm font-bold'>
          <span className='text-[#3C8D59]'>{buyCount}</span>
          <span className='text-[#C74444]'>{sellCount}</span>
        </div>
        <div className='bg-muted flex h-2 w-full overflow-hidden rounded'>
          <div
            className='bg-[#3C8D59] transition-all duration-300'
            style={{ width: `${buyRatio * 100}%` }}
          />
          <div
            className='bg-[#C74444] transition-all duration-300'
            style={{ width: `${sellRatio * 100}%` }}
          />
        </div>
        <div className='text-muted-foreground mt-1 flex justify-between text-xs'>
          <span>Buyers</span>
          <span>Sellers</span>
        </div>
      </div>
    </div>
  )
}
