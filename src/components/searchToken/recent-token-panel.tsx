import { useNavigate } from '@tanstack/react-router'
import { useI18n } from '@/lib/context/i18n-context'
import { useSearchTokenStore } from '@/lib/stores/searchTokenStore'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { ChainType } from '@/lib/types/network'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
import { Button } from '@/components/ui/button'
import { IPFSImage } from '@/components/ui/ipfs-image'

export function RecentTokenPanel({ onSelect }: { onSelect?: () => void }) {
  const { t } = useI18n()

  const recentTokens = useSearchTokenStore((state) => state.recentTokens)
  const addRecentToken = useSearchTokenStore((state) => state.addRecentToken)
  const clearRecentToken = useSearchTokenStore(
    (state) => state.clearRecentTokens
  )

  const navigate = useNavigate()

  const handleSelectToken = (token: DashboardTokenData) => {
    addRecentToken(token)

    onSelect?.() // Close the search box

    navigateToTokenDetail(
      navigate,
      token.network ?? ChainType.CHAIN_ALL,
      token.tokenAddress
    )
  }

  const handleClearRecent = () => {
    clearRecentToken()
  }

  const maxVisible = 4
  const hasMore = recentTokens.length > maxVisible
  const visibleTokens = hasMore ? recentTokens.slice(0, maxVisible - 1) : recentTokens

  return (
    <div>
      {recentTokens.length > 0 && (
        <div className='bg-gray-900 p-3 text-white'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <span className='text-sm font-medium text-gray-300'>
                {t('recent')}
              </span>
              <div className='flex items-center gap-2'>
                {visibleTokens.map((token) => (
                  <Button
                    key={`recent-${token.id}`}
                    variant='ghost'
                    size='sm'
                    className='flex h-8 items-center gap-2 rounded px-2 text-white hover:bg-gray-800'
                    onClick={() => handleSelectToken(token)}
                  >
                    <IPFSImage
                      className='size-5 rounded-full bg-amber-600'
                      src={token.image}
                      alt={token.name}
                    />
                    <span className='text-xs'>{token.name}</span>
                  </Button>
                ))}
                {hasMore && (
                  <Button
                    variant='ghost'
                    size='sm'
                    className='flex h-8 items-center gap-2 rounded px-2 text-white hover:bg-gray-800'
                    disabled
                  >
                    ...
                  </Button>
                )}
              </div>
            </div>
            <Button
              variant='ghost'
              size='sm'
              className='h-6 text-xs text-gray-400 hover:text-white'
              onClick={handleClearRecent}
            >
              {t('clear')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
