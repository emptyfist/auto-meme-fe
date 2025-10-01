import { useEffect, useState } from 'react'
import { IconCopy, IconCheck } from '@tabler/icons-react'
import { toast } from 'react-hot-toast'
import { useTokenStore } from '@/lib/stores/tokenStore'
import { getShortenAddress } from '@/lib/utils/addressUtils'
import { getSNSIconSingle, getSNSUrlSingle } from '@/lib/utils/imgUtils'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from '@/components/ui/hover-card'

interface Metadata {
  name?: string
  symbol?: string
  image?: string
  description?: string
  showName?: boolean
  website?: string
  twitter?: string
  createdOn?: string
}

export function TokenBasicInfo() {
  const baseInfo = useTokenStore((s) => s.tokenData?.baseInfo)
  const [isCopied, setIsCopied] = useState(false)
  const [metadata, setMetadata] = useState<Metadata | null>(null)

  useEffect(() => {
    const fetchMetadata = async () => {
      if (typeof baseInfo?.uri === 'string') {
        try {
          const response = await fetch(baseInfo.uri)
          const data = await response.json()
          setMetadata(data)
        } catch (err) {
          console.error('Failed to fetch metadata:', err)
        }
      }
    }

    fetchMetadata()
  }, [baseInfo?.uri])

  if (!baseInfo) return null

  const { name, symbol, iconUrl, address, socials = [] } = baseInfo

  const displayName = metadata?.name || name
  const displaySymbol = metadata?.symbol || symbol
  const displayIcon = metadata?.image || iconUrl
  const extractedSocials = [
    metadata?.website,
    metadata?.twitter,
    metadata?.createdOn,
    ...(Array.isArray(socials) ? socials : []),
  ].filter(Boolean) as string[]

  const handleCopyAddress = async () => {
    await navigator.clipboard.writeText(address)
    setIsCopied(true)
    toast('Copy to clipboard success!')
    setTimeout(() => setIsCopied(false), 1000)
  }

  return (
    <div className='flex items-center justify-between gap-4 py-2 pl-4'>
      {/* Token Icon */}
      <HoverCard>
        <HoverCardTrigger>
          <Avatar className='size-12'>
            <AvatarImage src={displayIcon} alt={displayName} />
          </Avatar>
        </HoverCardTrigger>
        <HoverCardContent className='w-fit p-1'>
          <img src={displayIcon} alt={displayName} className='size-64' />
        </HoverCardContent>
      </HoverCard>

      {/* Token Information */}
      <div className='flex min-w-64 flex-1 flex-col'>
        {/* Name & Symbol */}
        <div className='flex items-baseline gap-2'>
          <span className='truncate text-lg font-semibold'>
            {displaySymbol}
          </span>
          <span className='text-muted-foreground truncate text-xs'>
            {displayName}
          </span>
        </div>

        {/* Address & SNS */}
        <div className='flex items-center gap-2'>
          <div
            className='text-muted-foreground hover:text-foreground flex cursor-pointer truncate font-mono text-xs'
            onClick={handleCopyAddress}
          >
            <span>{getShortenAddress(address)}&nbsp;</span>
            {isCopied ? (
              <IconCheck className='size-4 text-green-700 dark:text-green-500' />
            ) : (
              <IconCopy className='size-4' />
            )}
          </div>

          {/* Socials */}
          <div className='flex items-center gap-1'>
            {extractedSocials.map((url) => {
              const icon = getSNSIconSingle(url)
              if (!icon) return null
              const snsUrl = getSNSUrlSingle(url)
              return (
                <a
                  key={snsUrl}
                  href={snsUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='hover:opacity-80'
                >
                  <img src={icon} alt='sns' className='size-5' />
                </a>
              )
            })}

            {/* {socials?.map((url) => {
              const icon = getSNSIcon(url)
              if (!icon) return null

              const snsUrl = getSNSUrl(url)

              return (
                <a
                  key={snsUrl}
                  href={snsUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='hover:opacity-80'
                >
                  <img src={icon} alt='sns' className='size-5' />
                </a>
              )
            })} */}
          </div>
        </div>
      </div>
    </div>
  )
}
