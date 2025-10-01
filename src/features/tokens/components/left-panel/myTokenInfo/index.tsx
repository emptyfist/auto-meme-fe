import { IconInfoCircle } from '@tabler/icons-react'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function MyTokenInfo() {
  const myTokenData = useTokenStore((s) => s.tokenData?.myTokenData)
  const getHoldAmount = useTokenStore((s) => s.getHoldAmount)
  const getBuyAmount = useTokenStore((s) => s.getBuyAmount)
  const getSellAmount = useTokenStore((s) => s.getSellAmount)
  const getPnlValue = useTokenStore((s) => s.getPnlValue)

  if (!myTokenData) return null

  const holdAmount = getHoldAmount()
  const buyAmount = getBuyAmount()
  const sellAmount = getSellAmount()
  const pnlValue = getPnlValue()

  return (
    <div className='flex flex-col gap-2 px-3 pr-1'>
      {/* Title */}
      <div className='flex items-center'>
        <span className='ml-2 text-lg font-bold text-[#999]'>
          My owned token
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='ml-2 size-4 cursor-pointer text-[#6e6e73]' />
          </TooltipTrigger>
          <TooltipContent>
            Information about the tokens you owned
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Info Card */}
      <div className='bg-muted rounded-xl px-3 py-3 shadow dark:bg-[#1a1a1a]'>
        <div className='flex divide-x text-center text-base font-bold text-[#1a1a1a] dark:text-white'>
          {/* Bought */}
          <div className='flex-1 px-2'>
            <div className='font-bold text-[#3C8D59]'>
              ${buyAmount.toLocaleString()}
            </div>
            <div className='text-xs text-[#999]'>Bought</div>
          </div>
          {/* Sold */}
          <div className='flex-1 px-2'>
            <div className='font-bold text-[#C74444]'>
              ${sellAmount.toLocaleString()}
            </div>
            <div className='text-xs text-[#999]'>Sold</div>
          </div>
          {/* Holding */}
          <div className='flex-1 px-2'>
            <div className='font-bold'>
              {formatCompactNumber(holdAmount, 2)}
            </div>
            <div className='text-xs text-[#999]'>Holding</div>
          </div>
          {/* PnL */}
          <div className='flex-1 px-2'>
            <div
              className={`font-bold ${
                pnlValue > 0
                  ? 'text-[#3C8D59]'
                  : pnlValue < 0
                    ? 'text-[#C74444]'
                    : 'text-[#1a1a1a] dark:text-white'
              }`}
            >
              {pnlValue > 0 ? '+' : ''}
              {pnlValue < 0 ? '-' : ''}$
              {formatCompactNumber(Math.abs(pnlValue), 6)}
            </div>
            <div className='text-xs text-[#999]'>PnL</div>
          </div>
        </div>
      </div>
    </div>
  )
}
