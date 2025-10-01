import errorIcon from '@/assets/error-icon.svg'
import verifiedIcon from '@/assets/verified-icon.svg'

export function AuditRowItem({
  label,
  value,
  showVerifiedWhen = true,
}: {
  label: string
  value: boolean
  showVerifiedWhen?: boolean
}) {
  const isVerified = value === showVerifiedWhen
  return (
    <div className='flex items-center justify-between border-b py-2'>
      <span className='text-sm dark:text-white'>{label}</span>
      <span className='flex items-center gap-2'>
        <span className={isVerified ? 'text-[#3C8D59]' : 'text-[#C74444]'}>
          {value ? 'Yes' : 'No'}
        </span>
        <img
          src={isVerified ? verifiedIcon : errorIcon}
          alt={isVerified ? 'verified' : 'error'}
          className='size-5'
        />
      </span>
    </div>
  )
}
