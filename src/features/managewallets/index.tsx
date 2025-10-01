import { InfoIcon } from 'lucide-react'
import { useWalletsSWR } from '@/lib/swr/wallets'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Main } from '@/components/layout/main'
import { MyWallets } from '@/features/managewallets/components/my-wallets'
import { PnLChart } from '@/features/managewallets/components/pnl-chart'
import { ReferralInfo } from '@/features/managewallets/components/referal-info'
import { WalletHistory } from '@/features/managewallets/components/wallet-history'

export default function ManageWallets() {
  useWalletsSWR()

  return (
    <Main className='flex-1 overflow-hidden px-10'>
      <div className='flex h-full gap-4'>
        {/* Left Panel */}
        <div className='flex h-full w-3/5 flex-col gap-4'>
          {/* My Wallets */}
          <Card className='flex h-1/2 w-full flex-col py-4 overflow-hidden bg-gradient-to-t from-transparent to-[#16161606] dark:to-[#161616f6]'>
            <CardContent className='overflow-hidden px-0'>
              <MyWallets />
            </CardContent>
          </Card>

          {/* Wallet History */}
          <Card className='flex h-1/2 w-full flex-col overflow-hidden bg-gradient-to-t from-transparent to-[#16161606] dark:to-[#161616f6]'>
            <CardHeader className='x-4 flex px-4'>
              <CardTitle>Trading History</CardTitle>
              <CardDescription>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InfoIcon
                      size={16}
                      className='text-muted-foreground cursor-pointer'
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    Recent wallet activities and transactions
                  </TooltipContent>
                </Tooltip>
              </CardDescription>
            </CardHeader>
            <CardContent className='flex-1 overflow-hidden px-0'>
              <WalletHistory />
            </CardContent>
          </Card>
        </div>

        {/* Right Panel */}
        <div className='flex h-full w-2/5 flex-col gap-4'>
          {/* Referral Info */}
          <Card className='flex h-1/2 w-full flex-col gap-4 overflow-hidden bg-gradient-to-t from-transparent to-[#16161606] dark:to-[#161616f6]'>
            {/* <CardHeader className='x-4 flex px-4'>
              <CardTitle>Referral Info</CardTitle>
              <CardDescription>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InfoIcon
                      size={16}
                      className='text-muted-foreground cursor-pointer'
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    Track your referral earnings and statistics
                  </TooltipContent>
                </Tooltip>
              </CardDescription>
            </CardHeader> */}
            <CardContent className='flex-1 overflow-hidden px-4'>
              <ReferralInfo />
            </CardContent>
          </Card>

          {/* PnL Chart */}
          <Card className='flex h-1/2 w-full flex-col overflow-hidden bg-gradient-to-t from-transparent to-[#16161606] dark:to-[#161616f6]'>
            <CardHeader className='x-4 flex px-4'>
              <CardTitle>PnL Chart</CardTitle>
              <CardDescription>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InfoIcon
                      size={16}
                      className='text-muted-foreground cursor-pointer'
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    Profit and Loss analysis over time
                  </TooltipContent>
                </Tooltip>
              </CardDescription>
            </CardHeader>
            <CardContent className='flex-1 overflow-hidden px-4'>
              <PnLChart />
            </CardContent>
          </Card>
        </div>
      </div>
    </Main>
  )
}
