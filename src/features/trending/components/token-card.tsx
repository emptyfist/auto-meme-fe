import { useNavigate } from '@tanstack/react-router'
import { Play, Star } from 'lucide-react'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
// import { Button } from '@/components/ui/button'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { MemePrice } from '@/components/ui/meme-price'
import { QuickBuyButton } from '@/components/quickBuy/quick-buy-button'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'
import { useState } from 'react'
import axios from 'axios'

interface TrendingTokenCardProps {
  token: DashboardTokenData
  onStatusToggle: (id: string) => void
}

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function TokenCard({ token }: TrendingTokenCardProps) {
  const navigate = useNavigate()
  const [isStarred, setIsStarred] = useState(token.tokenStatus === 2)

  function handleTokenClick() {
    navigateToTokenDetail(navigate, token.network, token.tokenAddress)
  }

  const handleStarClick = async () => {
    const user_id = localStorage.getItem('user_id')
    if (!user_id) {
      toast.error('User ID not found.')
      return
    }
    const params = {
      user_id,
      token_address: token.tokenAddress,
      network: token.network,
    }
    try {
      if (!isStarred) {
        await axios.post(BASE_URL + '/tokens/watchlist', params)
        setIsStarred(true)
        toast.success('Added to watchlist')
      } else {
        await axios.delete(BASE_URL + '/tokens/watchlist', { data: params })
        setIsStarred(false)
        toast.success('Removed from watchlist')
      }
    } catch (err) {
      toast.error('Failed to update watchlist')
    }
  }

  const getPriceColor = (price: number) => {
    if (price > 1) return 'text-blue-600 dark:text-blue-400'
    if (price > 0.01) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-orange-600 dark:text-orange-400'
  }

  const getVolumeColor = (volume: number) => {
    if (volume > 1000000) return 'text-purple-600 dark:text-purple-400'
    if (volume > 100000) return 'text-indigo-600 dark:text-indigo-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getMarketCapColor = (marketCap: number) => {
    if (marketCap > 1000000000) return 'text-emerald-600 dark:text-emerald-400'
    if (marketCap > 100000000) return 'text-teal-600 dark:text-teal-400'
    if (marketCap > 10000000) return 'text-cyan-600 dark:text-cyan-400'
    return 'text-gray-600 dark:text-gray-400'
  }

  const getBuyPressureColor = (buyPressure: number) => {
    if (buyPressure >= 70) return 'text-green-600 dark:text-green-400'
    if (buyPressure >= 50) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const [copiedId, setCopiedId] = useState<string | null>(null)

  return (
    <tr
      className='border-border group cursor-pointer border-b transition-colors hover:bg-gray-100/70 dark:hover:bg-gray-900/70'
      onClick={handleTokenClick}
    >
      {/* Token Column - Frozen Left */}
      <td className='sticky left-0 px-4 py-2'>
        <div className='flex items-center gap-3'>
          <button
            onClick={e => {
              e.stopPropagation()
              handleStarClick()
            }}
            className={`rounded-sm focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 focus-visible:outline-none ${isStarred ? 'text-yellow-500' : 'text-muted-foreground'} hover:text-yellow-500`}
            title={isStarred ? 'Remove from watchlist' : 'Add to watchlist'}
          >
            <Star
              className='size-4 transition-colors'
              fill={isStarred ? 'currentColor' : 'none'}
              stroke={isStarred ? 'currentColor' : 'currentColor'}
            />
          </button>
          <IPFSImage
            className='size-12 flex-shrink-0'
            src={token.image}
            alt={token.symbol}
          />
          <div className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-sm font-medium'>{token.name}</span>
            <div className='flex gap-8'>
              <span className='text-muted-foreground truncate text-xs'>
                {token.symbol}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {getShortenAddress(token.tokenAddress)}
                <button
                  onClick={async (e) => {
                    e.stopPropagation();
                    await navigator.clipboard.writeText(token.tokenAddress);
                    setCopiedId(token.tokenAddress);
                    toast.success('Copied to clipboard!');
                    setTimeout(() => setCopiedId(null), 1000);
                  }}
                  className='ml-2'
                  title='Copy address'
                >
                  {copiedId === token.tokenAddress ? (
                    <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                  ) : (
                    <IconCopy className='text-muted-foreground size-3' />
                  )}
                </button>
              </span>
            </div>
            
          </div>
        </div>
      </td>

      {/* 24h % Column */}
      <td className='hidden px-4 py-2 text-right text-sm sm:table-cell'>
        <span
          className={`inline-flex items-center rounded px-2 py-2 text-xs font-medium ${
            token.change24h > 0
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
          }`}
        >
          {`${token.change24h > 0 ? '+' : ''}${formatCompactNumber(token.change24h, 2)}%`}
        </span>
      </td>

      {/* Volume Column */}
      <td className='hidden px-4 py-2 text-right text-sm md:table-cell'>
        <span className={getVolumeColor(token.volume)}>
          {formatCompactNumber(token.volume, 2)}
        </span>
      </td>

      {/* Time Column */}
      <td className='hidden px-4 py-2 text-right text-sm text-gray-600 lg:table-cell dark:text-gray-400'>
        {token.timeAgo}
      </td>

      {/* Price Column */}
      <td className='hidden px-4 py-2 text-right text-sm md:table-cell'>
        <span className={getPriceColor(token.price)}>
          $
          <MemePrice
            value={token.price ?? 0}
            symbol=''
            zeroCut={2}
            fontSize={'18'}
          />
        </span>
      </td>

      {/* Market Cap Column */}
      <td className='hidden px-4 py-2 text-right text-sm lg:table-cell'>
        <span className={getMarketCapColor(token.marketCap)}>
          ${formatCompactNumber(token.marketCap, 2)}
        </span>
      </td>

      {/* Holders Column */}
      <td className='hidden px-4 py-2 text-right text-sm xl:table-cell'>
        <span className='text-blue-600 dark:text-blue-400'>
          {formatCompactNumber(token.holders, 2)}
        </span>
      </td>

      {/* Transactions Column */}
      <td className='hidden px-4 py-2 text-right text-sm xl:table-cell'>
        <span className='text-indigo-600 dark:text-indigo-400'>
          {formatCompactNumber(token.transactions, 2)}
        </span>
      </td>

      {/* Buy% Column */}
      <td className='hidden px-4 py-2 text-right text-sm md:table-cell'>
        <span className={getBuyPressureColor(token.buyPressure ?? 0)}>
          {token.buyPressure ?? 0}
        </span>
      </td>

      {/* Run Column */}
      <td className='hidden px-4 py-2 text-right text-sm sm:table-cell'>
        <div className='flex items-center justify-end gap-1'>
          <span className={getBuyPressureColor(token.buyPressure ?? 0)}>
            {token.buyPressure ?? 0}
          </span>
          {token.isRunning && <Play className='size-3 text-red-500' />}
        </div>
      </td>

      {/* Action Column - Frozen Right */}
      <td className='bg-background sticky right-0 px-4 py-2'>
        <div className='flex items-center justify-center gap-2'>
          <QuickBuyButton />
          {/* <Button
            variant='secondary'
            className='p-3 hover:bg-gray-300 dark:hover:bg-gray-700'
            onClick={(e) => e.stopPropagation()}
            title='Buy Token'
          >
            <span className='text-md flex items-center text-green-700 dark:text-green-200'>
              <svg
                className='fill-primary mr-2 size-5'
                width='30'
                height='30'
                viewBox='0 0 16 16'
                xmlns='http://www.w3.org/2000/svg'
              >
                <path d='M4.26432 8.60694L9.34672 2.49254L8.44919 7.06179H11.4892C11.6597 7.06179 11.7563 7.25729 11.6526 7.39273L6.65413 13.5077L7.47006 8.93845H4.42736C4.25648 8.93845 4.16 8.74228 4.26432 8.60694Z'></path>
                <path d='M7.40948 1.82059C8.96787 1.75357 8.36867 3.50908 8.00012 4.11257 7.76047 4.50499 8.93462 3.63123 9.23444 2.99511L9.59314 1.2807 7.76978 1.5188 7.40948 1.82059ZM8.56541 14.1872C7.00702 14.2543 7.63157 12.4646 8.00012 11.8611 8.23978 11.4686 7.04027 12.3766 6.74046 13.0127L6.38175 14.7271 8.20511 14.489 8.56541 14.1872Z'></path>
                <path d='M.280762 8.00012C.280762 3.73684 3.73684.280762 8.00012.280762 8.4376.280762 8.86657.317153 9.28419.387074 9.56122.433459 9.73217.707106 9.67218.981519L9.45601 1.97035C8.98907 1.85801 8.50154 1.7985 8.00012 1.7985 4.57506 1.7985 1.7985 4.57506 1.7985 8.00012 1.7985 10.2746 3.02293 12.2631 4.84859 13.3424 5.07741 13.4777 5.18843 13.7555 5.09339 14.0038L4.91467 14.4706C4.80767 14.75 4.48469 14.8809 4.2238 14.7343 1.87059 13.4119.280762 10.8916.280762 8.00012ZM6.52076 14.0242 6.3159 15.023C6.26001 15.2955 6.43061 15.565 6.70491 15.6113 7.12604 15.6824 7.55875 15.7195 8.00012 15.7195 12.2634 15.7195 15.7195 12.2634 15.7195 8.00012 15.7195 5.11272 14.1342 2.59559 11.7865 1.27162 11.5314 1.12773 11.2144 1.24924 11.1001 1.51898L10.9072 1.97458C10.8006 2.22645 10.911 2.51584 11.1465 2.65481 12.975 3.73343 14.2017 5.72352 14.2017 8.00012 14.2017 11.4252 11.4252 14.2017 8.00012 14.2017 7.49029 14.2017 6.99483 14.1402 6.52076 14.0242Z'></path>
              </svg>
              Buy
            </span>
          </Button> */}
        </div>
      </td>
    </tr>
  )
}
