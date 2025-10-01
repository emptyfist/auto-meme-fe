import { Separator } from '@/components/ui/separator'
import { AuditInfo } from '@/features/tokens/components/left-panel/auditInfo'
import { MyTokenInfo } from '@/features/tokens/components/left-panel/myTokenInfo'
import { PastMarketStats } from '@/features/tokens/components/left-panel/pastMarketStats'

export function LeftPanel() {
  return (
    <div className='flex flex-col gap-4'>
      <PastMarketStats />
      <Separator />
      <MyTokenInfo />
      <Separator />
      <AuditInfo />
    </div>
  )
}
