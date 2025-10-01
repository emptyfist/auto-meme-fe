'use client'

import { useState, useRef, useEffect } from 'react'
import { IconSettings } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { LanguageSwitch } from '@/components/language-switch'
import { ThemeSwitch } from '@/components/theme-switch'

export function Settings() {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // const handleClose = () => setIsOpen(false)

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant='ghost'
        size='icon'
        className='scale-95 rounded-full'
      >
        <IconSettings className='absolute size-[1.2rem] rotate-90 transition-all dark:scale-100 dark:rotate-0' />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <DialogContent className='bg-muted w-full max-w-2xl overflow-hidden rounded-lg border p-10 shadow-lg'>
          <Label className='text-sm font-medium'>Settings</Label>
          <div className='flex items-center justify-center'>
            <ThemeSwitch />
            <LanguageSwitch />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
