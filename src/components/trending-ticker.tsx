'use client'

import { useEffect, useState } from 'react'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

// Mock trending memecoins data
const TRENDING_MEMECOINS = [
  {
    id: 1,
    name: 'PEPE',
    symbol: 'PEPE',
    chain: 'ETH',
    chainIcon:
      'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    icon: 'https://assets.coingecko.com/coins/images/29850/large/pepe-token.jpeg',
    price: 0.00000142,
    change24h: 125.3,
    volume24h: 892340000,
    marketCap: 1234567890,
  },
  {
    id: 2,
    name: 'BONK',
    symbol: 'BONK',
    chain: 'SOL',
    chainIcon:
      'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    icon: 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
    price: 0.00002134,
    change24h: 87.2,
    volume24h: 456789000,
    marketCap: 987654321,
  },
  {
    id: 3,
    name: 'WIF',
    symbol: 'WIF',
    chain: 'SOL',
    chainIcon:
      'https://assets.coingecko.com/coins/images/4128/large/solana.png',
    icon: 'https://assets.coingecko.com/coins/images/33227/large/wif.jpg',
    price: 2.45,
    change24h: 45.8,
    volume24h: 234567890,
    marketCap: 2345678901,
  },
  {
    id: 4,
    name: 'SHIB',
    symbol: 'SHIB',
    chain: 'ETH',
    chainIcon:
      'https://assets.coingecko.com/coins/images/279/large/ethereum.png',
    icon: 'https://assets.coingecko.com/coins/images/11939/large/shiba.png',
    price: 0.00002567,
    change24h: 32.1,
    volume24h: 567890123,
    marketCap: 3456789012,
  },
]

export function TrendingTicker() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % TRENDING_MEMECOINS.length)
        setIsAnimating(false)
      }, 300)
    }, 4000) // Change every 4 seconds

    return () => clearInterval(interval)
  }, [])

  const currentToken = TRENDING_MEMECOINS[currentIndex]

  const formatPrice = (price: number) => {
    if (price < 0.00001) {
      return `$${price.toFixed(8)}`
    } else if (price < 0.01) {
      return `$${price.toFixed(6)}`
    } else if (price < 1) {
      return `$${price.toFixed(4)}`
    } else {
      return `$${price.toFixed(2)}`
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`
    return `$${num.toFixed(2)}`
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className='relative h-12 w-50 overflow-hidden bg-gradient-to-r'>
            <div
              className={`flex h-full items-center justify-between transition-all duration-300 ${
                isAnimating
                  ? 'translate-y-[-100%] opacity-0'
                  : 'translate-y-0 opacity-100'
              }`}
            >
              <div className='flex items-center gap-3'>
                <div className='relative'>
                  <Avatar className='size-8'>
                    <AvatarImage src={currentToken.icon} />
                    <AvatarFallback>
                      {currentToken.symbol.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <Avatar className='absolute -right-1 -bottom-1 size-4 border-2 border-gray-100 dark:border-gray-900'>
                    <AvatarImage src={currentToken.chainIcon} />
                    <AvatarFallback>{currentToken.chain[0]}</AvatarFallback>
                  </Avatar>
                </div>

                <div className='flex flex-col'>
                  <div className='flex items-center gap-2'>
                    <span className='text-sm font-bold'>
                      {currentToken.symbol}
                    </span>
                    <span className='text-xs text-gray-500 dark:text-gray-400'>
                      {currentToken.name}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <span className='text-xs font-medium'>
                      {formatPrice(currentToken.price)}
                    </span>
                    <span className='text-xs font-semibold text-green-500'>
                      +{currentToken.change24h}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent side='top' className='max-w-xs'>
          <div className='space-y-2 p-2'>
            <div className='flex items-center gap-2'>
              <Avatar className='size-10'>
                <AvatarImage src={currentToken.icon} />
                <AvatarFallback>
                  {currentToken.symbol.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className='font-semibold'>{currentToken.name}</p>
                <p className='text-muted-foreground text-sm'>
                  {currentToken.symbol}
                </p>
              </div>
            </div>
            <Separator />
            <div className='space-y-1 text-sm'>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Price:</span>
                <span className='font-medium'>
                  {formatPrice(currentToken.price)}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>24h Change:</span>
                <span className='font-medium text-green-500'>
                  +{currentToken.change24h}%
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>24h Volume:</span>
                <span className='font-medium'>
                  {formatNumber(currentToken.volume24h)}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Market Cap:</span>
                <span className='font-medium'>
                  {formatNumber(currentToken.marketCap)}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-muted-foreground'>Chain:</span>
                <span className='font-medium'>{currentToken.chain}</span>
              </div>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
