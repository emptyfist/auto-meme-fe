import { useMemo, useState } from 'react'
import { IconSearch } from '@tabler/icons-react'
import { FixedSizeList as List } from 'react-window'
import {
  useDashboardStore,
  useTokensByStatus,
} from '@/lib/stores/dashboardStore'
import { TokenStatus } from '@/lib/types/dashboard'
import { cn } from '@/lib/utils'
import { convertToMinutes } from '@/lib/utils/timeUtils'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { FilterPopover } from '@/features/newtrending/components/filter-popover'
import {
  TokenItemGrid,
  TimerProvider,
} from '@/features/newtrending/components/tokenItemGrid'
import { TokenItemList } from '@/features/newtrending/components/tokenItemList'
import { TokenItemSkeleton } from './skeletonItem'
import { TokenSortHeader } from './tokenSortHeader'
import { SortKey, SortDirection } from './type'

type FilterValues = {
  ageMin?: number
  ageMax?: number
  mktCapMin?: number
  mktCapMax?: number
  vol24hMin?: number
  vol24hMax?: number
  vol6hMin?: number
  vol6hMax?: number
  vol1hMin?: number
  vol1hMax?: number
  txCntMin?: number
  txCntMax?: number
}

type TabContentProps = {
  title: string
  icon: React.ReactNode
  tokenStatus: TokenStatus
  viewMode?: 'grid' | 'list'
  className?: string
}

export function TabContent({
  title,
  icon,
  tokenStatus,
  viewMode = 'list',
  className,
}: TabContentProps) {
  const tokens = useTokensByStatus(tokenStatus)
  const isLoading = useDashboardStore((state) => state.isLoading)
  const tokenDatas = useMemo(() => {
    return tokens.filter((t) => t.tokenStatus === tokenStatus)
  }, [tokens, tokenStatus])
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<FilterValues>({})
  const [sortKey, setSortKey] = useState<SortKey>('timeAgo')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const sortedTokens = useMemo(() => {
    let filtered = tokenDatas

    if (search.trim()) {
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(search.trim().toLowerCase()) ||
          t.symbol.toLowerCase().includes(search.trim().toLowerCase()) ||
          t.tokenAddress?.toLowerCase().includes(search.trim().toLowerCase())
      )
    }

    if (filters.ageMin !== undefined) {
      filtered = filtered.filter(
        (t) => convertToMinutes(t.timeAgo || '0m') >= filters.ageMin!
      )
    }
    if (filters.ageMax !== undefined) {
      filtered = filtered.filter(
        (t) => convertToMinutes(t.timeAgo || '0m') <= filters.ageMax!
      )
    }
    if (filters.mktCapMin !== undefined) {
      filtered = filtered.filter(
        (t) => (t.marketCap / 1000 || 0) >= filters.mktCapMin!
      )
    }
    if (filters.mktCapMax !== undefined) {
      filtered = filtered.filter(
        (t) => (t.marketCap / 1000 || 0) <= filters.mktCapMax!
      )
    }
    if (filters.vol24hMin !== undefined) {
      filtered = filtered.filter(
        (t) => (t.volume / 1000 || 0) >= filters.vol24hMin!
      )
    }
    if (filters.vol24hMax !== undefined) {
      filtered = filtered.filter(
        (t) => (t.volume / 1000 || 0) <= filters.vol24hMax!
      )
    }
    if (filters.vol6hMin !== undefined) {
      filtered = filtered.filter((t) => (t.volume_6h || 0) >= filters.vol6hMin!)
    }
    if (filters.vol6hMax !== undefined) {
      filtered = filtered.filter((t) => (t.volume_6h || 0) <= filters.vol6hMax!)
    }
    if (filters.vol1hMin !== undefined) {
      filtered = filtered.filter((t) => (t.volume_1h || 0) >= filters.vol1hMin!)
    }
    if (filters.vol1hMax !== undefined) {
      filtered = filtered.filter((t) => (t.volume_1h || 0) <= filters.vol1hMax!)
    }
    if (filters.txCntMin !== undefined) {
      filtered = filtered.filter(
        (t) => (t.transactions || 0) >= filters.txCntMin!
      )
    }
    if (filters.txCntMax !== undefined) {
      filtered = filtered.filter(
        (t) => (t.transactions || 0) <= filters.txCntMax!
      )
    }

    return filtered.sort((a, b) => {
      const aValue = convertToMinutes(a.timeAgo || '0m')
      const bValue = convertToMinutes(b.timeAgo || '0m')
      return aValue - bValue
    })
  }, [tokenDatas, search, filters, sortKey, sortDirection])

  const handleFilterChange = (newFilters: FilterValues) => {
    setFilters(newFilters)
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('desc')
    }
  }

  // Item renderer for virtualization
  const TokenItemRenderer = ({
    index,
    style,
  }: {
    index: number
    style: React.CSSProperties
  }) => {
    const token = sortedTokens[index]
    return (
      <div style={style}>
        {viewMode === 'grid' ? (
          <TokenItemGrid tokenData={token} />
        ) : (
          <TokenItemList tokenData={token} />
        )}
      </div>
    )
  }

  return (
    <TimerProvider>
      <div className={`'grid-cols-1' flex grid min-h-0 w-full flex-1 gap-6`}>
        <Card
          className={cn(
            'bg-card text-card-foreground flex min-h-0 flex-1 border pt-6 pb-0',
            className
          )}
        >
          <div className='flex items-center justify-between px-4 pb-2'>
            <div className='flex items-center gap-2'>
              {icon}
              <span>{title}</span>
              {viewMode === 'list'}
              <>
                <Badge variant='outline' className='h-5 px-1.5'>
                  {sortedTokens.length} tokens
                </Badge>
              </>
            </div>
            <div className='flex items-center gap-2'>
              <label className='border-input focus-within:ring-ring flex h-9 w-full items-center space-x-0 rounded-md border pl-2 focus-within:ring-1 focus-within:outline-hidden'>
                <IconSearch size={15} className='mr-2 stroke-slate-500' />
                <span className='sr-only'>Search</span>
                <input
                  type='text'
                  className='w-full flex-1 bg-inherit text-sm focus-visible:outline-hidden'
                  placeholder='Search'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <FilterPopover
                search={search}
                onSearchChange={setSearch}
                onFilterChange={handleFilterChange}
              />
            </div>
          </div>

          {viewMode === 'list' && (
            <TokenSortHeader
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
          )}

          <div className='flex h-full flex-col'>
            {isLoading ? (
              <>
                <TokenItemSkeleton />
                <TokenItemSkeleton />
                <TokenItemSkeleton />
                <TokenItemSkeleton />
                <TokenItemSkeleton />
              </>
            ) : sortedTokens.length > 0 ? (
              <List
                height={900}
                itemCount={sortedTokens.length}
                itemSize={viewMode === 'grid' ? 120 : 80}
                width='100%'
              >
                {TokenItemRenderer}
              </List>
            ) : (
              <div className='flex flex-col items-center justify-center py-8 text-gray-400'>
                <p>Something went wrong. Please try again later.</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </TimerProvider>
  )
}
