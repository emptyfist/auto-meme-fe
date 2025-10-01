// features/manage-wallets/components/referral-info/index.tsx
import { formatCompactNumber } from '@/lib/utils/mathUtils'
import { useReferStore } from '@/lib/stores/refererStore'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import referralIcon from '@/assets/icon_referral.png'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Label } from '@/components/ui/label'
import { InfoIcon } from 'lucide-react'
import { useState } from 'react'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'sonner'

export function ReferralInfo() {
  const walletReferalInfo = useReferStore((s) => s.getReferers())
  // if (!walletReferalInfo) return null
  // const totalFriends = walletReferalInfo?.friends_list.length
  const myReferralCode = walletReferalInfo?.referral_id
  const rewardAmount = walletReferalInfo?.total_rewards ?? 0
  const friendLists = walletReferalInfo?.friends_list ?? []
  const referralUrl = 'http://platform.com/'+ myReferralCode
  const [copiedId, setCopiedId] = useState<string | null>(null)

  return (
    <div className='flex h-full'>
      {/* Left Section - Statistics */}
      <div className='flex w-2/5 flex-col items-center pt-4'>
        <div className='flex items-center'>
          <Avatar className='rounded-none w-[100px] h-[66.8px] md:w-[150px] md:h-[100.2px] lg:w-[211px] lg:h-[141px] shadow-image'>
            <AvatarImage src={referralIcon} alt='referral data' className=''/>
            <AvatarFallback></AvatarFallback>
          </Avatar>
        </div>
        <div className='space-y-1 text-center px-8'>
          <div className='text-primary text-sl'>
            Refer friends and get 100 PGPT
          </div>
          <div className='text-muted-foreground text-sm font-medium'>
            Get 100 PGPT when your friend trades over $100. Learn more.
          </div>
        </div>
        <div className=' text-primary text-sm border px-4 py-1 rounded-full'>
          {referralUrl}

          <button
            onClick={async () => {
              await navigator.clipboard.writeText(referralUrl)
              setCopiedId(referralUrl)
              toast.success('Copied to clipboard!')
              setTimeout(() => setCopiedId(null), 1000)
            }}
            className='ml-2'
            title='Copy address'
          >
            {copiedId === referralUrl ? (
              <IconCheck className='size-3 text-green-700 dark:text-green-500' />
            ) : (
              <IconCopy className='text-muted-foreground size-3' />
            )}
          </button>
        </div>
        {/* <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm'>My Referral:</span>
          <span className='text-primary text-sm font-medium'>
            {myReferralCode}
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm'>
            Invited Friends:
          </span>
          <span className='text-primary text-sm font-medium'>
            {totalFriends}
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-sm'>Total Rewards:</span>
          <span className='text-primary text-sm font-medium'>
            {rewardAmount} PGTP
          </span>
        </div> */}
        <Button
          onClick={async () => {
            await navigator.clipboard.writeText(referralUrl)
            setCopiedId(referralUrl)
            toast.success('Copied to clipboard!')
            setTimeout(() => setCopiedId(null), 1000)
          }}
          className='text-muted-foreground mt-2 w-1/2 bg-gradient-to-t from-[#3D7C2E] to-[#3D7C2E04] text-lg hover:bg-[#3D7C2E] dark:to-[#3D7C2Ea6] dark:text-white'
          size='sm'
          variant='outline'
        >
          Copy Link
        </Button>
      </div>

      {/* Right Section - Friends List */}
      <div className='flex w-3/5 flex-col overflow-hidden'>
        <div className='flex items-center space-x-2 justify-between'>
          <Label className='text-base font-bold whitespace-nowrap'>
            Referral History
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon
                  size={16}
                  className='text-muted-foreground cursor-pointer'
                />
              </TooltipTrigger>
              <TooltipContent>
                Referral history and datas
              </TooltipContent>
            </Tooltip>
          </Label>
          
          <Label className='text-base text-muted-foreground font-medium'>
            Total Volume: <span className='text-[#F5B305]'>{formatCompactNumber(rewardAmount, 4)}PGPT</span>
          </Label>
        </div>
        
        <div className='flex-1 overflow-y-auto border-b'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='text-muted-foreground'>Status updated</TableHead>
                <TableHead className='text-muted-foreground'>Friend id</TableHead>
                <TableHead className='text-muted-foreground text-right'>
                  Trading volume
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {friendLists.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center text-sm text-muted-foreground py-14"
                  >
                    No available data
                  </TableCell>
                </TableRow>
              ) : (
                friendLists.map((friend) => (
                  <TableRow
                    key={friend.friend_id}
                    className="cursor-pointer hover:bg-gray-100 hover:dark:bg-gray-700"
                  >
                    <TableCell className="text-sm">
                      {new Date(friend.joined_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-sm">{friend.friend_id}</TableCell>
                    <TableCell className="text-right text-sm">
                      ${friend.trading_volume.toLocaleString()}
                    </TableCell>
                    
                  </TableRow>
                ))
              )}
            </TableBody>

          </Table>
        </div>
      </div>
    </div>
  )
}
