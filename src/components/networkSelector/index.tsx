'use client'

import { ChevronDown } from 'lucide-react'
import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { ChainType, networkNames } from '@/lib/types/network'
import { getChainIcon } from '@/lib/utils/imgUtils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface NetworkSelectorProps {
  value?: ChainType
  onChange?: (network: ChainType) => void
}

export function NetworkSelector({ value, onChange }: NetworkSelectorProps) {
  const selectedNetwork = useDashboardStore((state) => state.selectedNetwork)
  const switchNetwork = useDashboardStore((state) => state.switchNetwork)

  const currentValue = value ?? selectedNetwork
  const handleNetworkSelect = (network: ChainType) => {
    if (onChange) {
      onChange(network)
    } else {
      switchNetwork(network)
    }
  }

  return (
    <div className='flex items-center justify-center'>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant='ghost' className='h-10 w-32 justify-start'>
            <Avatar className='size-5'>
              <AvatarImage
                src={getChainIcon(currentValue)}
                className='bg-gray-200 dark:bg-gray-700'
              />
              <AvatarFallback />
            </Avatar>
            <span className='ml-2'>{networkNames[currentValue]}</span>
            <ChevronDown className='ml-1 h-4 w-4' />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-32 p-2' align='center' side='top'>
          <div className='space-y-1'>
            {Object.entries(networkNames).map(([networkId, networkName]) => (
              <PopoverClose asChild key={networkId}>
                <Button
                  variant={currentValue === networkId ? 'default' : 'ghost'}
                  className='h-8 w-full justify-start text-sm'
                  onClick={() => handleNetworkSelect(networkId as ChainType)}
                >
                  <Avatar className='size-5'>
                    <AvatarImage
                      src={getChainIcon(networkId as ChainType)}
                      alt={networkName}
                      className='bg-gray-200 dark:bg-gray-700'
                    />
                    <AvatarFallback>
                      {networkName.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  {networkName}
                </Button>
              </PopoverClose>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
