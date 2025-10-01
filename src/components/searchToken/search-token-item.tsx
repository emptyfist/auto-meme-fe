import { useNavigate } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useI18n } from '@/lib/context/i18n-context'
import { useSearchTokenStore } from '@/lib/stores/searchTokenStore'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { ChainType } from '@/lib/types/network'
import { navigateToTokenDetail } from '@/lib/utils/navigateUtils'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'

interface SearchTokenItemProps {
  token: DashboardTokenData
  onSelect?: () => void
}

export function SearchTokenItem({ token, onSelect }: SearchTokenItemProps) {
  const { t } = useI18n()

  const addRecentToken = useSearchTokenStore((state) => state.addRecentToken)

  const navigate = useNavigate()

  const handleClickToken = () => {
    addRecentToken(token)

    onSelect?.()

    navigateToTokenDetail(
      navigate,
      token.network ?? ChainType.CHAIN_ALL,
      token.tokenAddress
    )
  }

  return (
    <div
      className={`hover:bg-primary/10 flex cursor-pointer items-center justify-between border-b p-3 last:border-0`}
      onClick={handleClickToken}
    >
      <div className='flex items-center gap-3'>
        <IPFSImage
          className='size-10 rounded-full bg-amber-600'
          src={token.image ?? ''}
          alt={token.name ?? 'unknown token'}
        />
        <div>
          <div className='text-sm text-primary'>{token.name}</div>
          <div className='flex items-center gap-2'>
            <span className='text-xs text-muted-foreground'>{token.network}</span>
            <span className='text-xs text-muted-foreground'>{getShortenAddress(token.tokenAddress)}</span>
          </div>
        </div>
      </div>

      <div className='flex items-center gap-4'>
        <div className='text-right'>
          <div className='font-medium'>{formatCompactNumber(token?.volume ?? 0, 2)}</div>
        </div>
        <div className='hidden text-right md:block'>
          <div className='font-medium'>{formatCompactNumber(token?.marketCap ?? 0, 2)}</div>
          <div className='text-sm text-gray-500'>{t('mcap')}</div>
        </div>
        <div className='rounded bg-gray-100 px-2 py-1 text-xs text-gray-700'>
          {token.network?.toString() ?? 'Unknown'}
        </div>
        <ChevronRight className='size-4 text-gray-400' />
      </div>
    </div>
  )
}
