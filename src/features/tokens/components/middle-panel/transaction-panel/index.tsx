import { useState } from 'react'
import holdersIcon from '@/assets/icon_holders.png'
import limitIcon from '@/assets/icon_limit.png'
import positionsIcon from '@/assets/icon_positions.png'
import tradeHistoryIcon from '@/assets/icon_trade_history.png'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { HoldersList } from '@/features/tokens/components/middle-panel/transaction-panel/tokenHolderList'
import { TokenLimit } from '@/features/tokens/components/middle-panel/transaction-panel/tokenLimit'
import { TokenPositions } from '@/features/tokens/components/middle-panel/transaction-panel/tokenPositions'
import { TokenTransactions } from '@/features/tokens/components/middle-panel/transaction-panel/tokenTransactions'

// Custom tab keys
const TABS = [
  { key: 'transactions', label: 'Transactions', icon: tradeHistoryIcon },
  { key: 'holders', label: 'Token Holders', icon: holdersIcon },
  { key: 'positions', label: 'Positions', icon: positionsIcon },
  { key: 'limit', label: 'Limit', icon: limitIcon },
] as const

type TabKey = (typeof TABS)[number]['key']

export function TransactionPanel() {
  const [selected, setSelected] = useState<TabKey>('transactions')

  return (
    <div className='flex min-h-0 w-full flex-col py-2'>
      {/* Custom Tab Selector (matches PastMarketStats) */}
      <div className='border-muted flex flex-row gap-2 border-b'>
        {TABS.map((tab) => (
          <div
            key={tab.key}
            className={`relative w-40 cursor-pointer py-1 text-center text-sm font-semibold transition-colors ${selected === tab.key ? 'text-foreground' : 'text-muted-foreground'}`}
            onClick={() => setSelected(tab.key as TabKey)}
          >
            <div className='flex min-h-7 items-center justify-center gap-2'>
              <Avatar className='size-6'>
                <AvatarImage src={tab.icon} alt={tab.label} />
                <AvatarFallback>{tab.icon.slice(0, 2)}</AvatarFallback>
              </Avatar>
              {tab.label}
            </div>
            {selected === tab.key && (
              <span className='bg-accent-foreground absolute bottom-0 left-1/2 h-0.5 w-full -translate-x-1/2 rounded' />
            )}
          </div>
        ))}
      </div>

      {/* Tab Content */}
      <div className='min-h-0 w-full flex-1'>
        <div className='h-full min-h-0'>
          {selected === 'transactions' && <TokenTransactions />}
          {selected === 'holders' && <HoldersList />}
          {selected === 'positions' && <TokenPositions />}
          {selected === 'limit' && <TokenLimit />}
        </div>
      </div>
    </div>
  )
}
