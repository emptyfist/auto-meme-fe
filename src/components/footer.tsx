'use client'

import { useEffect, useState } from 'react'
import { Clock, BookOpen, Info, Bot } from 'lucide-react'
import { CryptoPrices } from '@/lib/types/footer'
import { ChainType } from '@/lib/types/network'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingTicker } from '@/components/trending-ticker'

const getCryptoPrices = async (): Promise<{
  SOL: { price: number; change24h: number }
  ETH: { price: number; change24h: number }
  BSC: { price: number; change24h: number }
}> => {
  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=ethereum,binancecoin,solana`
  )

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`)
  }

  const data: {
    id: string
    current_price: number
    price_change_percentage_24h: number
  }[] = await response.json()
  const findCoin = (id: string) => data.find((coin) => coin.id === id)

  const eth = findCoin('ethereum')
  const bnb = findCoin('binancecoin')
  const sol = findCoin('solana')

  if (!eth || !bnb || !sol) {
    throw new Error('Some coin data missing from CoinGecko response')
  }

  return {
    ETH: {
      price: eth.current_price,
      change24h: eth.price_change_percentage_24h,
    },
    BSC: {
      price: bnb.current_price,
      change24h: bnb.price_change_percentage_24h,
    },
    SOL: {
      price: sol.current_price,
      change24h: sol.price_change_percentage_24h,
    },
  }
}

const useCryptoPrices = () => {
  const [prices, setPrices] = useState<CryptoPrices | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const newPrices = await getCryptoPrices()
        setPrices(newPrices)
      } catch (error) {
        console.error('price quote failed:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPrices()

    // refresh every minutes
    const interval = setInterval(fetchPrices, 10000)
    return () => clearInterval(interval)
  }, [])

  return { prices, loading }
}

export function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const { prices, loading } = useCryptoPrices()

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Direct Deep Link to Bot
  const connectViaBotLink = () => {
    const botUrl = `https://t.me/TheThingT_bot`
    window.open(botUrl, '_blank')
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const formatPrice = (price: number) => {
    return price.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    })
  }

  const SOCIAL_LINKS = [
    {
      name: 'X (Twitter)',
      icon: (
        <svg className='size-4' fill='currentColor' viewBox='0 0 24 24'>
          <path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' />
        </svg>
      ),
      href: 'https://twitter.com',
    },
    {
      name: 'Telegram',
      icon: (
        <svg className='size-4' fill='currentColor' viewBox='0 0 24 24'>
          <path d='M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z' />
        </svg>
      ),
      href: 'https://telegram.org',
    },
    {
      name: 'Facebook',
      icon: (
        <svg className='size-4' fill='currentColor' viewBox='0 0 24 24'>
          <path d='M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z' />
        </svg>
      ),
      href: 'https://facebook.com',
    },
    {
      name: 'Instagram',
      icon: (
        <svg className='size-4' fill='currentColor' viewBox='0 0 24 24'>
          <path d='M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987 6.62 0 11.987-5.367 11.987-11.987C24.014 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323C5.902 8.198 7.053 7.708 8.35 7.708s2.448.49 3.323 1.297c.897.875 1.387 2.026 1.387 3.323s-.49 2.448-1.297 3.323c-.875.897-2.026 1.387-3.323 1.387zm7.718 0c-1.297 0-2.448-.49-3.323-1.297-.897-.875-1.387-2.026-1.387-3.323s.49-2.448 1.297-3.323c.875-.897 2.026-1.387 3.323-1.387s2.448.49 3.323 1.297c.897.875 1.387 2.026 1.387 3.323s-.49 2.448-1.297 3.323c-.875.897-2.026 1.387-3.323 1.387z' />
        </svg>
      ),
      href: 'https://instagram.com',
    },
  ]

  return (
    <footer className='z-40'>
      <div className='flex h-12 items-center justify-between px-4 py-2'>
        {/* Left side - Token Prices */}
        <div className='flex gap-5'>
          <TrendingTicker />
          <div className='flex items-center gap-4'>
            {loading
              ? [1, 2, 3].map((key) => (
                  <div key={key} className='flex items-center gap-2'>
                    <Skeleton className='h-6 w-6 rounded-full' />
                    <div className='flex items-center gap-1'>
                      <Skeleton className='h-4 w-16 rounded-md' />
                      <Skeleton className='h-3 w-10 rounded-md' />
                    </div>
                  </div>
                ))
              : Object.entries(prices ?? {}).map(([symbol, priceData]) => (
                  <div key={symbol} className='flex items-center gap-2'>
                    <Avatar className='size-6'>
                      <AvatarImage src={getChainIcon(symbol as ChainType)} />
                    </Avatar>
                    <div className='flex items-center gap-1'>
                      <span className='text-sm font-medium'>
                        {formatPrice(priceData.price)}
                      </span>
                      <span
                        className={`text-xs ${
                          priceData.change24h >= 0
                            ? 'text-green-400'
                            : 'text-red-400'
                        }`}
                      >
                        {`${priceData.change24h >= 0 ? '+' : ''}${priceData.change24h.toFixed(
                          2
                        )}%`}
                      </span>
                    </div>
                  </div>
                ))}
          </div>
        </div>

        {/* Right side - Time, Navigation & Social Links */}
        <div className='flex items-center gap-3'>
          {/* Local Time */}
          <div className='flex items-center gap-1 text-sm'>
            <Clock className='size-4' />
            <span>{formatTime(currentTime)}</span>
          </div>

          <Separator orientation='vertical' className='h-6 bg-gray-700' />

          {/* Navigation Links */}
          <Button
            variant='ghost'
            size='sm'
            className='h-8 px-2 hover:bg-gray-500 hover:text-white'
          >
            <BookOpen className='mr-1 size-4' />
            <span className='text-xs'>Tutorial</span>
          </Button>

          <Button
            variant='ghost'
            size='sm'
            className='h-8 px-2 hover:bg-gray-500 hover:text-white'
          >
            <Info className='mr-1 size-4' />
            <span className='text-xs'>About</span>
          </Button>

          <Button
            variant='ghost'
            size='sm'
            className='h-8 px-2 hover:bg-gray-500 hover:text-white'
            onClick={connectViaBotLink}
          >
            <Bot className='mr-1 size-4' />
            <span className='text-xs'>Bot</span>
          </Button>

          <Separator orientation='vertical' className='h-6 bg-gray-700' />

          {/* Social Links */}
          <div className='flex items-center gap-1'>
            {SOCIAL_LINKS.map((social) => (
              <Button
                key={social.name}
                variant='ghost'
                size='sm'
                className='h-8 w-8 p-0 text-gray-500 hover:bg-gray-800 hover:text-white'
                asChild
              >
                <a
                  href={social.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  title={social.name}
                >
                  {social.icon}
                </a>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
