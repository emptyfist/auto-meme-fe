import { memo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Play, Activity, Users } from 'lucide-react'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { MemePrice } from '@/components/ui/meme-price'
import { QuickBuyButton } from '@/components/quickBuy/quick-buy-button'

/*
 Token Info Panel for list view
*/
export const TokenItemList = memo(
  ({
    tokenData,
    // showBuyButton = true,
  }: {
    tokenData: DashboardTokenData
    // showBuyButton?: boolean
  }) => {
    const navigate = useNavigate()
    function handleTokenClick() {
      navigateToTokenDetail(navigate, tokenData.network, tokenData.tokenAddress)
    }

    return (
      <Card
        className='bg-card cursor-pointer border py-1 hover:bg-gray-100/50 dark:hover:bg-gray-900/50'
        onClick={handleTokenClick}
      >
        <div className='grid grid-cols-20 items-center gap-1 p-2 sm:p-3'>
          {/* Token Info */}
          <div className='col-span-3 flex min-w-0 items-center gap-2'>
            <IPFSImage
              className='size-14 flex-shrink-0'
              src={tokenData.image}
              alt={tokenData.symbol}
            />
            <div className='truncate'>
              <p className='truncate text-sm font-medium'>{tokenData.name}</p>
              <p className='truncate text-xs text-gray-500'>
                {tokenData.symbol}
              </p>
            </div>
          </div>

          {/* Change - Compact Badge */}
          {/* <div className='col-span-1 flex justify-center'>
            <span
              className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium ${
                tokenData.change24h > 0
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                  : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
              }`}
            >
              {`${tokenData.change24h > 0 ? '+' : ''}${tokenData.change24h}%`}
            </span>
          </div> */}

          {/* Price */}
          <div className='col-span-2 truncate text-center text-sm text-blue-600 dark:text-blue-400'>
            <MemePrice
              value={tokenData.price}
              symbol=''
              zeroCut={2}
              fontSize={'18'}
            />
          </div>

          {/* Market Cap (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            ${formatCompactNumber(tokenData.marketCap, 2)}
          </div>

          {/* Holders (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            <div className='flex items-center justify-center gap-1'>
              <span>{tokenData.timeAgo}</span>
            </div>
          </div>

          {/* 1_Vol (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            ${formatCompactNumber(tokenData.volume_1h, 2)}
          </div>

          {/* 6_Vol (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            ${formatCompactNumber(tokenData.volume_6h, 2)}
          </div>

          {/* 24_Vol (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            ${formatCompactNumber(tokenData.volume, 2)}
          </div>

          {/* Holders (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            <div className='flex items-center justify-center gap-1'>
              <Users className='size-3 flex-shrink-0' />
              <span>{tokenData.holders}</span>
            </div>
          </div>

          {/* Transactions (Desktop) */}
          <div className='col-span-2 hidden truncate text-center text-xs sm:block'>
            <div className='flex items-center justify-center gap-1'>
              <Activity className='size-3 flex-shrink-0' />
              <span>{tokenData.transactions}</span>
            </div>
          </div>

          {/* Buy Button - Right Aligned */}
          <div className='col-span-1 flex justify-end'>
          <QuickBuyButton />
          </div>
        </div>

        {/* Mobile Only Info */}
        <div className='mt-1 grid grid-cols-2 gap-2 px-3 pb-2 text-xs sm:hidden'>
          <div className='flex items-center gap-2'>
            <Badge variant='outline' className='h-5 px-1.5'>
              <Users className='mr-1 size-3' /> {tokenData.holders}
            </Badge>
            <Badge variant='outline' className='h-5 px-1.5'>
              <Activity className='mr-1 size-3' /> {tokenData.transactions}
            </Badge>
          </div>
          <div className='flex items-center justify-end gap-2'>
            {tokenData.isRunning && (
              <Badge variant='destructive' className='h-5 gap-1 px-1.5'>
                <Play className='size-3' /> Live
              </Badge>
            )}
            <Badge variant='outline' className='h-5 px-1.5'>
              MCap: ${formatCompactNumber(tokenData.marketCap, 2)}
            </Badge>
          </div>
        </div>
      </Card>
    )
  }
)
