import { IconInfoCircle } from '@tabler/icons-react'
import { useTokenStore } from '@/lib/stores/tokenStore'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { AuditRowItem } from '@/features/tokens/components/left-panel/auditInfo/auditRowItem'

export function AuditInfo() {
  const auditInfo = useTokenStore((s) => s.tokenData?.auditInfo)
  if (!auditInfo) return null

  return (
    <div className='flex flex-col gap-1 px-4'>
      <div className='flex items-center'>
        <span className='font-bold text-[#999]'>Audit Information</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <IconInfoCircle className='text-muted-foreground mx-2 size-4 cursor-pointer' />
          </TooltipTrigger>
          <TooltipContent>
            Tool used to assess the safety and legitimacy of tokens
          </TooltipContent>
        </Tooltip>
      </div>
      <AuditRowItem
        label='NoMint'
        value={!!auditInfo.hasNoMint}
        showVerifiedWhen={true}
      />
      <AuditRowItem
        label='BlackList'
        value={!!auditInfo.hasBlackList}
        showVerifiedWhen={true}
      />
      <AuditRowItem
        label='Burnt'
        value={!!auditInfo.hasBurn}
        showVerifiedWhen={true}
      />
    </div>
  )
}
