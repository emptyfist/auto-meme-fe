import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useWalletStore } from '@/lib/stores/walletStore'
import { useMemo } from 'react'

export function PnLChart() {
  const walletHistory = useWalletStore((s) => s.walletData?.history_info) ?? []

  const pnlChartData = useMemo(() => {
    if (!walletHistory.length) return []
    const dailyMap = new Map<string, number>()
    walletHistory.forEach(tx => {
      const date = tx.time.slice(0, 10)
      const payment = parseFloat((tx.price * tx.amount).toString())
      if (!dailyMap.has(date)) dailyMap.set(date, 0)
      if (tx.trade_type === 'buy') {
        dailyMap.set(date, dailyMap.get(date)! - payment)
      } else if (tx.trade_type === 'sell') {
        dailyMap.set(date, dailyMap.get(date)! + payment)
      }
    })
    let cumulative = 0
    return Array.from(dailyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, change]) => {
        cumulative += change
        return { date, pnl: cumulative }
      })
  }, [walletHistory])

  if (!pnlChartData.length) return null

  return (
    <div className='h-[260px] w-full'>
      <ResponsiveContainer width='100%' height='100%'>
        <AreaChart
          data={pnlChartData}
          margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id='pnlGradient' x1='0' y1='0' x2='0' y2='1'>
              <stop offset='5%' stopColor='#22c55e' stopOpacity={0.3} />
              <stop offset='95%' stopColor='#22c55e' stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey='date'
            stroke='#888888'
            fontSize={12}
            tickLine={true}
            axisLine={true}
          />
          <YAxis
            stroke='#888888'
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}$`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className='bg-background rounded-lg border p-2 shadow-sm'>
                    <div className='grid grid-cols-2 gap-2'>
                      <div className='flex flex-col'>
                        <span className='text-muted-foreground text-[0.70rem] uppercase'>
                          Date
                        </span>
                        <span className='font-bold'>
                          {payload[0].payload.date}
                        </span>
                      </div>
                      <div className='flex flex-col'>
                        <span className='text-muted-foreground text-[0.70rem] uppercase'>
                          PnL
                        </span>
                        <span className='font-bold text-green-500'>
                          {payload[0].value} $
                        </span>
                      </div>
                    </div>
                  </div>
                )
              }
              return null
            }}
          />
          <Area
            type='monotone'
            dataKey='pnl'
            stroke='#22c55e'
            fill='url(#pnlGradient)'
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
