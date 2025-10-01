import { useState, useRef, useEffect } from 'react'
import { ChainType } from '@/lib/types/network'
import { Input } from '@/components/ui/input'

export function LimitMarketInput({
  selectedWallet,
  marketCap,
  price,
  onPriceChange,
  amount,
  onAmountChange,
  disabled = false,
}: {
  selectedWallet: { chainType: ChainType } | null
  marketCap: number
  price: number
  onPriceChange: (price: number) => void
  amount: number
  onAmountChange: (amount: number) => void
  disabled?: boolean
}) {
  const initialMarketCap = useRef<number | null>(null)
  const initialPrice = useRef<number | null>(null)
  const tempInput = marketCap
  console.log(tempInput, amount)
  const [localAmount, setLocalAmount] = useState(amount)
  const [localPrice, setLocalPrice] = useState(price)
  const [percent, setPercent] = useState(0) // -100 ~ +100

  useEffect(() => {
    if (initialMarketCap.current === null) {
      initialMarketCap.current = marketCap
      setLocalAmount(marketCap)
    }
    if (initialPrice.current === null) {
      initialPrice.current = price
      setLocalPrice(price)
    }
    // eslint-disable-next-line
  }, [])

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const p = parseFloat(e.target.value)
    setPercent(p)
    const newAmount = Math.round((initialMarketCap.current ?? 0) * (1 + p / 100))
    const newPrice = Number(((initialPrice.current ?? 0) * (1 + p / 100)).toFixed(6))
    setLocalAmount(newAmount)
    setLocalPrice(newPrice)
    onAmountChange(newAmount)
    onPriceChange(newPrice)
  }

  const handlePercentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const p = parseFloat(e.target.value)
    if (isNaN(p)) return
    setPercent(p)
    const newAmount = Math.round((initialMarketCap.current ?? 0) * (1 + p / 100))
    const newPrice = Number(((initialPrice.current ?? 0) * (1 + p / 100)).toFixed(6))
    setLocalAmount(newAmount)
    setLocalPrice(newPrice)
    onAmountChange(newAmount)
    onPriceChange(newPrice)
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAmount = parseInt(e.target.value)
    if (isNaN(newAmount)) return
    setLocalAmount(newAmount)
    const newPercent = ((newAmount - (initialMarketCap.current ?? 0)) / (initialMarketCap.current ?? 1)) * 100
    setPercent(newPercent)
    const newPrice = Number(((initialPrice.current ?? 0) * (1 + newPercent / 100)).toFixed(6))
    setLocalPrice(newPrice)
    onAmountChange(newAmount)
    onPriceChange(newPrice)
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPrice = Number(e.target.value)
    if (isNaN(newPrice)) return
    setLocalPrice(newPrice)
    const newPercent = ((newPrice - (initialPrice.current ?? 0)) / (initialPrice.current ?? 1)) * 100
    setPercent(newPercent)
    const newAmount = Math.round((initialMarketCap.current ?? 0) * (1 + newPercent / 100))
    setLocalAmount(newAmount)
    onPriceChange(newPrice)
    onAmountChange(newAmount)
  }

  return (
    <div className='space-y-2'>
      <span className='text-muted-foreground text-sm'>Market Cap</span>
      {/* Amount Input */}
      <div className='relative mb-2 flex items-center'>
        <Input
          type='number'
          value={localAmount}
          onChange={handleAmountChange}
          className='dark:bg-input/05 mt-1 h-9 w-full [appearance:textfield] pr-12 !text-xl [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          disabled={disabled}
        />
        {selectedWallet && (
          <div className='absolute top-1/2 right-3 flex h-9 -translate-y-1/2 items-center'>
            $
          </div>
        )}
      </div>

      {/* Slider (Progress bar) */}
      <div className='flex justify-between gap-1'>
        <div className='w-2/3'>
          <input
            type='range'
            min='-100'
            max='100'
            value={percent}
            onChange={handleSliderChange}
            className='w-full accent-[#F5B305]'
            disabled={disabled}
          />
          <div className='text-muted-foreground flex items-center justify-between text-xs'>
            <span>-100%</span>
            <span className='font-semibold text-[#F5B305]'>
              {percent.toFixed(0)}%
            </span>
            <span>+100%</span>
          </div>
        </div>

        {/* Manual % Input */}
        <div className='relative flex w-1/4 items-end gap-2'>
          <Input
            type='number'
            value={percent}
            placeholder='%d'
            onChange={handlePercentInputChange}
            className='h-8 text-right text-xs'
            disabled={disabled}
          />
          <span className='text-muted-foreground absolute right-1 -translate-y-1/2 text-xs'>
            %
          </span>
        </div>
      </div>

      <span className='text-muted-foreground text-sm'>Price</span>
      {/* Amount Input */}
      <div className='relative mb-2 flex items-center'>
        <Input
          type='number'
          value={localPrice}
          onChange={handlePriceChange}
          className='dark:bg-input/05 mt-1 h-9 w-full [appearance:textfield] pr-12 !text-xl [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          disabled={disabled}
        />
        {selectedWallet && (
          <div className='absolute top-1/2 right-3 flex h-9 -translate-y-1/2 items-center'>
            $
          </div>
        )}
      </div>
    </div>
  )
}
