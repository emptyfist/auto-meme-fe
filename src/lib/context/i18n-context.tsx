import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'

type Language = {
  code: string
  name: string
  flag: string
}

const languages: Language[] = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
]

interface I18nContextType {
  currentLanguage: Language
  languages: Language[]
  changeLanguage: (languageCode: string) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

interface I18nProviderProps {
  children: ReactNode
}

export function I18nProvider({ children }: I18nProviderProps) {
  const { t, i18n } = useTranslation()
  const [currentLanguage, setCurrentLanguage] = useState<Language>(languages[0])

  // when change lang i18n, update status currentLanguage
  useEffect(() => {
    const currentLang =
      languages.find((lang) => lang.code === i18n.language) || languages[0]
    setCurrentLanguage(currentLang)
  }, [i18n.language])

  const changeLanguage = (languageCode: string) => {
    i18n.changeLanguage(languageCode)
    const selectedLang = languages.find((lang) => lang.code === languageCode)
    if (selectedLang) {
      setCurrentLanguage(selectedLang)
    }
  }

  const value: I18nContextType = {
    currentLanguage,
    languages,
    changeLanguage,
    t,
  }

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}
