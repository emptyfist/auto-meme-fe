import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BuyTradePanel } from '@/features/tokens/components/right-panel/buy-trade-panel'
import { SellTradePanel } from '@/features/tokens/components/right-panel/sell-trade-panel'

export function TradePanel() {
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy')

  return (
    <div className='flex flex-col'>
      {/* 1. Buy/Sell Tabs */}
      <Tabs
        value={tradeType}
        onValueChange={(value) => setTradeType(value as 'buy' | 'sell')}
        className='w-full'
      >
        <TabsList className='h-10 w-full border bg-transparent'>
          <TabsTrigger className='border-0' value='buy'>
            <p
              className={
                tradeType === 'buy' ? 'text-green-600' : 'text-muted-foreground'
              }
            >
              Buy
            </p>
          </TabsTrigger>
          <TabsTrigger className='border-0' value='sell'>
            <p
              className={
                tradeType === 'sell' ? 'text-red-400' : 'text-muted-foreground'
              }
            >
              Sell
            </p>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className='h-2' />
      {tradeType === 'buy' ? <BuyTradePanel /> : <SellTradePanel />}
    </div>
  )
}
