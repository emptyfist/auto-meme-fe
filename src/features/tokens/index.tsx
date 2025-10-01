import { useEffect } from 'react'
import { useParams } from '@tanstack/react-router'
import { subscriptionManager } from '@/lib/stores/subscriptionManager'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { useWalletsSWR } from '@/lib/swr/wallets'
import { Main } from '@/components/layout/main'
import { LeftPanel } from '@/features/tokens/components/left-panel'
import { TokenChart } from '@/features/tokens/components/middle-panel/chart-panel'
import { TransactionPanel } from '@/features/tokens/components/middle-panel/transaction-panel'
import { TradePanel } from '@/features/tokens/components/right-panel'
import { TokenSummaryBar } from '@/features/tokens/components/summary-panel'

export default function TokensPage() {
  const { chainName, refererAndTokenId } = useParams({
    from: '/_authenticated/tokens/$chainName/$refererAndTokenId',
  })

  // const [_, tokenAddress] = refererAndTokenId.split('_')
  const tokenAddress = refererAndTokenId
  const wsSubscribe = useTokenStore((s) => s.subscribe)
  const wsUnsubscribe = useTokenStore((s) => s.unsubscribe)
  const isLoading = useTokenStore((s) => s.isLoading)
  useEffect(() => {
    const initializeToken = async () => {
      if (chainName && tokenAddress) {
        await wsSubscribe(chainName, tokenAddress)
      }
    }

    initializeToken()

    return () => {
      wsUnsubscribe()
      subscriptionManager.disconnectByCategory('token-detail')
    }
  }, [chainName, tokenAddress])

  useWalletsSWR()

  return (
    <Main className='flex min-h-0 flex-1 flex-col p-0'>
      <div className='bg-border border-t'></div>

      {isLoading ? (
        <div className='flex min-h-0 flex-1 items-center justify-center'>
          <div className='text-lg'>Loading...</div>
        </div>
      ) : (
        <div className='flex min-h-0 flex-1 gap-3 p-6'>
          <div className='flex min-h-0 w-4/5 flex-col'>
            <div className='flex min-h-0 flex-1 gap-3'>
              <div className='border:bg-border w-1/4 flex-shrink-0 overflow-y-scroll rounded-2xl border bg-gradient-to-b from-transparent to-[#171b2704] dark:to-[#161616a6]'>
                <LeftPanel />
              </div>

              <div className='flex min-h-0 w-3/4 flex-col rounded-2xl border'>
                <TokenSummaryBar />

                <div className='border:bg-border h-4/7 overflow-hidden border-b'>
                  <TokenChart />
                </div>
                <div className='flex h-3/7 min-h-0 flex-col'>
                  <TransactionPanel />
                </div>
              </div>
            </div>
          </div>

          <div className='flex min-h-0 w-1/5 flex-col rounded-2xl border bg-gradient-to-b from-transparent to-[#171b2704] p-4 dark:to-[#161616a6]'>
            <div className='min-h-0 flex-1 overflow-y-auto'>
              <TradePanel />
            </div>
          </div>
        </div>
      )}
    </Main>
  )
}
