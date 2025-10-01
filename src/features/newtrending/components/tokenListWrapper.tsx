import { useState, useMemo } from 'react'
import { DashboardTokenData } from '@/lib/types/dashboard'
import { TokenItemList } from '@/features/tasks/components/tokenItemList'
import { TokenListHeader } from '@/features/tasks/components/tokenListHeader'

export function TokenListWrapper({ tokens }: { tokens: DashboardTokenData[] }) {
  const [filterKey, setFilterKey] = useState<string>('')

  const filteredTokens = useMemo(() => {
    if (!filterKey) return tokens
    switch (filterKey) {
      case 'gain':
        return tokens.filter((t) => t.change24h > 0)
      case 'loss':
        return tokens.filter((t) => t.change24h < 0)
      case 'live':
        return tokens.filter((t) => t.isRunning)
      default:
        return tokens
    }
  }, [tokens, filterKey])

  return (
    <div>
      <TokenListHeader currentFilter={filterKey} setFilterKey={setFilterKey} />
      <div className='mt-2 flex flex-col gap-2'>
        {filteredTokens.map((token) => (
          <TokenItemList key={token.tokenAddress} tokenData={token} />
        ))}
      </div>
    </div>
  )
}
