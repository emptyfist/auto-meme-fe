import React, { memo, useState, useEffect, useContext } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { IconTransactionBitcoin } from '@tabler/icons-react'
import { Play } from 'lucide-react'
import IconHolders from '@/assets/icon_holders.svg'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
import { parseTimeAgo } from '@/lib/utils/timeUtils'
import { CopyableLabel } from '@/components/ui/CopyableLabel'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { MemePrice } from '@/components/ui/meme-price'
import { MyCard } from '@/components/ui/my-card'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { QuickBuyButton } from '@/components/quickBuy/quick-buy-button'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'
import axios from 'axios'
import { Star } from 'lucide-react'

const TimerContext = React.createContext<number>(0)
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const TimerProvider = ({ children }: { children: React.ReactNode }) => {
  const [globalTime, setGlobalTime] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setGlobalTime((prev) => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <TimerContext.Provider value={globalTime}>{children}</TimerContext.Provider>
  )
}

/*
 Token Info Panel for grid view
*/
export const TokenItemGrid = memo(
  ({
    tokenData,
    showBuyButton = true,
  }: {
    tokenData: DashboardTokenData
    showBuyButton?: boolean
  }) => {
    const navigate = useNavigate()
    const globalTime = useContext(TimerContext)
    const [mountGlobalTime] = useState(globalTime)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const initialSeconds = parseTimeAgo(tokenData.timeAgo)
    const elapsed = globalTime - mountGlobalTime
    const currentSeconds = initialSeconds + (elapsed > 0 ? elapsed : 0)
    const formatTimeAgo = (seconds: number): string => {
      if (seconds < 60) return `${seconds}s`
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
      return `${Math.floor(seconds / 86400)}d`
    }
    const displayTimeAgo = formatTimeAgo(currentSeconds)
    const maxTime = 60
    const width = isNaN(currentSeconds) ? 0 : (currentSeconds / maxTime) * 100

    const [isStarred, setIsStarred] = useState(tokenData.tokenStatus === 2)

    function handleTokenClick() {
      navigateToTokenDetail(navigate, tokenData.network, tokenData.tokenAddress)
    }

    const handleStarClick = async () => {
      const user_id = localStorage.getItem('user_id')
      if (!user_id) {
        toast.error('User ID not found.')
        return
      }
      const params = {
        user_id,
        token_address: tokenData.tokenAddress,
        network: tokenData.network,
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

    return (
      <MyCard
        className='text-card-foreground cursor-pointer p-4 transition-colors hover:bg-gray-100/70 dark:hover:bg-gray-900/50'
        onClick={handleTokenClick}
      >
        <div className='flex h-21 items-stretch gap-3'>
          {/* Avatar with full height and square shape */}
          <div className='relative'>
            <IPFSImage
              className='shadow-card size-20 rounded-full bg-amber-600'
              src={tokenData.image}
              alt={tokenData.symbol}
            />
            <Avatar className='absolute right-0 bottom-1 size-4.5'>
              <AvatarImage
                src={getChainIcon(tokenData.network)}
                alt={tokenData.symbol}
                className='bg-gray-200 dark:bg-gray-700'
              />
              <AvatarFallback className='bg-orange-500 text-xs text-white'>
                {(tokenData.network ?? 'solana').slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
          {/* Main content area */}
          <div className='flex flex-1 flex-col justify-between gap-y-0.5'>
            <div className='flex items-center gap-2 truncate text-sm'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='w-30 truncate text-lg font-medium'>
                    {tokenData.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Token Name</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='w-40 truncate text-sm text-gray-400'>
                    {tokenData.network} Network
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Token Network</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className='flex items-center gap-2'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='w-10 truncate text-sm text-gray-400'>
                    {tokenData.symbol}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Token Symbol</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='cursor-pointer text-sm text-gray-500'>
                    {getShortenAddress(tokenData.tokenAddress)}
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        await navigator.clipboard.writeText(tokenData.tokenAddress);
                        setCopiedId(tokenData.tokenAddress);
                        toast.success('Copied to clipboard!');
                        setTimeout(() => setCopiedId(null), 1000);
                      }}
                      className='ml-2'
                      title='Copy address'
                    >
                      {copiedId === tokenData.tokenAddress ? (
                        <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                      ) : (
                        <IconCopy className='text-muted-foreground size-3' />
                      )}
                    </button>
                  </span>
                </TooltipTrigger>

                <TooltipContent
                  side='top'
                  className='flex max-w-[220px] items-center gap-2 break-all'
                >
                  <CopyableLabel
                    className='font-mono text-xs'
                    label={tokenData.tokenAddress ?? ''}
                  />
                </TooltipContent>
              </Tooltip>
            </div>

            <div className='flex items-center gap-2 text-xs text-gray-400'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='text-sm text-[#77F1BC] dark:text-[#3C8D59]'>
                    {displayTimeAgo}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Last Updated</p>
                </TooltipContent>
              </Tooltip>

              <div className='bg-muted flex h-1.5 w-1/5 overflow-hidden rounded'>
                <div
                  className='bg-[#3C8D59]'
                  style={{
                    width: `${width}%`,
                    transition: 'width 0.3s',
                  }}
                />
                <div
                  className='bg-[#C74444]'
                  style={{
                    width: `${((maxTime - currentSeconds) / maxTime) * 100}%`,
                    transition: 'width 0.3s',
                  }}
                />
              </div>

              {tokenData.isRunning && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Play className='size-3 text-red-400' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Live Token</p>
                  </TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='flex text-sm text-gray-400 dark:text-gray-500'>
                    TX{' '}
                    <span className='text-gray-800 dark:text-[white]'>
                      {' '}
                      {tokenData.transactions}{' '}
                    </span>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Holders</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='flex text-sm text-gray-400 dark:text-gray-500'>
                    MC{' '}
                    <span className='text-gray-800 dark:text-[white]'>
                      {' '}
                      ${formatCompactNumber(tokenData.marketCap, 2)}
                    </span>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Market Cap</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='flex text-sm text-gray-400 dark:text-gray-500'>
                    V{' '}
                    <span className='text-[#47A7D0]'>
                      {' '}
                      ${formatCompactNumber(tokenData?.volume, 2)}
                    </span>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>24h Volume</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className='flex items-center gap-2 text-xs text-gray-400'>
              {tokenData.isRunning && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Play className='size-3 text-red-400' />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Live Token</p>
                  </TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='bg-muted flex items-center rounded-full px-2 text-sm text-green-700 dark:text-[#289635]'>
                    <Avatar className='size-3 rounded-none'>
                      <AvatarImage src={IconHolders} alt='Holders' />
                      <AvatarFallback></AvatarFallback>
                    </Avatar>
                    &nbsp;
                    {tokenData.holders}{' '}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Holders</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='bg-muted flex items-center rounded-full px-2 text-sm text-green-700 dark:text-[#289635]'>
                    <IconTransactionBitcoin size={16} /> &nbsp;
                    {tokenData.transactions}{' '}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Transactions</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          {/* Side info area in single line */}
          <div className='flex min-w-fit flex-col items-end justify-between text-right text-xs text-gray-400'>
            <div className='flex gap-4'>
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
              {showBuyButton && <QuickBuyButton />}
            </div>
            
            <div className='flex items-center gap-3'>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='flex text-base text-green-700 dark:text-[#289635]'>
                    <MemePrice
                      value={tokenData.price}
                      symbol=''
                      zeroCut={2}
                      fontSize={'18'}
                    />
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Current Price</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className='flex items-center text-sm text-green-700 dark:text-[#289635]'>
                    {formatCompactNumber(tokenData.change24h, 2)}% &nbsp;
                    <span className='text-gray-800 dark:text-[white]'>
                      (24h)
                    </span>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <p>24h Change</p>
                </TooltipContent>
              </Tooltip>
              {/* {tokenData.buyPressure && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className='text-green-400'>
                      {tokenData.buyPressure}%
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Buy Pressure</p>
                  </TooltipContent>
                </Tooltip>
              )} */}
            </div>
          </div>
        </div>
      </MyCard>
    )
  },
  (prevProps, nextProps) => {
    return (
      prevProps.tokenData.id === nextProps.tokenData.id &&
      prevProps.tokenData.timeAgo === nextProps.tokenData.timeAgo &&
      prevProps.tokenData.price === nextProps.tokenData.price &&
      prevProps.tokenData.change24h === nextProps.tokenData.change24h &&
      prevProps.tokenData.volume === nextProps.tokenData.volume &&
      prevProps.tokenData.marketCap === nextProps.tokenData.marketCap &&
      prevProps.tokenData.holders === nextProps.tokenData.holders &&
      prevProps.tokenData.transactions === nextProps.tokenData.transactions &&
      prevProps.showBuyButton === nextProps.showBuyButton
    )
  }
)
