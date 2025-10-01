'use client'

import { useState } from 'react'
import { Import } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { NetworkSelector } from '@/components/networkSelector'
import axios from 'axios'
import { toast } from 'sonner'
// import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { ChainType } from '@/lib/types/network'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function ImportWalletDialog() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen} modal={false}>
      <DialogTrigger asChild>
        <Button
          variant='default'
          className='text-muted-foreground dark:text-white transition-all duration-300 bg-gray-200 dark:bg-muted'
        >
          <Import className='mr-2 size-4' />
          Import
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>Import Wallet</DialogTitle>
          <DialogDescription>
            To protect the security of your private key, wallets that you import
            manually will not be allowed to export private keys. Make sure to
            handle private keys in a safe environment.
          </DialogDescription>
        </DialogHeader>
        <ImportWalletForm />
      </DialogContent>
    </Dialog>
  )
}

function ImportWalletForm({ className }: React.ComponentProps<'form'>) {
  const [network, setNetwork] = useState<ChainType>(ChainType.CHAIN_ETHEREUM)
  const [privateKey, setPrivateKey] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const user_id = localStorage.getItem('user_id')
    if (!user_id) {
      toast.error('User ID not found.')
      return
    }
    if (!network || !privateKey) {
      toast.error('Please enter both the network and private key.')
      return
    }
    setLoading(true)
    try {
      const res = await axios.post(BASE_URL + '/wallets/import', {
        user_id,
        network,
        private: privateKey,
      })
      toast.success(res.data?.message || 'Wallet imported successfully.')
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to import wallet.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className={cn('grid items-start gap-6', className)} onSubmit={handleSubmit}>
      <div className='flex gap-3'>
        <Label htmlFor='walletnetwork'>Chain</Label>
        <NetworkSelector value={network} onChange={setNetwork} />
      </div>
      <div className='grid gap-3'>
        <Label htmlFor='walletname'>Wallet Name</Label>
        <Input id='walletname' placeholder='Input new wallet name.' />
      </div>
      <div className='grid gap-3'>
        <Label htmlFor='privatekey'>Private Key</Label>
        <Textarea
          placeholder='Please enter your private key, only one wallet address can be imported at one time'
          className='resize-none'
          id='private'
          value={privateKey}
          onChange={e => setPrivateKey(e.target.value)}
        />
      </div>
      <Button type='submit' disabled={loading}>{loading ? 'Importing...' : 'Import'}</Button>
    </form>
  )
}
