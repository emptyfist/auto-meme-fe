import { memo, useMemo, useState } from 'react'
import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { useWalletStore } from '@/lib/stores/walletStore'
import { ChainType } from '@/lib/types/network'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

// Input component for changing quick buy amount
const QuickBuyInput = memo(() => {
  const setQuickBuyAmount = useDashboardStore((s) => s.setQuickBuyAmount)
  const [inputValue, setInputValue] = useState('')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setInputValue(value)
      setQuickBuyAmount(value === '' ? 0 : Number(value))
    }
  }

  return (
    <input
      type='number'
      step='any'
      value={inputValue}
      placeholder='0.0'
      onChange={handleInputChange}
      className='w-20 px-3 py-2 text-sm outline-none disabled:opacity-50'
    />
  )
})

// ChainIcon component
const ChainIcon = memo(() => {
  const walletAddress = useDashboardStore((s) => s.quickBuyWalletAddress)
  const getWallets = useWalletStore((s) => s.getWallets)

  const chainType = useMemo(() => {
    if (!walletAddress) return ChainType.CHAIN_SOLANA
    const wallets = getWallets(true) // scan all wallets
    const [address, network] = walletAddress.split('|')
    let found
    if (network) {
      found = wallets.find((w) => w.address === address && w.network === network)
    } else {
      found = wallets.find((w) => w.address === address)
    }
    return found?.network
  }, [walletAddress, getWallets])

  return (
    <div className='ml-3 flex size-5 items-center justify-center rounded-full bg-orange-500'>
      <Avatar className='size-5'>
        <AvatarImage
          src={getChainIcon(chainType as ChainType)}
          className='bg-gray-200 dark:bg-gray-700'
        />
        <AvatarFallback>
          {(chainType ?? 'solana').slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    </div>
  )
})

// Main Component
export function QuickBuyPanel() {
  return (
    <div className='flex items-center'>
      {/* Buy Label */}
      <div className='rounded-l-lg bg-gray-200 px-3 py-2 text-sm dark:bg-gray-700'>
        QuickBuy
      </div>

      {/* Input Container with Icon */}
      <div className='relative flex items-center rounded-r-lg border'>
        <ChainIcon />
        <QuickBuyInput />
      </div>
    </div>
  )
}
