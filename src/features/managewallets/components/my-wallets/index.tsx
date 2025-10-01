'use client'

import { useState, useEffect } from 'react'
import { Search, ChevronDown, ChevronUp, Wallet } from 'lucide-react'
import { useWalletStore } from '@/lib/stores/walletStore'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DepositWallet } from '@/features/managewallets/components/deposit-wallet'
import { ImportWalletDialog } from '@/features/managewallets/components/import-wallet-dialog'
import { WithdrawWallet } from '@/features/managewallets/components/withdraw-wallet'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { InfoIcon } from 'lucide-react'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'
import axios from 'axios'
import { IPFSImage } from '@/components/ui/ipfs-image'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function MyWallets() {
  const getWallets = useWalletStore((s) => s.getWallets)
  const [wallets, setWallets] = useState(getWallets())
  const [search, setSearch] = useState('')
  const [hideZeroBalance, setHideZeroBalance] = useState(false)

  const getWalletKey = (address: string, network: string) => `${address}|${network}`
  const [expandedWallets, setExpandedWallets] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    setWallets(getWallets())
  }, [getWallets])

  // Filter wallets based on search and zero balance toggle
  const filteredWallets = wallets
    .map((wallet) => ({
      ...wallet,
      tokens: wallet.tokens.filter(
        (token) =>
          (search === '' ||
            (token.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (token.network ?? '')
              .toLowerCase()
              .includes(search.toLowerCase())) &&
          (!hideZeroBalance || (token.balance ?? 0) > 0)
      ),
    }))
    .filter((wallet) => wallet.tokens.length > 0)

  // const isSelectedWallet = (address: string) =>
  //   selectedWallets.includes(address)

  const toggleWalletExpansion = (walletAddress: string) => {
    setExpandedWallets((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(walletAddress)) {
        newSet.delete(walletAddress)
      } else {
        newSet.add(walletAddress)
      }
      return newSet
    })
  }

  const isWalletExpanded = (walletAddress: string) =>
    expandedWallets.has(walletAddress)

  const sortedWallets = [...filteredWallets].sort((a, b) => {
    if (a.is_default === b.is_default) return 0
    return a.is_default ? -1 : 1
  })

  return (
    <div className='flex h-full flex-col'>
      {/* Search and Filters */}
      <div className='flex justify-between mb-3'>
        <div className='flex w-1/2 justify-between'>
          <div className='flex items-center space-x-2 px-4'>
            <Label className='text-base font-bold whitespace-nowrap'>
              My Wallet
            </Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon
                  size={16}
                  className='text-muted-foreground cursor-pointer'
                />
              </TooltipTrigger>
              <TooltipContent>
                Manage your wallets and view their balances
              </TooltipContent>
            </Tooltip>
          </div>
          {/* Search and Filter Controls */}
          <div className='flex items-center gap-4'>
            <div className='relative flex-1'>
              <Search className='text-muted-foreground absolute top-2.5 left-2 size-4' />
              <Input
                placeholder='Search by name or address'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='pl-8'
              />
            </div>
            <div className='flex items-center space-x-2'>
              <Switch
                checked={hideZeroBalance}
                onCheckedChange={() => setHideZeroBalance((prev) => !prev)}
              />
              <Label className='text-sm text-muted-foreground whitespace-nowrap'>
                Showing only non-zero balance wallet
              </Label>
            </div>
          </div>
        </div>
        

        {/* Action Buttons */}
        <div className='flex items-center space-x-2 px-4'>
          <ImportWalletDialog />
          <Button
            variant='default'
            className='bg-gray-200 dark:bg-muted text-muted-foreground dark:text-white transition-all duration-300'
            onClick={async () => {
              const user_id = localStorage.getItem('user_id')
              if (!user_id) {
                toast.error('User ID not found.')
                return
              }
              try {
                const res = await axios.post(BASE_URL + '/wallets/create', { user_id })
                toast.success(res.data?.message || 'The trade has been successfully submitted.')
              } catch (err: any) {
                toast.error(err?.response?.data?.message || 'Failed to create wallet.')
              }
            }}
          >
            <Wallet className='mr-2 size-4' />
            Create Wallet
          </Button>
        </div>
      </div>

      <Separator />

      {/* Wallets Table */}
      <div className='flex-1 overflow-hidden'>
        <div className='h-full overflow-y-auto'>
          <Table>
            <TableHeader className='sticky top-0 z-10'>
              <TableRow>
                <TableHead className='text-muted-foreground px-4'>Wallet</TableHead>
                <TableHead className='text-muted-foreground'>
                  Token Name
                </TableHead>
                <TableHead className='text-muted-foreground'>Balance</TableHead>
                <TableHead className='text-muted-foreground w-32'>
                  Deposit/Transfer
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedWallets.map((wallet) => {
                const isExpanded = isWalletExpanded(wallet.address)
                const visibleTokens = isExpanded
                  ? wallet.tokens
                  : wallet.tokens.slice(0, 1)
                return visibleTokens.map((token, tokenIndex) => (
                  <TableRow
                    key={`${wallet.id}-${token.address || token.symbol}`}
                  >
                    {tokenIndex === 0 && (
                      <>
                        <TableCell
                          rowSpan={isExpanded ? wallet.tokens.length : 1}
                        >
                          <div className='flex items-center gap-2 px-3'>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Checkbox
                                  checked={wallet.is_default}
                                  id={getWalletKey(wallet.address, wallet.network)}
                                  onCheckedChange={async (checked) => {
                                    if (wallet.is_default) {
                                      return
                                    }
                                    if (checked) {
                                      const user_id = localStorage.getItem('user_id')
                                      try {
                                        const res = await axios.post(BASE_URL + '/wallets/makedefault', {
                                          user_id,
                                          wallet_address: wallet.address,
                                          network: wallet.network,
                                        })
                                        if (res.data.success) {
                                          toast.success(res.data.message || 'Wallet set as default successfully')
                                          setWallets(prev => prev.map(w =>
                                            w.network === wallet.network
                                              ? { ...w, is_default: w.address === wallet.address }
                                              : w
                                          ))
                                          const store = useWalletStore.getState()
                                          if (typeof (store as any).fetchWallets === 'function') {
                                            await (store as any).fetchWallets()
                                          }
                                        } else {
                                          toast.error(res.data.message || 'Failed to set default wallet')
                                        }
                                      } catch (e) {
                                        toast.error('Failed to set default wallet')
                                      }
                                    }
                                  }}
                                />
                              </TooltipTrigger>
                              <TooltipContent>
                                Selecting this will set as your default wallet.
                              </TooltipContent>
                            </Tooltip>
                            <Label
                              htmlFor={getWalletKey(wallet.address, wallet.network)}
                              className='cursor-pointer text-sm whitespace-nowrap'
                            >
                              {getShortenAddress(wallet.address)}
                              <button
                                onClick={async () => {
                                  await navigator.clipboard.writeText(wallet.address)
                                  setCopiedId(wallet.address)
                                  toast.success('Copied to clipboard!')
                                  setTimeout(() => setCopiedId(null), 1000)
                                }}
                                className='ml-2'
                                title='Copy address'
                              >
                                {copiedId === wallet.address ? (
                                  <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                                ) : (
                                  <IconCopy className='text-muted-foreground size-3' />
                                )}
                              </button>
                            </Label>
                            {wallet.tokens.length > 1 && (
                              <Button
                                variant='ghost'
                                size='sm'
                                onClick={() =>
                                  toggleWalletExpansion(wallet.address)
                                }
                                className='h-6 w-6 p-0'
                              >
                                {isExpanded ? (
                                  <ChevronUp className='h-4 w-4' />
                                ) : (
                                  <ChevronDown className='h-4 w-4' />
                                )}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </>
                    )}
                    <TableCell className='flex items-center gap-4'>
                      <div className='relative size-10'>
                        {
                          ((token.network?.toLocaleLowerCase() === 'sol' || token.network?.toLocaleLowerCase() === 'solana') && token.address !== undefined) ? (
                            <IPFSImage
                              className='size-10 rounded-full bg-amber-600'
                              src={token.uri ?? ''}
                              alt={token.name ?? 'unknown token'}
                            />
                          ) : ( 
                          <Avatar className='size-10'>
                            <AvatarImage
                              src={token.logo ?? ''} // undefined/null
                              alt={token.symbol ?? 'unknown token'}
                              className='bg-gray-200 dark:bg-white'
                            />
                            <AvatarFallback>
                              {token.symbol?.slice(0, 2).toUpperCase() || '??'}
                            </AvatarFallback>
                          </Avatar>
                        )
                        }
                        <img
                          className='absolute -right-1 bottom-0 size-4 rounded-full bg-gray-200 dark:bg-white'
                          src={
                            wallet.network
                              ? getChainIcon(wallet.network)
                              : '/icons/unknown-network.png'
                          }
                          alt={token.network ?? 'unknown network'}
                        />
                      </div>
                      <span className='font-medium'>{token.name}</span>
                      <span className='text-muted-foreground text-sm'>
                        {token.symbol}
                      </span>
                      {token.address ? (
                        <span className='text-muted-foreground text-sm flex items-center'>
                          {getShortenAddress(token.address)}
                          <button
                            onClick={async () => {
                              await navigator.clipboard.writeText(token.address ?? '')
                              setCopiedId(token.address ?? '')
                              toast.success('Copied to clipboard!')
                              setTimeout(() => setCopiedId(null), 1000)
                            }}
                            className='ml-2'
                            title='Copy address'
                          >
                            {copiedId === token.address ? (
                              <IconCheck className='size-3 text-green-700 dark:text-green-500' />
                            ) : (
                              <IconCopy className='text-muted-foreground size-3' />
                            )}
                          </button>
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      {formatCompactNumber(token.balance ?? 0, 4)}
                    </TableCell>
                    <TableCell>
                      <div className='flex items-center space-x-2 px-2'>
                        {tokenIndex === 0 && (
                          <>
                            <DepositWallet
                              address={wallet.address}
                              network={wallet.network}
                              balance={token.balance ?? 0}
                            />
                            <WithdrawWallet
                              address={wallet.address}
                              network={wallet.network}
                              balance={token.balance ?? 0}
                            />
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
