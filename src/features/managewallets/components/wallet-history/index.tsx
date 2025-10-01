import { useWalletStore } from '@/lib/stores/walletStore'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { IPFSImage } from '@/components/ui/ipfs-image'
import { MemePrice } from '@/components/ui/meme-price'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function WalletHistory() {
  const walletHistory = useWalletStore((s) => s.walletData?.history_info)

  if (!walletHistory) return null
  return (
    <div className='flex h-full flex-col overflow-hidden'>
      <div className='h-full overflow-y-auto'>
        <Table>
          <TableHeader className='sticky border-t top-0 z-10'>
            <TableRow>
              <TableHead className='text-muted-foreground px-4'>Token</TableHead>
              <TableHead className='text-muted-foreground'>Network</TableHead>
              <TableHead className='text-muted-foreground text-right'>
                Price
              </TableHead>
              <TableHead className='text-muted-foreground text-right'>
                Amount
              </TableHead>
              <TableHead className='text-muted-foreground'>
                Payment Details
              </TableHead>
              <TableHead className='text-muted-foreground'>Trade</TableHead>
              <TableHead className='text-muted-foreground'>Date/Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {walletHistory.map((item) => (
              <TableRow
                key={item.id}
                className='cursor-pointer'
              >
                <TableCell>
                  <div className='flex items-center gap-2 px-2'>
                    <IPFSImage
                      className='size-10 rounded-full bg-amber-600'
                      src={item.uri}
                      alt={item.network}
                    />
                    {/* <Avatar className='size-8'>
                      <AvatarImage
                        src={getTokenIcon(item.token)}
                        alt={item.token}
                      />
                      <AvatarFallback>
                        {item.token.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar> */}
                    {/* <span className='font-medium'>{item.token}</span> */}
                  </div>
                </TableCell>
                <TableCell>{item.network}</TableCell>

                <TableCell className='text-right'>
                  $
                  <MemePrice
                    value={item.price ?? 0}
                    symbol=''
                    zeroCut={2}
                    fontSize={'18'}
                  />
                  {/* $
                  {item.price.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} */}
                </TableCell>
                <TableCell className='text-right'>
                  {item.amount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 8,
                  })}
                </TableCell>
                <TableCell>{item.payment_detail}</TableCell>
                <TableCell>
                  <Badge
                    className={cn(
                      item.trade_type === 'buy'
                        ? 'text-green-700 dark:text-green-200'
                        : 'text-red-700 dark:text-red-300',
                      'dark:bg-muted w-12 text-xs'
                    )}
                    variant='outline'
                  >
                    {item.trade_type.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(item.time).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
