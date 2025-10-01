'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { ChevronDown, Wallet as IconWallet } from 'lucide-react'
import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { useWalletStore } from '@/lib/stores/walletStore'
import { useWalletsSWR } from '@/lib/swr/wallets'
import { QuickWalletSelectType } from '@/lib/types/dashboard'
import { nativeCoinNames } from '@/lib/types/network'
import { getTokenBalance, WalletInfo } from '@/lib/types/wallet'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { getNativeBalance } from '@/lib/rpc/getTokens'

const findOptimalWallet = (wallets: WalletInfo[]): WalletInfo | null => {
  if (wallets.length === 0) return null
  // find wallet with highest balance
  const walletWithHighestBalance = wallets.reduce((highest, current) => {
    // TODO: to get the correct balance as usd, must multiply the usd price for native tokens
    const currentBalance = getTokenBalance(
      current,
      nativeCoinNames[current.network]
    )
    const highestBalance = getTokenBalance(
      highest,
      nativeCoinNames[current.network]
    )
    return currentBalance > highestBalance ? current : highest
  })

  // if balance is zero, return first wallet, else return the wallet with highest
  const highestBalance = getTokenBalance(
    walletWithHighestBalance,
    nativeCoinNames[walletWithHighestBalance.network]
  )
  return highestBalance > 0 ? walletWithHighestBalance : wallets[0]
}

const getWalletKey = (address: string, network: string) => `${address}|${network}`

export function WalletSelector() {
  const [isOpen, setIsOpen] = useState(false)
  // Zustand stores
  const quickBuyWalletType = useDashboardStore(
    (state) => state.quickBuyWalletType
  )
  const quickBuyWalletKey = useDashboardStore((state) => state.quickBuyWalletAddress)
  const setQuickBuyWalletType = useDashboardStore(
    (state) => state.setQuickBuyWalletType
  )
  const setQuickBuyWalletKey = useDashboardStore((state) => state.setQuickBuyWalletAddress)

  const walletData = useWalletStore((state) => state.walletData)
  const getWallets = useWalletStore((state) => state.getWallets)
  // TODO: must get the wallet info after login
  const { error, isLoading } = useWalletsSWR()

  const availableWallets = useMemo(() => {
    if (!walletData) return []
    return getWallets(true) // get the active wallets
  }, [walletData, getWallets])

  const autoSelectOptimalWallet = useMemo(() => {
    return findOptimalWallet(availableWallets)
  }, [availableWallets])

  useEffect(() => {
    if (!autoSelectOptimalWallet) return

    const shouldAutoSelect =
      quickBuyWalletType === QuickWalletSelectType.WALLET_SELECT_AUTO ||
      !quickBuyWalletKey

    if (
      shouldAutoSelect &&
      autoSelectOptimalWallet.address !== quickBuyWalletKey
    ) {
      setQuickBuyWalletKey(autoSelectOptimalWallet.address)
    }
  }, [
    autoSelectOptimalWallet,
    quickBuyWalletType,
    quickBuyWalletKey,
    setQuickBuyWalletKey,
  ])

  const handleSelectionModeChange = useCallback(
    (mode: string) => {
      const newMode =
        mode === 'automatic'
          ? QuickWalletSelectType.WALLET_SELECT_AUTO
          : QuickWalletSelectType.WALLET_SELECT_MANUAL

      if (newMode === quickBuyWalletType) return // if same mode, don't update

      setQuickBuyWalletType(newMode)

      // if changed to auto selection, get the wallets with highest balance and set it
      if (
        newMode === QuickWalletSelectType.WALLET_SELECT_AUTO &&
        autoSelectOptimalWallet
      ) {
        if (autoSelectOptimalWallet.address !== quickBuyWalletKey) {
          setQuickBuyWalletKey(autoSelectOptimalWallet.address)
        }
      }
    },
    [
      quickBuyWalletType,
      setQuickBuyWalletType,
      autoSelectOptimalWallet,
      quickBuyWalletKey,
      setQuickBuyWalletKey,
    ]
  )

  const handleWalletSelect = useCallback(
    (walletKey: string) => {
      if (
        quickBuyWalletType === QuickWalletSelectType.WALLET_SELECT_MANUAL &&
        walletKey !== quickBuyWalletKey
      ) {
        setQuickBuyWalletKey(walletKey)
      }
    },
    [quickBuyWalletType, quickBuyWalletKey, setQuickBuyWalletKey]
  )

  const [loadingBalances, setLoadingBalances] = useState(false)
  const [walletsWithBalance, setWalletsWithBalance] = useState<WalletInfo[]>([])

  useEffect(() => {
    async function fetchBalances() {
      if (!availableWallets || availableWallets.length === 0) {
        setWalletsWithBalance([])
        return
      }
      setLoadingBalances(true)
      const EVM_RPC_URL = import.meta.env.VITE_EVM_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
      const BSC_RPC_URL = import.meta.env.VITE_BSC_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
      const SOL_RPC_URL = import.meta.env.VITE_SOL_RPC_ALCH_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
      const results = await Promise.all(
        availableWallets.map(async (wallet) => {
          let nativeBalance = wallet.nativeBalance
          if (nativeBalance === undefined || nativeBalance === null) {
            nativeBalance = await getNativeBalance(
              wallet.address,
              wallet.network,
              EVM_RPC_URL,
              BSC_RPC_URL,
              SOL_RPC_URL
            )
          }
          return { ...wallet, nativeBalance }
        })
      )
      setWalletsWithBalance(results)
      setLoadingBalances(false)
    }
    fetchBalances()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableWallets.length])

  if (isLoading || loadingBalances) {
    return (
      <Button variant='outline' className='w-32' disabled>
        <IconWallet className='mr-2 size-4' />
        Loading...
      </Button>
    )
  }

  if (error || !walletData) {
    return (
      <Button variant='outline' className='w-32' disabled>
        <IconWallet className='mr-2 size-4' />
        Error
      </Button>
    )
  }

  const isAutoMode =
    quickBuyWalletType === QuickWalletSelectType.WALLET_SELECT_AUTO

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' className='w-32'>
          <IconWallet className='mr-2 size-4' />
          Wallet
          <ChevronDown className='ml-2 size-4' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-60 p-4' align='end'>
        <div className='space-y-4'>
          <div className='space-y-3'>
            <Label className='text-sm font-medium'>Available Wallets</Label>
            {walletsWithBalance.length === 0 ? (
              <p className='py-4 text-center text-sm text-gray-500'>
                No wallets available
              </p>
            ) : (
              <RadioGroup
                value={quickBuyWalletKey}
                className='space-y-2 max-h-60 overflow-y-auto'
                onValueChange={handleWalletSelect}
                disabled={isAutoMode}
              >
                {walletsWithBalance.map((wallet) => {
                  const walletKey = getWalletKey(wallet.address, wallet.network)
                  // const nativeSymbol = nativeCoinNames[wallet.network]
                  // const token = wallet.tokens.find(
                  //   t => t.symbol?.toLowerCase() === nativeSymbol?.toLowerCase()
                  // )
                  const balance = wallet.nativeBalance ?? 0
                  return (
                    <div
                      key={walletKey}
                      className='flex items-center justify-between'
                    >
                      <div className='flex items-center space-x-2'>
                        <RadioGroupItem
                          value={walletKey}
                          id={walletKey}
                          disabled={isAutoMode}
                        />
                        <Label
                          htmlFor={walletKey}
                          className={`flex cursor-pointer items-center space-x-3 ${
                            isAutoMode ? 'cursor-not-allowed opacity-50' : ''
                          }`}
                        >
                          {wallet.address.slice(0, 6)}...
                          {wallet.address.slice(-4)}
                        </Label>
                      </div>
                      <div className='flex items-center space-x-2'>
                        <span className='text-xs text-gray-500'>{balance}</span>
                        <img
                          className='size-6'
                          src={getChainIcon(wallet.network)}
                        />
                      </div>
                    </div>
                  )
                })}
              </RadioGroup>
            )}
          </div>

          <Separator />

          <div className='space-y-3'>
            <Label className='text-sm font-medium'>Selection Mode</Label>
            <RadioGroup
              value={isAutoMode ? 'automatic' : 'manual'}
              onValueChange={handleSelectionModeChange}
            >
              <div className='flex items-center space-x-2'>
                <RadioGroupItem value='manual' id='manual' />
                <Label htmlFor='manual' className='text-sm'>
                  Manual selection
                </Label>
              </div>
              <div className='flex items-center space-x-2'>
                <RadioGroupItem value='automatic' id='automatic' />
                <Label htmlFor='automatic' className='text-sm'>
                  Automatic selection
                </Label>
              </div>
            </RadioGroup>
            <p className='text-xs text-gray-500'>
              {isAutoMode
                ? 'Automatically selects the wallet with the highest native token balance (or first wallet if all balances are 0)'
                : 'Manually select a specific wallet for purchases'}
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
