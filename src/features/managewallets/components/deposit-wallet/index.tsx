'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import QRCode from 'react-qr-code'
import { ChainType } from '@/lib/types/network'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DepositWalletProps {
  address: string
  network: ChainType
  balance: number
}

export function DepositWallet({
  address,
  network,
  balance,
}: DepositWalletProps) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getNetworkLabel = (network: ChainType) => {
    switch (network.toLocaleLowerCase()) {
      case ChainType.CHAIN_SOLANA.toLocaleLowerCase():
        return 'Solana'
      case ChainType.CHAIN_ETHEREUM.toLocaleLowerCase():
        return 'Ethereum'
      case ChainType.CHAIN_BINANCE.toLocaleLowerCase():
        return 'Binance'
      default:
        return 'Unknown'
    }
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant='default'
          className='bg-gray-200 dark:bg-muted text-muted-foreground transition-all duration-300 dark:text-white'
        >
          Deposit
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='z-50 w-[300px] rounded-2xl bg-black/80 p-6 text-white backdrop-blur-sm sm:w-[335px]'
        side='bottom'
        align='center'
        style={{ maxHeight: '80vh', overflowY: 'auto' }}
      >
        <div className='mb-2'>
          <h2 className='mb-1 text-lg font-semibold'>Exchange</h2>
          <p className='text-muted-foreground text-sm'>
            Deposit crypto via {getNetworkLabel(network)} network
          </p>
        </div>
        <div className='mt-4 flex items-center justify-between text-sm'>
          <div className='flex items-center gap-2'>
            <span>{getNetworkLabel(network)}</span>
          </div>
          <span className='text-muted-foreground flex gap-2'>
            Balance:{' '}
            <span className='dark:text-primary text-white'>
              {formatCompactNumber(balance ?? 0, 2)}{' '}
            </span>
            <Avatar className='size-5'>
              <AvatarImage src={getChainIcon(network)} />
              <AvatarFallback>{network.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </span>
        </div>

        <p className='text-muted-foreground mt-2 text-sm'>
          Only deposit via the {getNetworkLabel(network)} network to this
          address.
        </p>

        <div className='bg-muted/30 mt-4 flex flex-col items-center gap-3 rounded-lg border p-4'>
          <QRCode
            value={address}
            size={128}
            bgColor='transparent'
            fgColor='white'
          />
          <p className='text-center text-sm break-all'>{address}</p>
          <Button
            variant='ghost'
            size='sm'
            onClick={handleCopy}
            className='flex items-center gap-1 text-sm'
          >
            {copied ? (
              <Check className='h-4 w-4' />
            ) : (
              <Copy className='h-4 w-4' />
            )}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>

        <p className='text-muted-foreground mt-4 text-center text-xs'>
          Don't have any {getNetworkLabel(network)}?{' '}
          <a
            href='https://www.coinbase.com'
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary underline'
          >
            Buy through Coinbase.
          </a>
        </p>

        <Button className='mt-4 w-full' onClick={handleCopy}>
          Copy Address
        </Button>
      </PopoverContent>
    </Popover>
  )
}
