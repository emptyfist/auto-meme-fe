import { useEffect, useMemo, useRef } from 'react'
import TopHolderIcon from '@/assets/user-stat/top-holder.svg'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { cn } from '@/lib/utils'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { timeAgo, parseISODate } from '@/lib/utils/timeUtils'
import { MemePrice } from '@/components/ui/meme-price'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function TokenPositions() {
  const transactions =
    useTokenStore((state) => state.tokenData?.positionHistory) || []
  const prevTxIdsRef = useRef<string[]>([])

  const filtered = useMemo(() => {
    const seen = new Set()
    const result = transactions.filter((tx) => {
      if (tx.id === 'position_rest_data_id') return true
      if (seen.has(tx.id)) return false
      seen.add(tx.id)
      return true
    })

    return result.sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
  }, [transactions])

  useEffect(() => {
    // filtered.forEach(tx => {
    // });
    prevTxIdsRef.current = filtered.map((tx) => tx.id)
  }, [filtered, transactions])

  const tableData = filtered.filter(
    (tx) => tx.status?.toLowerCase() !== 'failed'
  )
  
  // console.log('=== TokenPositions Debug ===')
  // console.log('transactions.length:', transactions.length)
  // console.log('filtered.length:', filtered.length)
  // console.log('tableData.length:', tableData.length)
  // console.log('failed transactions:', filtered.filter(tx => tx.status?.toLowerCase() === 'failed').length)
  // console.log('unique ids:', new Set(transactions.map(tx => tx.id)).size)
  // console.log('filtered ids:', new Set(filtered.map(tx => tx.id)).size)
  // console.log('tableData ids:', new Set(tableData.map(tx => tx.id)).size)
  // console.log('==========================')
  
  // if (tableData.length === 0) return null

  return (
    <div className='ml-4 flex h-full flex-col'>
      <Table>
        <TableHeader className='bg-background sticky top-0 z-10'>
          <TableRow>
            <TableHead className='w-20'>Age</TableHead>
            <TableHead className='w-20'>Type</TableHead>
            <TableHead className='w-32'>Total USD</TableHead>
            <TableHead className='w-28'>Amount</TableHead>
            <TableHead className='w-28'>Price</TableHead>
            <TableHead className='w-56'>Wallet</TableHead>
            <TableHead className='w-28'>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tableData.map((tx) => (
            <TableRow key={tx.id}>
              <TableCell className='text-muted-foreground w-20 text-left text-xs'>
                {timeAgo(parseISODate(tx.timestamp.toString()) ?? new Date())}
              </TableCell>
              <TableCell className='w-20'>
                <span
                  className={cn(
                    'text-xs',
                    tx.type === 'buy'
                      ? 'text-green-700 dark:text-green-500'
                      : 'text-red-600'
                  )}
                >
                  {tx.type?.toLocaleUpperCase()}
                </span>
              </TableCell>
              <TableCell
                className={cn(
                  'w-32 text-xs',
                  tx.type === 'buy'
                    ? 'text-green-700 dark:text-green-500'
                    : 'text-red-500'
                )}
              >
                $
                <MemePrice
                  value={tx.totalUsd ?? 0}
                  symbol=''
                  zeroCut={2}
                  fontSize={'18'}
                  color={
                    tx.type === 'buy'
                      ? 'text-green-700 dark:text-green-500'
                      : 'text-red-500'
                  }
                />
              </TableCell>
              <TableCell className='text-muted-foreground w-28 text-xs'>
                {formatCompactNumber(tx.tokenAmount, 5)}
              </TableCell>
              <TableCell
                className={cn(
                  'w-28 text-xs',
                  tx.type === 'buy'
                    ? 'text-green-700 dark:text-green-500'
                    : 'text-red-500'
                )}
              >
                $
                <MemePrice
                  value={tx.price ?? 0}
                  symbol=''
                  zeroCut={2}
                  fontSize={'18'}
                  color={
                    tx.type === 'buy'
                      ? 'text-green-700 dark:text-green-500'
                      : 'text-red-500'
                  }
                />
              </TableCell>
              <TableCell className='w-56 text-xs'>
                <div className='text-muted-foreground flex'>
                  {tx.isFirstBuyTx && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className='ml-1 text-xs' title='Pool Contract'>
                          ✨
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>First buy for this token</TooltipContent>
                    </Tooltip>
                  )}
                  {getShortenAddress(tx.walletAddress)}
                  {tx.isTopHolder && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <img
                          src={TopHolderIcon}
                          alt='Top Holder'
                          className='ml-1 size-4 text-green-500'
                        />
                      </TooltipTrigger>
                      <TooltipContent>Top Holder</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </TableCell>
              <TableCell className='w-28'>{tx.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
