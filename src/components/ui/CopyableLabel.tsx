'use client'

import React, { useState } from 'react'
import { IconCopy, IconCopyCheck } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

type CopyableLabelProps = {
  label: string
  className?: string
} & React.HTMLAttributes<HTMLSpanElement>

export function CopyableLabel({
  label,
  className,
  ...props
}: CopyableLabelProps) {
  const [isCopied, setIsCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(label)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 1500)
    } catch {
      setIsCopied(false)
    }
  }

  return (
    <span
      className={cn('inline-flex items-center gap-1', className)}
      {...props}
    >
      <span>{label}</span>
      <button
        type='button'
        aria-label='Copy'
        onClick={handleCopy}
        className='hover:bg-muted ml-1 rounded p-1 transition-colors'
        tabIndex={0}
      >
        {isCopied ? (
          <IconCopyCheck className='size-4 text-green-500' />
        ) : (
          <IconCopy className='size-4' />
        )}
      </button>
    </span>
  )
}
