import { TrendingUp, TrendingDown, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

export function TokenListHeader({
  currentFilter,
  setFilterKey,
}: {
  currentFilter: string
  setFilterKey: (key: string) => void
}) {
  const toggleFilter = (key: string) => {
    setFilterKey(currentFilter === key ? '' : key)
  }

  return (
    <div className='flex flex-wrap items-center gap-2 px-2 py-2 text-sm font-semibold sm:px-3'>
      <span>Filter:</span>
      <Badge
        variant={currentFilter === 'gain' ? 'default' : 'secondary'}
        className={cn(
          'cursor-pointer transition-colors',
          currentFilter === 'gain' && 'bg-green-500 hover:bg-green-600'
        )}
        onClick={() => toggleFilter('gain')}
      >
        <TrendingUp className='mr-1 size-3' /> Gain
      </Badge>
      <Badge
        variant={currentFilter === 'loss' ? 'default' : 'secondary'}
        className={cn(
          'cursor-pointer transition-colors',
          currentFilter === 'loss' && 'bg-red-500 hover:bg-red-600'
        )}
        onClick={() => toggleFilter('loss')}
      >
        <TrendingDown className='mr-1 size-3' /> Loss
      </Badge>
      <Badge
        variant={currentFilter === 'live' ? 'default' : 'secondary'}
        className={cn(
          'cursor-pointer transition-colors',
          currentFilter === 'live' && 'bg-blue-500 hover:bg-blue-600'
        )}
        onClick={() => toggleFilter('live')}
      >
        <Play className='mr-1 size-3' /> Live Only
      </Badge>
    </div>
  )
}
