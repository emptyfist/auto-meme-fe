'use client'

import { useState, useRef, useEffect } from 'react'
import { IconSearch } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { RecentTokenPanel } from '@/components/searchToken/recent-token-panel'
import { SearchTokenInput } from '@/components/searchToken/search-token-input'
import { SearchTokenPanel } from '@/components/searchToken/search-token-panel'

export default function TokenSearch() {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleClose = () => setIsOpen(false)

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant='ghost'
        size='icon'
        className='scale-95 rounded-full'
      >
        <IconSearch className='absolute size-[1.2rem] rotate-90 transition-all dark:scale-100 dark:rotate-0' />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen} modal={false}>
        <DialogContent className='w-full max-w-2xl overflow-hidden rounded-lg border p-0 shadow-lg'>
          <div className='border-b p-4'>
            <SearchTokenInput ref={inputRef} />
          </div>

          {/* Recent Searches */}
          <RecentTokenPanel onSelect={handleClose} />

          {/* Search Results */}
          <SearchTokenPanel onSelect={handleClose} />
        </DialogContent>
      </Dialog>
    </>
  )
}
