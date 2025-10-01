import { useEffect, useRef, useState } from 'react'
import { AvatarFallback } from '@radix-ui/react-avatar'
import { cn } from '@/lib/utils'
import { Avatar, AvatarImage } from '@/components/ui/avatar'

interface IPFSImageInputProps {
  className: string
  src: string
  alt: string
}

export function IPFSImage({ className, src, alt }: IPFSImageInputProps) {
  const [imageUrl, setImageUrl] = useState('')
  const [hovered, setHovered] = useState(false)
  const [previewPos, setPreviewPos] = useState<'bottom' | 'top'>('bottom')
  const avatarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!src) {
      setImageUrl('')
      return
    }
    fetch(src)
      .then(async (resp) => {
        const data = await resp.json()
        setImageUrl(data.image)
      })
      .catch((err) => {
        console.log(err)
      })
  }, [src])

  useEffect(() => {
    if (hovered && avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect()
      const previewHeight = 320 + 48
      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top

      if (spaceBelow < previewHeight && spaceAbove > previewHeight) {
        setPreviewPos('top')
      } else {
        setPreviewPos('bottom')
      }
    }
  }, [hovered])

  return (
    <div
      ref={avatarRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(className)}
      style={{ display: 'inline-block', position: 'relative' }}
    >
      <Avatar className={cn('rounded-full', className)}>
        {imageUrl ? (
          <AvatarImage
            src={imageUrl}
            alt={alt}
            loading='lazy'
            className='rounded-full'
          />
        ) : (
          <AvatarFallback className='flex size-full items-center justify-center rounded-full'>
            MEME
          </AvatarFallback>
        )}
      </Avatar>
      {hovered && imageUrl && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            transform:
              'translateX(-30%)' +
              (previewPos === 'top' ? ' translateY(-8px)' : ' translateY(8px)'),
            top: previewPos === 'bottom' ? '100%' : undefined,
            bottom: previewPos === 'top' ? '100%' : undefined,
            background: 'rgba(0,0,0,0.7)',
            padding: '24px',
            borderRadius: '20px',
            boxShadow: '0 4px 32px rgba(0,0,0,0.3)',
            zIndex: 9999,
          }}
        >
          <img
            src={imageUrl}
            alt={alt}
            style={{
              maxWidth: '320px',
              maxHeight: '320px',
              borderRadius: '16px',
              background: '#222',
              display: 'block',
            }}
          />
        </div>
      )}
    </div>
  )
}
