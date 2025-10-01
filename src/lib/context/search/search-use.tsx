import React from 'react'
import { SearchContext } from '@/lib/context/search/search-context'

export const useSearch = () => {
  const searchContext = React.useContext(SearchContext)
  if (!searchContext) {
    throw new Error('useSearch has to be used within <SearchContext.Provider>')
  }

  return searchContext
}
