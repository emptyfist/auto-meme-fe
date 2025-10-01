'use client'

import { Globe, Check } from 'lucide-react'
import { useI18n } from '@/lib/context/i18n-context'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function LanguageSwitch() {
  const { currentLanguage, languages, changeLanguage } = useI18n()

  const handleLanguageSelect = (languageCode: string) => {
    changeLanguage(languageCode)
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' size='sm' className='h-8 px-2'>
          <Globe className='mr-1 size-4' />
          <span className='text-xs font-medium'>
            {currentLanguage.code.toUpperCase()}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            className='flex cursor-pointer items-center justify-between'
            onClick={() => handleLanguageSelect(language.code)}
          >
            <div className='flex items-center'>
              <span className='mr-2'>{language.flag}</span>
              <span>{language.name}</span>
            </div>
            {currentLanguage.code === language.code && (
              <Check className='size-4 text-blue-600' />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
