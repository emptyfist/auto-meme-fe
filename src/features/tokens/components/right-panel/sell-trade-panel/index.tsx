import { useMemo, useState, useEffect } from 'react'
import axios from 'axios'
import { IconInfoCircle } from '@tabler/icons-react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { useWalletStore } from '@/lib/stores/walletStore'
import { ChainType, nativeCoinNames } from '@/lib/types/network'
import { cn } from '@/lib/utils'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MemePrice } from '@/components/ui/meme-price'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { LimitMarketInput } from '@/features/tokens/components/right-panel/components/limit-market-input'

export function SellTradePanel() {
  const chainType: ChainType = useTokenStore(
    (s) => s.tokenData?.baseInfo.chainName ?? ChainType.CHAIN_ETHEREUM
  ) as ChainType
  const memeTokenPrice = useTokenStore(
    (s) => s.tokenData?.marketInfo.price ?? 0
  )
  const memeTokenSymbol = useTokenStore(
    (s) => s.tokenData?.baseInfo.symbol ?? 'MEME'
  )
  const memeTokenIcon = useTokenStore((s) => s.tokenData?.baseInfo.iconUrl)
  const [amount, setAmount] = useState('0')

  const getHoldAmount = useTokenStore((s) => s.getHoldAmount)
  const holdAmount = getHoldAmount()

  let sellButtonReason = ''
  let isAmountExceedHoldAmount = false

  if (holdAmount <= 0) {
    sellButtonReason = 'No tokens available to sell. Please buy tokens first.'
  } else if (!amount || Number(amount) <= 0) {
    sellButtonReason = 'Enter a valid amount'
  } else if (Number(amount) > holdAmount) {
    sellButtonReason = 'Insufficient token balance'
    isAmountExceedHoldAmount = true
  } else if (Number(amount) === holdAmount) {
    sellButtonReason = 'Selling all tokens'
  }

  // Quick Amount Button Amounts for every chains
  const percentLabels = ['25%', '50%', '75%', '100%']
  const percentValues = [0.25, 0.5, 0.75, 1]

  const handleQuickAmount = (percent: number) => {
    const calculatedAmount = holdAmount * percent
    setAmount(calculatedAmount.toFixed(6))

    if (calculatedAmount > holdAmount) {
      toast.warning(
        `Amount exceeds available balance. Setting to maximum available: ${holdAmount.toFixed(6)}`
      )
      setAmount(holdAmount.toFixed(6))
    }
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

  const nativeTokenName = nativeCoinNames[chainType]
  const nativeTokenIcon = getChainIcon(chainType)

  const receiveAmount = useMemo(() => {
    if (!amount || isNaN(Number(amount)) || !memeTokenPrice) return ''
    const totalUsd = Number(amount) * memeTokenPrice
    const nativeUsd = chainToUsd[chainType] || 1
    return totalUsd / nativeUsd
  }, [amount, memeTokenPrice, chainType])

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
  const marketInfo = useTokenStore((s) => s.tokenData?.marketInfo)
  const marketCap = marketInfo?.marketCap ?? 0

  const getWallets = useWalletStore((s) => s.getWallets)
  const wallets = getWallets(true)
  const [selectedIdx] = useState(0)
  const selectedWallet = wallets[selectedIdx]
  const [limitPrice, setLimitPrice] = useState(memeTokenPrice)
  const [limitMarketCap, setLimitMarketCap] = useState(marketCap)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setLimitMarketCap(marketCap)
  }, [marketCap])
  useEffect(() => {
    setLimitPrice(memeTokenPrice)
  }, [memeTokenPrice])

  function getTargetWallet(chainType: ChainType): string | undefined {
    const sameChainWallets = wallets.filter(
      (w) => w.network.toLocaleLowerCase() === chainType.toLocaleLowerCase()
    )
    const defaultWallet = sameChainWallets.find((w) => w.is_default)
    if (defaultWallet) return defaultWallet.address
    if (sameChainWallets.length > 0) return sameChainWallets[0].address
    return undefined
  }

  const handleSubmit = async () => {
    if (isLoading) return

    if (holdAmount <= 0) {
      toast.error('No tokens available to sell. Please buy tokens first.')
      return
    }

    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid amount greater than 0.')
      return
    }

    if (Number(amount) > holdAmount) {
      toast.error(
        `Insufficient token balance. You have ${holdAmount.toFixed(6)} ${memeTokenSymbol} available.`
      )
      return
    }

    setIsLoading(true)
    const tar_network = chainType
    const tar_wallet = getTargetWallet(chainType)
    const src_wallet = tar_wallet
    const payload = {
      src_wallet,
      src_network: chainType,
      tar_wallet,
      tar_network,
      token_address: useTokenStore.getState().tokenData?.baseInfo.address ?? '',
      order_type: selectedMarketTypes,
      order_price: selectedMarketTypes === MARKETTYPES.limit ? limitPrice : 0,
      mc: selectedMarketTypes === MARKETTYPES.limit ? limitMarketCap : 0,
      bid_type: 'sell',
      amount_in: Number(amount),
      slippage: isAutoSlippage ? 30.0 : Number(customSlippageValue || 0),
      tp_sl_config: [],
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

  return (
    <Card className='flex flex-col gap-2 p-4'>
      <div className='flex w-1/3 gap-2 border-b'>
        {MARKET_TYPES.map((k) => (
          <div
            key={k.key}
            className={`relative flex-1 cursor-pointer py-1 text-center text-sm font-semibold transition-colors ${selectedMarketTypes === k.key ? 'text-foreground' : 'text-muted-foreground'} `}
            onClick={() => setSelectedMarketTypes(k.key)}
          >
            <div className='min-h-6'>{k.label}</div>
            {selectedMarketTypes === k.key && (
              <span className='bg-accent-foreground absolute bottom-0 left-1/2 h-0.5 w-full -translate-x-1/2 rounded' />
            )}
          </div>
        ))}
      </div>
      {/* 1. Sell Amount Input */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center'>
          <span className='text-muted-foreground text-sm'>Trade Amount</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
            </TooltipTrigger>
            <TooltipContent>Amount to trade</TooltipContent>
          </Tooltip>
        </div>
        <div className='text-muted-foreground text-xs'>
          Available: {holdAmount.toFixed(6)} {memeTokenSymbol}
        </div>
      </div>

      <div className='relative mb-2 flex items-center'>
        <Input
          type='number'
          min={0}
          value={amount}
          onChange={handleAmountChange}
          className='dark:bg-input/05 mt-1 h-9 w-full [appearance:textfield] pr-12 !text-xl [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          disabled={isLoading}
        />
        <div className='absolute top-1/2 right-3 flex h-9 -translate-y-1/2 items-center'>
          {memeTokenIcon && (
            <img
              src={memeTokenIcon}
              alt={memeTokenSymbol}
              className='mt-0.5 size-6'
              style={{ display: 'block' }}
            />
          )}
        </div>
      </div>

      {/* 2. Quick Amount Buttons */}
      <div className='grid grid-cols-4 gap-2'>
        {percentLabels.map((label, i) => {
          const percentAmount = holdAmount * percentValues[i]
          const isDisabled = holdAmount <= 0 || percentAmount > holdAmount

          return (
            <Button
              key={label}
              variant='outline'
              size='sm'
              className={cn(
                'text-muted-foreground',
                isDisabled && 'cursor-not-allowed opacity-50'
              )}
              onClick={handleQuickAmount.bind(null, percentValues[i])}
              disabled={isDisabled || isLoading}
            >
              {label}
            </Button>
          )
        })}
      </div>
      {selectedMarketTypes === MARKETTYPES.limit && (
        <LimitMarketInput
          selectedWallet={
            selectedWallet ? { chainType: selectedWallet.network } : null
          }
          marketCap={limitMarketCap}
          price={limitPrice}
          onPriceChange={setLimitPrice}
          amount={limitMarketCap}
          onAmountChange={setLimitMarketCap}
          disabled={isLoading}
        />
      )}
      {/* 3. Receive Native Token Amount */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center'>
          <span className='text-muted-foreground text-sm'>Receive</span>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
            </TooltipTrigger>
            <TooltipContent>Amount of native coins</TooltipContent>
          </Tooltip>
        </div>
        <span className='text-primary mt-1 flex items-center gap-1 text-base font-bold'>
          {receiveAmount ? (
            <>
              <MemePrice
                value={receiveAmount}
                symbol=''
                zeroCut={2}
                fontSize={'18'}
              />
              <span className='ml-1'>{nativeTokenName}</span>
            </>
          ) : (
            '0'
          )}
          {nativeTokenIcon && (
            <img
              src={nativeTokenIcon}
              alt={nativeTokenName}
              className='ml-1 inline-block h-5 w-5 align-middle'
            />
          )}
        </span>
      </div>

      {/* 4. Slippage Settings */}
      <div className='flex items-center'>
        <span className='text-muted-foreground text-sm'>Slippage</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
          </TooltipTrigger>
          <TooltipContent>Available slippage</TooltipContent>
        </Tooltip>
      </div>
      <div className='flex w-full items-center gap-2'>
        <Card
          className={cn('w-full px-3 py-1', {
            'border-white/40': isAutoSlippage === true,
          })}
          onClick={() => {
            setIsAutoSlippage(true)
          }}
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
      {/* 5. Sell Button */}
      <Button
        className='mt-4 w-full rounded-lg bg-red-500 bg-gradient-to-t from-[red] to-[red] text-lg text-white hover:bg-red-600 dark:to-[#C74444a6]'
        onClick={handleSubmit}
        disabled={
          isLoading ||
          isAmountExceedHoldAmount ||
          !amount ||
          Number(amount) <= 0 ||
          holdAmount <= 0
        }
      >
        {isLoading ? <Loader2 className='mr-2 size-4 animate-spin' /> : null}
        {selectedMarketTypes === MARKETTYPES.limit ? 'Place Order' : 'SELL'}
      </Button>
      {sellButtonReason && (
        <div className='mt-2 text-center text-sm font-semibold text-red-500'>
          {sellButtonReason}
        </div>
      )}
    </Card>
  )
}
