import React, { useState, useEffect, useMemo, forwardRef } from 'react'
import { debounce } from 'lodash'
import { Search } from 'lucide-react'
import { useI18n } from '@/lib/context/i18n-context'
import { useSearchTokenStore } from '@/lib/stores/searchTokenStore'
import { useSearchTokenSWR } from '@/lib/swr/searchTokens'
import { Input } from '@/components/ui/input'

interface SearchTokenInputProps {
  onFocus?: () => void
}

export const SearchTokenInput = forwardRef<
  HTMLInputElement,
  SearchTokenInputProps
>(function SearchTokenInput({ onFocus }: SearchTokenInputProps, ref) {
  const { t } = useI18n()
  const [inputValue, setInputValue] = useState('')
  const keyword = useSearchTokenStore((state) => state.keyword)
  const setKeyword = useSearchTokenStore((state) => state.setKeyword)
  const network = useSearchTokenStore((state) => state.network)

  useSearchTokenSWR(keyword, network)

  // Debouncing effect
  const debouncedSetKeyword = useMemo(
    () => debounce((value: string) => setKeyword(value), 500),
    [setKeyword]
  )

  // clean up
  useEffect(() => {
    return () => {
      debouncedSetKeyword.cancel()
    }
  }, [debouncedSetKeyword])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
    debouncedSetKeyword(e.target.value)
  }

  const handleFocus = () => {
    onFocus?.() // call parent's onFocus Listener
  }

  // const handleClearKeyword = () => {
  //   setKeyword('')
  // }

  return (
    <div className='relative'>
      <Input
        ref={ref}
        type='text'
        value={inputValue}
        onChange={handleChange}
        onFocus={handleFocus}
        placeholder={t('searchTokensPlaceholder')}
        className='mt-8 h-10 px-10 text-base'
      />

      <Search className='absolute top-1/2 left-3 size-5 -translate-y-1/2 text-gray-400' />
      {/* 
      {inputValue && (
        <Button
          variant='ghost'
          size='sm'
          className='absolute top-1/2 right-2 size-8 -translate-y-1/2 p-0'
          onClick={handleClearKeyword}
        >
          <X className='size-4' />
        </Button>
      )} */}
    </div>
  )
})
