'use client'

import { ChainType } from '@/lib/types/network'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { NetworkSelector } from '@/components/networkSelector'
import axios from 'axios'
import { toast } from 'sonner'
// import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { useState } from 'react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

interface WithdrawWalletProps {
  address: string
  network: ChainType
  balance: number
}

export function WithdrawWallet({
  address,
  network,
  balance,
}: WithdrawWalletProps) {
  const [amount, setAmount] = useState('')
  const [dstAddress, setDstAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [dstNetwork, setDstNetwork] = useState<ChainType>(network)
  const handleWithdraw = async () => {
    const user_id = localStorage.getItem('user_id')
    if (!user_id) {
      toast.error('User ID not found.')
      return
    }
    if (!amount || !dstNetwork || !dstAddress) {
      toast.error('Please enter all required fields.')
      return
    }
    
    if (dstNetwork === ChainType.CHAIN_ALL) {
      toast.error('Please select a specific network.')
      return
    }
    
    const transferAmount = Number(amount)
    if (isNaN(transferAmount) || transferAmount <= 0) {
      toast.error('Please enter a valid amount.')
      return
    }
    
    let requiredBalance = transferAmount
    if (dstNetwork === ChainType.CHAIN_SOLANA) {
      requiredBalance = transferAmount + 0.001 // SOL fee
    }
    
    if (requiredBalance > balance) {
      toast.error(`Insufficient balance. Required: ${requiredBalance.toFixed(4)}, Available: ${balance.toFixed(4)}`)
      return
    }
    
    // 3. Destination address check
    if (!dstAddress.trim()) {
      toast.error('Please enter destination address.')
      return
    }
    
    setLoading(true)
    try {
      const res = await axios.post(BASE_URL + '/wallets/transfer', {
        src_network: network,
        src_address: address,
        dst_network: dstNetwork,
        dst_address: dstAddress,
        amount: transferAmount,
      })
      toast.success(res.data?.message || 'Transfer successful.')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to transfer.')
    } finally {
      setLoading(false)
    }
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
          className='bg-gray-200 text-muted-foreground transition-all duration-300 dark:bg-muted dark:text-white'
        >
          Transfer
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='z-50 w-[300px] rounded-2xl bg-black/80 p-6 text-white backdrop-blur-sm sm:w-[335px]'
        side='bottom'
        align='center'
        style={{ maxHeight: '80vh', overflowY: 'auto' }}
      >
        <div className='mb-2'>
          <h2 className='mb-1 text-lg font-semibold'>Transfer</h2>
        </div>
        <div className='mt-4 flex items-center justify-between text-sm'>
          <div className='flex items-center gap-2' id='src_network'>
            <span>{getNetworkLabel(network)}</span>
          </div>
          <span className='text-muted-foreground flex gap-2'>
            Balance:{' '}
            <span className='dark:text-primary text-white'>
              {formatCompactNumber(balance ?? 0, 4)}{' '}
            </span>
            <Avatar className='size-5'>
              <AvatarImage src={getChainIcon(network)} />
              <AvatarFallback>{network.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </span>
        </div>
        <div className='mt-8 grid gap-3'>
          <Label htmlFor='amount'>Transfer Amount</Label>
          <Input id='amount' placeholder='Enter transfer amount.' value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <div className='mt-2 flex gap-3'>
          <Label htmlFor='tar_network' id='tar_network'>Target network</Label>
          <NetworkSelector value={dstNetwork} onChange={setDstNetwork} />
        </div>
        <div className='mt-2 grid gap-3'>
          <Label htmlFor='dst_address'>Target address</Label>
          <Input id='dst_address' placeholder='Enter wallet address.' value={dstAddress} onChange={e => setDstAddress(e.target.value)} />
        </div>
        <Button className='mt-6 w-full' onClick={handleWithdraw} disabled={loading}>
          {loading ? 'Transferring...' : `Transfer ${network}`}
        </Button>
      </PopoverContent>
    </Popover>
  )
}
