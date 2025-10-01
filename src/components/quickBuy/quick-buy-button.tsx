import IconQuickBuy from '@/assets/quick-buy.png'
import { useDashboardStore } from '@/lib/stores/dashboardStore'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

export function QuickBuyButton() {
  const quickBuyAmount = useDashboardStore((s) => s.quickBuyAmount)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant='secondary'
          size='lg'
          className='bg-muted h-8 hover:bg-gray-300 dark:hover:bg-gray-700'
        >
          <span className='flex items-center gap-1'>
            {/* <FastForward size={16} className='mt-1.5 mr-1' /> */}
            <Avatar className='size-4'>
              <AvatarImage src={IconQuickBuy} alt='Completing' />
              <AvatarFallback></AvatarFallback>
            </Avatar>
            {`${!quickBuyAmount ? '' : quickBuyAmount} Buy`}
          </span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>Buy Token</TooltipContent>
    </Tooltip>
  )
}
