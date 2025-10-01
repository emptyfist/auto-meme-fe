import { TrendingUp } from 'lucide-react'
import { useI18n } from '@/lib/context/i18n-context'
import { useSearchTokenStore } from '@/lib/stores/searchTokenStore'
import { Skeleton } from '@/components/ui/skeleton'
import { SearchTokenItem } from '@/components/searchToken/search-token-item'

export function SearchTokenPanel({ onSelect }: { onSelect?: () => void }) {
  const { t } = useI18n()
  const keyword = useSearchTokenStore((state) => state.keyword)
  const isLoading = useSearchTokenStore((state) => state.isLoading)
  const tokens = useSearchTokenStore((state) => state.tokens)

  if (isLoading) {
    // Loading skeletons
    return (
      <div className='max-h-80 overflow-y-auto'>
        <div className='space-y-3 p-3'>
          {[1, 2, 3].map((i) => (
            <div key={i} className='flex items-center gap-3'>
              <Skeleton className='h-10 w-10 rounded-full' />
              <div className='flex-1 space-y-2'>
                <Skeleton className='h-4 w-24' />
                <Skeleton className='h-3 w-16' />
              </div>
              <Skeleton className='h-4 w-16' />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (tokens.length === 0) {
    // No Results
    return (
      <div className='max-h-80 overflow-y-auto'>
        <div className='p-8 text-center text-gray-500'>
          <TrendingUp className='mx-auto mb-2 size-8 text-gray-400' />
          <p>
            {t('noTokensFound')} "{keyword}"
          </p>
          <p className='mt-1 text-sm'>{t('trySearchingBy')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className='max-h-80 overflow-y-auto'>
      {
        // Search results
        tokens.map((token, key) => (
          <SearchTokenItem key={key} onSelect={onSelect} token={token} />
        ))
      }
    </div>
  )
}
