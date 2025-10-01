import { useState, useEffect } from 'react'
import {
  useDashboardStore,
  useTokensByStatus,
} from '@/lib/stores/dashboardStore'
import { DashboardTokenData, TokenStatus } from '@/lib/types/dashboard'
import { Card } from '@/components/ui/card'
import { Main } from '@/components/layout/main'
import { QuickBuyPanel } from '@/components/quickBuy/quick-buy-input'
import { WalletSelector } from '@/components/wallet-selector'
import { TokenCard } from '@/features/watchlist/components/token-card'

const HEADERS: {
  label: string
  key: SortKey
  align?: 'left' | 'center' | 'right'
  width?: string
  hideBelow?: string
}[] = [
  { label: 'Token', key: 'name', align: 'left', width: '200px' },
  { label: '24h %', key: 'change24h', width: '80px', hideBelow: 'sm' },
  { label: 'Volume', key: 'volume', width: '100px', hideBelow: 'md' },
  { label: 'Time', key: 'timeAgo', width: '80px', hideBelow: 'lg' },
  { label: 'Price', key: 'price', width: '100px', hideBelow: 'md' },
  { label: 'Market Cap', key: 'marketCap', width: '120px', hideBelow: 'lg' },
  { label: 'Holders', key: 'holders', width: '80px', hideBelow: 'xl' },
  { label: 'Txs', key: 'transactions', width: '80px', hideBelow: 'xl' },
  { label: 'Buy%', key: 'buyPressure', width: '80px', hideBelow: 'md' },
  { label: 'Run', key: 'isRunning', width: '60px', hideBelow: 'sm' },
  { label: 'Action', key: 'id', align: 'center', width: '180px' },
]

const TIME_WINDOWS = [
  { value: '5m', label: '5m', mockMultiply: 1 },
  { value: '15m', label: '15m', mockMultiply: 5 },
  { value: '30m', label: '30m', mockMultiply: 30 },
  { value: '1h', label: '1h', mockMultiply: 30 },
  { value: '6h', label: '6h', mockMultiply: 30 },
  { value: '12h', label: '12h', mockMultiply: 30 },
  { value: '24h', label: '24h', mockMultiply: 100 },
]

type SortKey = keyof DashboardTokenData
type SortOrder = 'asc' | 'desc'

export default function Watchlist() {
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const isLoading = useDashboardStore((state) => state.isLoading)
  const [selectedTimeWindow, setSelectedTimeWindow] = useState('5m')
  const setSelectedTimeWindowStore = useDashboardStore(
    (state) => state.setSelectedTimeWindow
  )
  const userId = localStorage.getItem('user_id')

  const subscribe = useDashboardStore((state) => state.subscribe)
  const unsubscribe = useDashboardStore((state) => state.unsubscribe)
  const tokens = useTokensByStatus(TokenStatus.TOKEN_STATUS_NEW_CREATED)

  const [myTokens, setMyTokens] = useState(tokens)
  useEffect(() => {
    setMyTokens(tokens)
  }, [tokens])

  useEffect(() => {
    subscribe('watchlist', userId || undefined)
    return () => {
      unsubscribe('watchlist')
    }
  }, [userId])

  if (isLoading) {
    return <Main className='flex-1 overflow-hidden'></Main>
  }
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortOrder('asc')
    }
  }

  const handleRemove = (id: string) => {
    setMyTokens(prev => prev.filter(t => t.id !== id))
    subscribe('watchlist', userId || undefined)
  }

  const handleTimeWindowChange = (timeWindow: string) => {
    setSelectedTimeWindow(timeWindow)
    // Update dashboard store with selected time window and userId
    setSelectedTimeWindowStore(timeWindow, userId || undefined)
  }

  const sortedData = myTokens.sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (typeof aVal === 'string') {
      return sortOrder === 'asc'
        ? aVal.localeCompare(bVal as string)
        : (bVal as string).localeCompare(aVal)
    }
    return sortOrder === 'asc' ? +aVal - +bVal : +bVal - +aVal
  })

  return (
    <Main className='flex-1 overflow-hidden px-10'>
      <div className='mb-4 flex flex-wrap justify-between gap-2'>
        {/* Button Group for Time Windows */}
        <div className='bg-muted text-muted-foreground inline-flex h-10 items-center justify-center gap-2 rounded-md p-1'>
          {TIME_WINDOWS.map((timeWindow) => (
            <button
              key={timeWindow.value}
              onClick={() => handleTimeWindowChange(timeWindow.value)}
              className={`ring-offset-background focus-visible:ring-ring inline-flex items-center justify-center rounded-sm px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${
                selectedTimeWindow === timeWindow.value
                  ? 'bg-background text-foreground shadow-sm'
                  : 'hover:bg-background/50'
              }`}
            >
              {timeWindow.label}
            </button>
          ))}
        </div>

        <div className='inline-flex h-10 items-center justify-center gap-2 rounded-md p-1' />

        <div className='my-4 flex items-end justify-between gap-4 sm:my-0 sm:items-center'>
          <WalletSelector />
          <QuickBuyPanel />
        </div>
      </div>

      <Card className='bg-background border'>
        <div className='h-[calc(100vh-270px)] overflow-hidden'>
          {/* Table Container with Horizontal Scroll */}
          <div className='h-full overflow-x-auto'>
            <table className='w-full min-w-[1200px] border-collapse'>
              {/* Sticky Header */}
              <thead className='border-border sticky top-0 z-50 border-b'>
                <tr>
                  {HEADERS.map((h, index) => (
                    <th
                      key={h.label}
                      className={`bg-background text-muted-foreground cursor-pointer px-4 pb-1 text-sm font-semibold text-${h.align || 'right'} ${
                        h.hideBelow ? `hidden ${h.hideBelow}:table-cell` : ''
                      } ${index === 0 ? 'sticky left-0 ' : ''} ${
                        index === HEADERS.length - 1
                          ? 'sticky right-0'
                          : ''
                      } `}
                      style={{ width: h.width }}
                      onClick={() => handleSort(h.key)}
                    >
                      {`${h.label}${sortKey === h.key ? (sortOrder === 'asc' ? ' ▲' : ' ▼') : ''}`}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {sortedData.map((token) => (
                  <TokenCard
                    key={token.id}
                    token={token}
                    onRemove={handleRemove}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </Main>
  )
}
