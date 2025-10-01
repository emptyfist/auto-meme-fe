import { useMemo, useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { IconChevronDown, IconInfoCircle } from '@tabler/icons-react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { getNativeBalance } from '@/lib/rpc/getTokens'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { useWalletStore } from '@/lib/stores/walletStore'
import { ChainType, nativeCoinNames } from '@/lib/types/network'
import { TPSLSetting } from '@/lib/types/tokens'
import { cn } from '@/lib/utils'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { IPFSImage } from '@/components/ui/ipfs-image'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { LimitMarketInput } from '@/features/tokens/components/right-panel/components/limit-market-input'
import { TPSLSettings } from '@/features/tokens/components/right-panel/components/tpSLSettings'
import { defaultSettings as TPSLDefaultSettings } from '@/features/tokens/components/right-panel/components/tpSLSettings'

export function BuyTradePanel() {
  const memeTokenPrice = useTokenStore(
    (s) => s.tokenData?.marketInfo.price ?? 0
  )
  const memeTokenSymbol = useTokenStore(
    (s) => s.tokenData?.baseInfo.symbol ?? 'MEME'
  )
  const memeTokenIcon = useTokenStore((s) => s.tokenData?.baseInfo.uri)
  const tokenAddress = useTokenStore((s) => s.tokenData?.baseInfo.address ?? '')
  const tokenChainTypeStr = useTokenStore(
    (s) => s.tokenData?.baseInfo.chainName
  )
  const tokenChainType =
    tokenChainTypeStr &&
    Object.values(ChainType).includes(tokenChainTypeStr as ChainType)
      ? (tokenChainTypeStr as ChainType)
      : undefined

  const getWallets = useWalletStore((s) => s.getWallets)
  const wallets = getWallets(true)

  const [walletsWithBalance, setWalletsWithBalance] = useState(wallets)
  const defaultWalletsWithBalance = walletsWithBalance.filter(wallet => wallet.is_default)
  const [selectedIdx, setSelectedIdx] = useState(0)
  useEffect(() => {
    setSelectedIdx(0)
  }, [defaultWalletsWithBalance.length])
  const selectedWallet = defaultWalletsWithBalance[selectedIdx] || null

  const [amount, setAmount] = useState('0')
  const [tpSlConfig, setTpSlConfig] = useState<TPSLSetting[]>(TPSLDefaultSettings)
  const [limitPrice, setLimitPrice] = useState(memeTokenPrice)
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const marketCap = marketInfo?.marketCap ?? 0
  const [limitMarketCap, setLimitMarketCap] = useState(marketCap)

  useEffect(() => {
    setLimitMarketCap(marketCap)
  }, [marketCap])
  useEffect(() => {
    setLimitPrice(memeTokenPrice)
  }, [memeTokenPrice])

  const quickAmounts = useMemo(() => {
    if (!selectedWallet) return []
    switch (selectedWallet.network.toLocaleLowerCase()) {
      case ChainType.CHAIN_ETHEREUM.toLocaleLowerCase():
        return ['0.01', '0.03', '0.05', '0.1']
      case ChainType.CHAIN_SOLANA.toLocaleLowerCase():
        return ['0.1', '0.5', '1', '2']
      case ChainType.CHAIN_BINANCE.toLocaleLowerCase():
        return ['0.01', '0.1', '0.5', '1']
      default:
        return ['0.01', '0.1', '0.5', '1']
    }
  }, [selectedWallet])

  // const handleClickWallet = (idx: number) => {
  //   if (selectedIdx === idx) return
  //   setSelectedIdx(idx)
  //   setAmount('0')
  // }

  const handleQuickAmount = (val: string) => {
    setAmount(val)
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val === '' || (!isNaN(Number(val)) && Number(val) >= 0)) {
      setAmount(val)
    }
  }

  const chainToUsd: Record<string, number> = {
    [ChainType.CHAIN_ETHEREUM]: 2500,
    [ChainType.CHAIN_SOLANA]: 150,
    [ChainType.CHAIN_BINANCE]: 600,
  }

  const receiveAmount = useMemo(() => {
    if (!selectedWallet || !amount || isNaN(Number(amount)) || !memeTokenPrice)
      return ''
    const nativeUsd =
      chainToUsd[selectedWallet.network.toLocaleUpperCase()] || 1
    const totalUsd = Number(amount) * nativeUsd
    return totalUsd / memeTokenPrice
  }, [selectedWallet, amount, memeTokenPrice])

  const [showTpSl, setShowTpSl] = useState(false)
  const [tpSlEnabled, setTpSlEnabled] = useState(false)
  const [customSlippageValue, setCustomSlippageValue] = useState('')
  const [isAutoSlippage, setIsAutoSlippage] = useState(true)

  const handleCustomSlippageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setCustomSlippageValue(value)
      setIsAutoSlippage(!value || Number(value) === 0)
    }
  }

  enum MARKETTYPES {
    market = 'market',
    limit = 'limit',
  }

  const MARKET_TYPES = [
    { key: MARKETTYPES.market, label: 'Market' },
    { key: MARKETTYPES.limit, label: 'Limit' },
  ]
  const [selectedMarketTypes, setSelectedMarketTypes] = useState<MARKETTYPES>(
    MARKETTYPES.market
  )

  const isLimitDisabled = selectedWallet && tokenChainType && selectedWallet.network.toLowerCase() !== tokenChainType.toLowerCase();

  useEffect(() => {
    if (selectedMarketTypes === MARKETTYPES.limit && isLimitDisabled) {
      setSelectedMarketTypes(MARKETTYPES.market)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWallet, tokenChainType])

  function getTargetWallet(chainType: ChainType): string | undefined {
    const sameChainWallets = wallets.filter(
      (w) => w.network.toLocaleLowerCase() === chainType.toLocaleLowerCase()
    )
    const defaultWallet = sameChainWallets.find((w) => w.is_default)
    if (defaultWallet) return defaultWallet.address
    if (sameChainWallets.length > 0) return sameChainWallets[0].address
    return undefined
  }

  const EVM_RPC_URL =
    import.meta.env.VITE_EVM_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
  const BSC_RPC_URL =
    import.meta.env.VITE_BSC_RPC_URL + '/' + import.meta.env.VITE_EVM_RPC_PK
  const SOL_RPC_URL =
    import.meta.env.VITE_SOL_RPC_ALCH_URL +
    '/' +
    import.meta.env.VITE_EVM_RPC_PK

  useEffect(() => {
    async function fetchBalances() {
      if (defaultWalletsWithBalance.length === 0) return
      const results = await Promise.all(
        defaultWalletsWithBalance.map(async (wallet) => {
          const nativeBalance = await getNativeBalance(
            wallet.address,
            wallet.network,
            EVM_RPC_URL,
            BSC_RPC_URL,
            SOL_RPC_URL
          )
          return { ...wallet, nativeBalance }
        })
      )
      setWalletsWithBalance(results)
    }
    fetchBalances()
  }, [defaultWalletsWithBalance.length])

  const [isLoading, setIsLoading] = useState(false)

  // const selectedWalletWithBalance = walletsWithBalance[selectedIdx] || null
  const selectedWalletBalance = selectedWallet?.nativeBalance ?? 0
  let isAmountExceedBalance = Number(amount) > selectedWalletBalance

  const handleSubmit = async () => {
    if (isLoading) return
    if (!selectedWallet || !tokenAddress || !amount || Number(amount) <= 0) {
      toast.error(
        'Please select a wallet and enter a Trade Amount greater than 0.'
      )
      return
    }
    setIsLoading(true)
    const tar_network = tokenChainType || selectedWallet.network
    const tar_wallet = getTargetWallet(tar_network)
    const payload = {
      src_wallet: selectedWallet.address,
      src_network: selectedWallet.network,
      tar_wallet,
      tar_network,
      token_address: tokenAddress,
      order_type: selectedMarketTypes,
      order_price: selectedMarketTypes === MARKETTYPES.limit ? limitPrice : 0,
      mc: selectedMarketTypes === MARKETTYPES.limit ? limitMarketCap : 0,
      bid_type: 'buy',
      amount_in: Number(amount),
      slippage: isAutoSlippage ? 30.0 : Number(customSlippageValue || 0),
      tp_sl_config: tpSlEnabled
        ? tpSlConfig.map(({ ratio, sellAmount }) => ({
            trigger_value: ratio,
            sell_percentage: sellAmount,
          }))
        : [],
    }
    try {
      const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const res = await axios.post(BASE_URL + '/api/trade', payload)
      toast.success(
        res.data?.message || 'The trade has been successfully submitted.'
      )
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || 'The trade request has failed.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  let buyButtonReason = ''
  if (wallets.length === 0) {
    buyButtonReason = 'No wallets available. Please add a wallet first.'
  } else if (!selectedWallet) {
    buyButtonReason = 'Select a wallet'
  } else if (!amount || Number(amount) <= 0) {
    buyButtonReason = 'Enter a valid amount'
  } else if (isAmountExceedBalance) {
    buyButtonReason = 'Insufficient balance'
  } else if (
    selectedWallet.network.toLocaleLowerCase() ===
      ChainType.CHAIN_ETHEREUM.toLocaleLowerCase() &&
    selectedWalletBalance < Number(amount) + (selectedWalletBalance * 5) / 100
  ) {
    buyButtonReason =
      'The payment cannot be processed due to the transaction fee.'
    isAmountExceedBalance = true
  } else if (
    selectedWallet.network.toLocaleLowerCase() ===
      ChainType.CHAIN_BINANCE.toLocaleLowerCase() &&
    selectedWalletBalance < Number(amount) + (selectedWalletBalance * 5) / 100
  ) {
    buyButtonReason =
      'The payment cannot be processed due to the transaction fee.'
    isAmountExceedBalance = true
  } else if (
    selectedWallet.network.toLocaleLowerCase() ===
      ChainType.CHAIN_SOLANA.toLocaleLowerCase() &&
    selectedWalletBalance < Number(amount) + 0.007
  ) {
    buyButtonReason =
      'The payment cannot be processed due to the transaction fee.'
    isAmountExceedBalance = true
  }

  const walletRefs = useRef<(HTMLDivElement | null)[]>([])

  return (
    <Card className='flex flex-col gap-2 border-0 bg-transparent p-4'>
      {/* Wallet Selector */}
      <div className='flex items-center'>
        <span className='text-muted-foreground text-sm'>Select Wallet</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
          </TooltipTrigger>
          <TooltipContent>Wallet to buy token</TooltipContent>
        </Tooltip>
      </div>

      <div className='flex w-full gap-2 overflow-x-auto flex-nowrap'>
        {defaultWalletsWithBalance.length > 0 ? (
          defaultWalletsWithBalance.map((wallet, idx) => (
            <div
              key={wallet.address + wallet.network}
              ref={el => { walletRefs.current[idx] = el }}
              onClick={() => {
                setSelectedIdx(idx)
                walletRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
              }}
              className={cn(
                'flex min-w-[90px] cursor-pointer flex-col items-center rounded-lg border p-2 transition-colors',
                idx === selectedIdx ? 'bg-muted shadow' : 'border-muted border'
              )}
            >
              <span className='text-foreground font-mono leading-tight'>
                {wallet.nativeBalance !== undefined
                  ? formatCompactNumber(wallet.nativeBalance, 4)
                  : '-'}
              </span>
              <div className='mt-1 flex items-center'>
                <span className='text-muted-foreground mt-0.5 font-mono text-xs'>
                  {nativeCoinNames[wallet.network]}
                </span>
                <img
                  src={getChainIcon(wallet.network)}
                  alt={wallet.network}
                  className='ml-2 size-4'
                />
              </div>
            </div>
          ))
        ) : (
          <div className='border-muted flex w-full items-center justify-center rounded-lg border p-4'>
            <span className='text-muted-foreground text-sm'>
              No wallets available
            </span>
          </div>
        )}
      </div>

      {/* Market/Limit Tabs */}
      <div className='flex w-1/3 gap-2 border-b'>
        {MARKET_TYPES.map((k) => {
          const isDisabled = k.key === MARKETTYPES.limit && isLimitDisabled;
          return (
            <div
              key={k.key}
              className={`relative flex-1 py-1 text-center text-sm font-semibold transition-colors
                ${selectedMarketTypes === k.key ? 'text-foreground' : 'text-muted-foreground'}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
              onClick={() => {
                if (isDisabled) return;
                setSelectedMarketTypes(k.key);
              }}
              title={isDisabled ? 'Limit orders cannot be placed if the wallet and the token are on different networks.' : ''}
            >
              <div className='min-h-6'>{k.label}</div>
              {selectedMarketTypes === k.key && (
                <span className='bg-accent-foreground absolute bottom-0 left-1/2 h-0.5 w-full -translate-x-1/2 rounded' />
              )}
            </div>
          );
        })}
      </div>

      {/* Trade Amount Input */}
      <div className='mt-2 flex items-center'>
        <span className='text-muted-foreground text-sm'>Trade Amount</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
          </TooltipTrigger>
          <TooltipContent>Amount to trade</TooltipContent>
        </Tooltip>
      </div>

      <div className='relative mb-2 flex items-center'>
        <Input
          min={0}
          value={amount}
          onChange={handleAmountChange}
          className='dark:bg-input/05 mt-1 h-9 w-full pr-12 !text-xl'
          disabled={isLoading}
        />
        {selectedWallet && (
          <div className='absolute top-1/2 right-3 flex h-9 -translate-y-1/2 items-center'>
            <img
              src={getChainIcon(selectedWallet.network)}
              alt={selectedWallet.network}
              className='mt-0.5 size-6'
              style={{ display: 'block' }}
            />
          </div>
        )}
      </div>

      {/* Quick Amount Buttons */}
      <div className='grid grid-cols-4 gap-2'>
        {quickAmounts.map((val) => (
          <Button
            key={val}
            variant='outline'
            size='sm'
            className='text-muted-foreground'
            onClick={() => handleQuickAmount(val)}
          >
            {val}
          </Button>
        ))}
      </div>

      {selectedWallet && selectedMarketTypes === MARKETTYPES.limit && (
        <LimitMarketInput
          selectedWallet={{ chainType: selectedWallet.network }}
          marketCap={marketInfo?.marketCap ?? 0}
          price={limitPrice}
          onPriceChange={setLimitPrice}
          amount={limitMarketCap}
          onAmountChange={setLimitMarketCap}
          disabled={isLoading}
        />
      )}

      {/* Receive Token Amount */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center'>
          <span className='text-muted-foreground text-sm'>Receive</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
            </TooltipTrigger>
            <TooltipContent>Amount of meme coins</TooltipContent>
          </Tooltip>
        </div>
        <span className='text-primary mt-1 flex items-center gap-1 text-base font-bold'>
          {receiveAmount ? formatCompactNumber(receiveAmount, 2) : '0'}
          {memeTokenIcon && (
            <IPFSImage
              className='size-10 rounded-full bg-amber-600'
              src={memeTokenIcon}
              alt={memeTokenSymbol}
            />
          )}
        </span>
      </div>

      {/* TP/SL Settings */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Checkbox
            checked={tpSlEnabled}
            onCheckedChange={(checked) => setTpSlEnabled(checked as boolean)}
            id='tpSl'
            disabled={isLoading}
          />
          <label htmlFor='tpSl' className='text-sm'>
            TP/SL
          </label>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
            </TooltipTrigger>
            <TooltipContent>
              Take Profit / Stop Loss point closing automatically
            </TooltipContent>
          </Tooltip>
        </div>
        <Button
          variant='ghost'
          size='sm'
          className='size-8 p-0'
          onClick={() => setShowTpSl(!showTpSl)}
        >
          <IconChevronDown
            className={cn(
              'size-4 transition-transform duration-200',
              showTpSl ? 'rotate-180 transform' : ''
            )}
          />
        </Button>
      </div>
      {showTpSl && (
        <TPSLSettings value={tpSlConfig} onChange={setTpSlConfig} disabled={isLoading} />
      )}

      {/* Slippage Settings */}
      <div className='flex items-center'>
        <span className='text-muted-foreground text-sm'>Slippage</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
          </TooltipTrigger>
          <TooltipContent>Available slippage</TooltipContent>
        </Tooltip>
      </div>
      <div className='flex items-center justify-between'>
        <div className='flex w-full items-center gap-2'>
          <Card
            className={cn('w-full px-3 py-1', {
              'border-white/40': isAutoSlippage === true,
            })}
            onClick={() => setIsAutoSlippage(true)}
          >
            <span className='text-sm'>Auto (30.0%)</span>
          </Card>
          <div className='relative w-full'>
            <Input
              type='text'
              value={customSlippageValue}
              onChange={handleCustomSlippageChange}
              onFocus={() => {
                setIsAutoSlippage(
                  !customSlippageValue || Number(customSlippageValue) === 0
                )
              }}
              placeholder='Custom'
              className={cn(
                'dark:bg-input/05 h-8 w-full pr-6 text-left text-sm',
                isAutoSlippage === false && 'border-white/40'
              )}
              disabled={isLoading}
            />
            <span className='text-muted-foreground absolute top-1/2 right-2 -translate-y-1/2 text-sm'>
              %
            </span>
          </div>
        </div>
      </div>

      {/* Buy Button */}
      <Button
        variant='outline'
        className='text-muted-foreground mt-4 w-full bg-gradient-to-t from-[#3D7C2E] to-[#3D7C2E04] text-lg hover:bg-[#3D7C2E] dark:to-[#3D7C2Ea6] dark:text-white'
        onClick={handleSubmit}
        disabled={
          isLoading ||
          isAmountExceedBalance ||
          !selectedWallet ||
          !amount ||
          Number(amount) <= 0 ||
          wallets.length === 0
        }
      >
        {isLoading ? <Loader2 className='mr-2 size-4 animate-spin' /> : null}
        {selectedMarketTypes === MARKETTYPES.limit ? 'Place Order' : 'BUY'}
      </Button>
      {buyButtonReason && (
        <div className='mt-2 text-center text-sm font-semibold text-red-500'>
          {buyButtonReason}
        </div>
      )}
    </Card>
  )
}
