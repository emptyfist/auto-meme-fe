import { useState } from 'react'
import { Copy, QrCode } from 'lucide-react'
import QRCode from 'react-qr-code'
import { toast } from 'sonner'
import IconBsc from '@/assets/bsc-logo.svg'
import IconEth from '@/assets/eth-logo.svg'
import IconSol from '@/assets/sol-logo.svg'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'

const tokenIcons = [
  { src: IconSol, alt: 'SOL' },
  { src: IconEth, alt: 'ETH' },
  { src: IconBsc, alt: 'BNB' },
]

export function DepositDialog({
  open,
  onClose,
  evmAddress,
  solAddress,
}: {
  open: boolean
  onClose: () => void
  evmAddress: string
  solAddress: string
}) {
  const [qrType, setQrType] = useState<null | 'evm' | 'sol'>(null)

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    toast.success('Copied!')
  }

  return (
    <Dialog open={open} onOpenChange={onClose} modal={false}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Complete your first deposit</DialogTitle>
        </DialogHeader>
        <div className='space-y-6'>
          <div>
            <div className='mb-2 text-lg font-bold text-purple-400'>
              1. Deposit Primary Tokens into your Accounts
            </div>
            <div className='text-muted-foreground mb-2 text-sm'>
              You can deposit any token on supported networks.
              <br />
              We recommend any of the following 3 tokens, which can be
              immediately used for gas and trading.
            </div>
            <div className='mb-2 flex justify-center gap-20'>
              {tokenIcons.map((icon) => (
                <img
                  key={icon.alt}
                  src={icon.src}
                  alt={icon.alt}
                  className='size-8'
                />
              ))}
            </div>
          </div>
          <div>
            <div className='mb-2 text-lg font-bold text-purple-400'>
              2. Your Accounts
            </div>
            <div className='mb-2'>
              <div className='text-muted-foreground text-xs'>EVM Address</div>
              <div className='flex items-center gap-2'>
                <span className='font-mono text-xs break-all'>
                  {evmAddress}
                </span>
                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => handleCopy(evmAddress)}
                  title='Copy address'
                >
                  <Copy className='size-4' />
                </Button>
                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => setQrType(qrType === 'evm' ? null : 'evm')}
                  title='Show QR'
                >
                  <QrCode className='size-4' />
                </Button>
              </div>
              {qrType === 'evm' && (
                <div className='flex justify-center py-2'>
                  <QRCode value={evmAddress} size={120} />
                </div>
              )}
              <div className='mt-1 flex gap-4'>
                {tokenIcons.map((icon) => (
                  <img
                    key={icon.alt}
                    src={icon.src}
                    alt={icon.alt}
                    className='size-6'
                  />
                ))}
              </div>
            </div>
            <div>
              <div className='text-muted-foreground text-xs'>
                Solana Address
              </div>
              <div className='flex items-center gap-2'>
                <span className='font-mono text-xs break-all'>
                  {solAddress}
                </span>
                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => handleCopy(solAddress)}
                  title='Copy address'
                >
                  <Copy className='size-4' />
                </Button>
                <Button
                  size='icon'
                  variant='ghost'
                  onClick={() => setQrType(qrType === 'sol' ? null : 'sol')}
                  title='Show QR'
                >
                  <QrCode className='size-4' />
                </Button>
              </div>
              {qrType === 'sol' && (
                <div className='flex justify-center py-2'>
                  <QRCode value={solAddress} size={120} />
                </div>
              )}
            </div>
          </div>
        </div>
        <DialogClose asChild>
          <div className='flex w-full justify-center'>
            <Button className='mt-4 w-1/3'>Close</Button>
          </div>
          
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
