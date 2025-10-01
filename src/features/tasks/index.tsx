import { useState, useEffect } from 'react'
import { TrendingUp } from 'lucide-react'
import IconCompleting from '@/assets/icon_completing.png'
import IconMigrated from '@/assets/icon_migrated.png'
import IconNewly from '@/assets/icon_newly.png'
import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { useDepositDialogStore } from '@/lib/stores/depositDialogStore'
import { TokenStatus } from '@/lib/types/dashboard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DepositDialog } from '@/components/deposit-dialog'
import { Main } from '@/components/layout/main'
import { QuickBuyPanel } from '@/components/quickBuy/quick-buy-input'
import { WalletSelector } from '@/components/wallet-selector'
import { TabContent } from '@/features/tasks/components/tab-content'
import { ChainType } from '@/lib/types/network'

export default function Tasks() {
  const [activeTab, setActiveTab] = useState('allview')
  const [accessToken, setAccessToken] = useState(() =>
    localStorage.getItem('access_token')
  )
  const subscribe = useDashboardStore((state) => state.subscribe)
  const unsubscribe = useDashboardStore((s) => s.unsubscribe)
  const { open, evmAddress, solAddress, hide } = useDepositDialogStore()
  const selectedNetwork = useDashboardStore((state) => state.selectedNetwork)

  useEffect(() => {
    const syncAccessToken = () =>
      setAccessToken(localStorage.getItem('access_token'))
    window.addEventListener('storage', syncAccessToken)
    window.addEventListener('access_token_changed', syncAccessToken)
    subscribe('dashboard')
    return () => {
      window.removeEventListener('storage', syncAccessToken)
      window.removeEventListener('access_token_changed', syncAccessToken)
      unsubscribe('dashboard')
    }
  }, [])

  return (
    <>
      <Main className='flex min-h-0 flex-1 px-10'>
        <Tabs
          className='flex min-h-0 flex-1'
          orientation='vertical'
          defaultValue='allview'
          value={activeTab}
          onValueChange={setActiveTab}
        >
          <div className='px-4'>
            <div className='flex w-full justify-between overflow-x-auto'>
              <TabsList className='border'>
                <TabsTrigger value='allview'>All View</TabsTrigger>
                {selectedNetwork !== ChainType.CHAIN_ETHEREUM && (
                  <>
                    <TabsTrigger value='newcreated'>Newly Created</TabsTrigger>
                    <TabsTrigger value='completing'>Completing</TabsTrigger>
                    <TabsTrigger value='migrated'>Migrated</TabsTrigger>
                  </>
                )}
              </TabsList>
              <div className='my-4 flex items-end justify-between gap-4 sm:my-0 sm:items-center'>
                {accessToken && <WalletSelector />}
                <QuickBuyPanel />
              </div>
            </div>
          </div>
          <TabsContent
            value='allview'
            className='flex min-h-0 w-full flex-1 overflow-hidden'
          >
            <div className='flex min-h-0 w-full flex-1 gap-6 px-2'>
              <TabContent
                title='Newly Created'
                viewMode='grid'
                icon={
                  <Avatar className='size-9 shadow-2xl shadow-[yellow]'>
                    <AvatarImage src={IconNewly} alt='Completing' />
                    <AvatarFallback></AvatarFallback>
                  </Avatar>
                }
                tokenStatus={TokenStatus.TOKEN_STATUS_NEW_CREATED}
                className='gradient-card-newly'
              />
              {selectedNetwork !== ChainType.CHAIN_ETHEREUM && (
                <TabContent
                  title='Completing'
                  viewMode='grid'
                  icon={
                    <Avatar className='size-9'>
                      <AvatarImage src={IconCompleting} alt='Completing' />
                      <AvatarFallback></AvatarFallback>
                    </Avatar>
                  }
                  tokenStatus={TokenStatus.TOKEN_STATUS_COMPLETING}
                  className='gradient-card-completing'
                />
              )}
              {selectedNetwork !== ChainType.CHAIN_ETHEREUM && (
                <TabContent
                  title='Migrated'
                  viewMode='grid'
                  icon={
                    <Avatar className='size-9'>
                      <AvatarImage src={IconMigrated} alt='Completing' />
                      <AvatarFallback></AvatarFallback>
                    </Avatar>
                  }
                  tokenStatus={TokenStatus.TOKEN_STATUS_MIGRATED}
                  className='gradient-card-migrated'
                />
              )}
            </div>
          </TabsContent>
          <TabsContent
            value='newcreated'
            className='flex min-h-0 w-full flex-1 overflow-hidden'
          >
            <div className='flex min-h-0 w-full flex-1 space-y-6 p-2'>
              <TabContent
                title='Newly Created'
                icon={<TrendingUp className='h-4 w-4 text-green-400' />}
                tokenStatus={TokenStatus.TOKEN_STATUS_NEW_CREATED}
              />
            </div>
          </TabsContent>

          <TabsContent
            value='completing'
            className='flex min-h-0 w-full flex-1 overflow-hidden'
          >
            <div className='flex min-h-0 w-full flex-1 space-y-6 p-2'>
              {selectedNetwork !== ChainType.CHAIN_ETHEREUM && (
                <TabContent
                  title='Completing'
                  icon={<div className='h-2 w-2 rounded-full bg-orange-400' />}
                  tokenStatus={TokenStatus.TOKEN_STATUS_COMPLETING}
                />
              )}
            </div>
          </TabsContent>

          <TabsContent
            value='migrated'
            className='flex min-h-0 w-full flex-1 overflow-hidden'
          >
            <div className='flex min-h-0 w-full flex-1 space-y-6 p-2'>
              {selectedNetwork !== ChainType.CHAIN_ETHEREUM && (
                <TabContent
                  title='Migrated'
                  icon={<div className='h-2 w-2 rounded-full bg-green-400' />}
                  tokenStatus={TokenStatus.TOKEN_STATUS_MIGRATED}
                />
              )}
            </div>
          </TabsContent>
        </Tabs>
      </Main>
      <DepositDialog
        open={open}
        onClose={hide}
        evmAddress={evmAddress}
        solAddress={solAddress}
      />
    </>
  )
}
