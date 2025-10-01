import { useTokenStore } from '@/lib/stores/tokenStore'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useState } from 'react'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'

export function HoldersList() {
  const holders = useTokenStore((state) => state.tokenData?.holders)
  const tokenPrice =
    useTokenStore((state) => state.tokenData?.marketInfo.price) || 0

  if (!holders) return null

  const [copiedId, setCopiedId] = useState<string | null>(null)

  return (
    <div className='ml-4 flex h-full flex-col'>
      <Table>
        <TableHeader className='bg-background sticky top-0 z-10'>
          <TableRow>
            <TableHead className='w-48'>Holder</TableHead>
            <TableHead className='w-32 text-center'>Owned</TableHead>
            <TableHead className='w-36 text-center'>Bought</TableHead>
            <TableHead className='w-36 text-center'>Sold</TableHead>
            <TableHead className='w-28 text-center'>PnL</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {holders.map((holder) => (
            <TableRow key={holder.id}>
              {/* 1. Holder: Avatar, Address, Status */}
              <TableCell className='w-48 text-left text-xs'>
                <div className='flex items-center gap-2'>
                  <Avatar className='size-6 flex-shrink-0'>
                    <AvatarImage src='' alt={holder.address} />
                  </Avatar>
                  <span className='text-muted-foreground font-mono'>
                    {getShortenAddress(holder.address)}
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(holder.address)
                        setCopiedId(holder.address)
                        toast.success('Copied to clipboard!')
                        setTimeout(() => setCopiedId(null), 1000)
                      }}
                      className='ml-2'
                      title='Copy address'
                    >
                      {copiedId === holder.address ? (
                        <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                      ) : (
                        <IconCopy className='text-muted-foreground size-3' />
                      )}
                    </button>
                  </span>
                </div>
              </TableCell>
              {/* 2. Owned: percent + value */}
              <TableCell className='w-32 text-center text-xs'>
                <div className='text-muted-foreground text-[11px]'>
                  ${formatCompactNumber(holder.ownedAmount * tokenPrice, 2)}
                </div>
              </TableCell>
              {/* 3. Bought: usd + amount/txs */}
              <TableCell className='w-36 text-center text-xs'>
                <div>
                  <span className='text-muted-foreground font-semibold'>
                    --
                  </span>
                </div>
                <div className='text-muted-foreground text-[11px]'>
                  --
                  -- TXs
                </div>
              </TableCell>
              {/* 4. Sold: usd + amount/txs */}
              <TableCell className='w-36 text-center text-xs'>
                <div>
                  <span className='text-muted-foreground font-semibold'>
                    --
                  </span>
                </div>
                <div className='text-muted-foreground text-[11px]'>
                  --
                  -- TXs
                </div>
              </TableCell>
              {/* 5. PnL: usd + percent */}
              <TableCell className='w-28 text-center text-xs'>
                <div>
                  --
                </div>
                --
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
