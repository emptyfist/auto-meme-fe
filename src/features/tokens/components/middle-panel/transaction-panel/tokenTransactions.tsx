import { useState } from 'react'
import { IconCopy, IconCheck, IconSend } from '@tabler/icons-react'
import { toast } from 'sonner'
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

function getTxExplorerUrl(network: string, txHash: string) {
  switch (network?.toLowerCase()) {
    case 'bsc':
    case 'binance':
    case 'binancesmartchain':
      return `https://bscscan.com/tx/${txHash}`
    case 'eth':
    case 'ethereum':
      return `https://etherscan.io/tx/${txHash}`
    case 'sol':
    case 'solana':
      return `https://solscan.io/tx/${txHash}`
    default:
      return `https://solscan.io/tx/${txHash}` // fallback
  }
}

export function TokenTransactions() {
  const transactions = useTokenStore((state) => state.tokenData?.txHistory)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  if (!transactions) return null
  return (
    <div className='ml-4 flex h-full flex-col'>
      <Table>
        <TableHeader className='bg-background sticky top-0 z-10'>
          <TableRow>
            <TableHead className='text-muted-foreground w-20'>Age</TableHead>
            <TableHead className='text-muted-foreground w-20'>Type</TableHead>
            <TableHead className='text-muted-foreground w-32'>
              Total USD
            </TableHead>
            <TableHead className='text-muted-foreground w-28'>Amount</TableHead>
            <TableHead className='text-muted-foreground w-28'>Price</TableHead>
            <TableHead className='text-muted-foreground w-56'>Wallet</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow>
              <TableCell className='w-20 text-left text-xs'>
                {timeAgo(parseISODate(tx.timestamp.toString()) ?? new Date())}
              </TableCell>
              <TableCell className='w-20'>
                <span
                  className={cn(
                    'text-xs',
                    tx.type === 'buy' ? 'text-[#3C8D59]' : 'text-[#C74444]'
                  )}
                >
                  {tx.type?.toLocaleUpperCase()}
                </span>
              </TableCell>
              <TableCell
                className={cn(
                  'w-32 text-xs',
                  tx.type === 'buy' ? 'text-[#3C8D59]' : 'text-[#C74444]'
                )}
              >
                $
                <MemePrice
                  value={tx.totalUsd ?? 0}
                  symbol=''
                  zeroCut={2}
                  fontSize={'18'}
                  color={
                    tx.type === 'buy' ? 'text-[#3C8D59]' : 'text-[#C74444]'
                  }
                />
              </TableCell>
              <TableCell className='w-28 text-xs'>
                {formatCompactNumber(tx.tokenAmount, 2)}
              </TableCell>
              <TableCell
                className={cn(
                  'w-28 text-xs',
                  tx.type === 'buy' ? 'text-[#3C8D59]' : 'text-[#C74444]'
                )}
              >
                $
                <MemePrice
                  value={tx.price ?? 0}
                  symbol=''
                  zeroCut={2}
                  fontSize={'18'}
                  color={
                    tx.type === 'buy' ? 'text-[#3C8D59]' : 'text-[#C74444]'
                  }
                />
              </TableCell>
              <TableCell className='w-56 text-xs'>
                <div className='flex items-center'>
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
                  <button
                    onClick={async () => {
                      await navigator.clipboard.writeText(tx.walletAddress)
                      setCopiedId(tx.walletAddress)
                      toast.success('Copied to clipboard!')
                      setTimeout(() => setCopiedId(null), 1000)
                    }}
                    className='ml-2'
                    title='Copy address'
                  >
                    {copiedId === tx.walletAddress ? (
                      <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                    ) : (
                      <IconCopy className='text-muted-foreground size-3' />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      const txHash = tx?.id
                      if (txHash) {
                        window.open(getTxExplorerUrl(tx.network, txHash), '_blank')
                      }
                    }}
                  >
                    <IconSend className='size-3 ml-1 text-muted-foreground' />
                  </button>
                  {tx.isTopHolder && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <img
                          src={TopHolderIcon}
                          alt='Top Holder'
                          className='ml-1 size-4 text-[#3C8D59]'
                        />
                      </TooltipTrigger>
                      <TooltipContent>Top Holder</TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
