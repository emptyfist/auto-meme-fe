import { IconArrowUp, IconArrowDown } from '@tabler/icons-react'

type SortKey =
  | 'name'
  | 'price'
  | 'marketCap'
  | 'volume'
  | 'change24h'
  | 'holders'
  | 'transactions'
  | 'timeAgo'
  | 'volume_6h'
  | 'volume_1h'
type SortDirection = 'asc' | 'desc'

interface TokenSortHeaderProps {
  sortKey?: SortKey
  sortDirection?: SortDirection
  onSort?: (key: SortKey) => void
}

export function TokenSortHeader({
  sortKey,
  sortDirection,
  onSort,
}: TokenSortHeaderProps) {
  const handleSort = (key: SortKey) => {
    onSort?.(key)
  }

  const getSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null
    return sortDirection === 'asc' ? (
      <IconArrowUp size={16} />
    ) : (
      <IconArrowDown size={16} />
    )
  }

  return (
    <div className='bg-muted/50 border-b px-2 py-2 sm:px-3'>
      <div className='text-muted-foreground grid grid-cols-21 items-center gap-1 text-sm font-medium'>
        {/* Name - col-span-3 */}
        <div className='col-span-4'>
          <button
            className='hover:text-foreground flex items-center gap-1 transition-colors'
            onClick={() => handleSort('name')}
          >
            Name {getSortIcon('name')}
          </button>
        </div>

        {/* Change 24h - col-span-1 */}
        {/* <div className="col-span-2 flex justify-center">
          <button
            className="flex items-center gap-1 hover:text-foreground transition-colors"
            onClick={() => handleSort('change24h')}
          >
            24h% {getSortIcon('change24h')}
          </button>
        </div> */}

        {/* Price - col-span-2 */}
        <div className='col-span-2 text-center'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('price')}
          >
            Price {getSortIcon('price')}
          </button>
        </div>

        {/* Market Cap - col-span-2 (Desktop) */}
        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('marketCap')}
          >
            Market Cap {getSortIcon('marketCap')}
          </button>
        </div>

        {/* Holders - col-span-2 (Desktop) */}
        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('holders')}
          >
            Age {getSortIcon('holders')}
          </button>
        </div>

        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('volume_1h')}
          >
            1h Vol {getSortIcon('volume_1h')}
          </button>
        </div>

        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('volume_6h')}
          >
            6h Vol {getSortIcon('volume_6h')}
          </button>
        </div>

        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('volume')}
          >
            24h Vol {getSortIcon('volume')}
          </button>
        </div>

        {/* Transactions - col-span-1 (Desktop) */}
        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('transactions')}
          >
            Holders {getSortIcon('transactions')}
          </button>
        </div>

        {/* Transactions - col-span-1 (Desktop) */}
        <div className='col-span-2 hidden text-center sm:block'>
          <button
            className='hover:text-foreground flex items-center justify-center gap-1 transition-colors'
            onClick={() => handleSort('transactions')}
          >
            Transactions {getSortIcon('transactions')}
          </button>
        </div>

        {/* Buy Button Space - col-span-1 */}
        <div className='col-span-1 flex justify-end'>
          <span className='text-muted-foreground'>Action</span>
        </div>
      </div>
    </div>
  )
}
