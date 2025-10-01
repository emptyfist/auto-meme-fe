import { useNavigate } from '@tanstack/react-router'
import { Play, Trash2 } from 'lucide-react'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
import { Button } from '@/components/ui/button'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { MemePrice } from '@/components/ui/meme-price'
import { QuickBuyButton } from '@/components/quickBuy/quick-buy-button'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'
import { useState } from 'react'
import axios from 'axios'

interface TokenCardProps {
  token: DashboardTokenData
  onRemove: (id: string) => void
}

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function TokenCard({ token, onRemove }: TokenCardProps) {
  const navigate = useNavigate()

  function handleTokenClick() {
    navigateToTokenDetail(navigate, token.network, token.tokenAddress)
  }

  const handleRemoveClick = async () => {
    const user_id = localStorage.getItem('user_id')
    if (!user_id) {
      toast.error('User ID not found.')
      return
    }
    try {
      await axios.delete(BASE_URL + '/tokens/watchlist', {
        data: {
          user_id,
          token_address: token.tokenAddress,
          network: token.network,
        }
      })
      toast.success('Removed from watchlist')
      onRemove(token.id)
    } catch (err) {
      toast.error('Failed to remove from watchlist')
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
      <td className='sticky left-0 px-4 py-1'>
        <div className='flex items-center gap-3'>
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
      <td className='px-4 py-3 text-right text-sm'>
        <span
          className={`inline-flex items-center rounded px-2 py-1 text-xs font-medium ${
            token.change24h > 0
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
          }`}
        >
          {`${token.change24h > 0 ? '+' : ''}${formatCompactNumber(token.change24h, 2)}%`}
        </span>
      </td>

      {/* Volume Column */}
      <td className='px-4 py-3 text-right text-sm'>
        <span className={getVolumeColor(token.volume)}>
          {formatCompactNumber(token.volume, 2)}
        </span>
      </td>

      {/* Time Column */}
      <td className='px-4 py-3 text-right text-sm text-gray-600 dark:text-gray-400'>
        {token.timeAgo}
      </td>

      {/* Price Column */}
      <td className='px-4 py-3 text-right text-sm'>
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
      <td className='px-4 py-3 text-right text-sm'>
        <span className={getMarketCapColor(token.marketCap)}>
          ${formatCompactNumber(token.marketCap, 2)}
        </span>
      </td>

      {/* Holders Column */}
      <td className='px-4 py-3 text-right text-sm'>
        <span className='text-blue-600 dark:text-blue-400'>
          {formatCompactNumber(token.holders, 2)}
        </span>
      </td>

      {/* Transactions Column */}
      <td className='px-4 py-3 text-right text-sm'>
        <span className='text-indigo-600 dark:text-indigo-400'>
          {formatCompactNumber(token.transactions, 2)}
        </span>
      </td>

      {/* Buy% Column */}
      <td className='px-4 py-3 text-right text-sm'>
        <span className={getBuyPressureColor(token.buyPressure ?? 0)}>
          {token.buyPressure ?? 0}
        </span>
      </td>

      {/* Run Column */}
      <td className='px-4 py-3 text-right text-sm'>
        <div className='flex items-center justify-end gap-1'>
          <span className={getBuyPressureColor(token.buyPressure ?? 0)}>
            {token.buyPressure ?? 0}
          </span>
          {token.isRunning && <Play className='size-3 text-red-500' />}
        </div>
      </td>

      {/* Action Column - Frozen Right */}
      <td className='bg-background sticky right-0 px-4 py-3'>
        <div className='flex items-center justify-center gap-2'>
          <QuickBuyButton />
          <Button
            size='sm'
            variant='default'
            className='h-10 p-0 bg-transparent text-red-500 hover:bg-red-50 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-900/20 dark:hover:text-red-300'
            onClick={e => {
              e.stopPropagation()
              handleRemoveClick()
            }}
            title='Remove Token'
          >
            <Trash2 className='size-4' />
          </Button>
        </div>
      </td>
    </tr>
  )
}
