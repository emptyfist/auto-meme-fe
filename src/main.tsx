/* eslint-disable */
import { StrictMode, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { AxiosError } from 'axios'
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useAuthStore } from '@/lib/stores/authStore'
import { handleServerError } from '@/utils/handle-server-error'
import './index.css'
import { FontProvider } from './lib/context/font-context'
import { I18nProvider } from './lib/context/i18n-context'
import { ThemeProvider } from './lib/context/theme-context'
// Generated Routes
import { routeTree } from './routeTree.gen'
import './utils/i18n.ts'

// initialize theme, when app start
if (import.meta.env.PROD) {
  localStorage.removeItem('vite-ui-theme')
}

// Create a new router instance first
const router = createRouter({
  routeTree,
  context: { queryClient: null as any }, // Placeholder, will be updated later
  defaultPreloadStaleTime: 0,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

if (import.meta.env.PROD) {
  ;(window as any).__TANSTACK_ROUTER__ = router
}

// Then create queryClient with router reference
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (import.meta.env.DEV) console.log({ failureCount, error })

        if (failureCount >= 0 && import.meta.env.DEV) return false
        if (failureCount > 3 && import.meta.env.PROD) return false

        return !(
          error instanceof AxiosError &&
          [401, 403].includes(error.response?.status ?? 0)
        )
      },
      refetchOnWindowFocus: import.meta.env.PROD,
      staleTime: 10 * 1000, // 10s
    },
    mutations: {
      onError: (error) => {
        handleServerError(error)

        if (error instanceof AxiosError) {
          if (error.response?.status === 304) {
            toast.error('Content not modified!')
          }
        }
      },
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof AxiosError) {
        if (error.response?.status === 401) {
          toast.error('Session expired!')
          useAuthStore.getState().reset()
          const redirect = router.history.location.href
          router.navigate({
            to: '/sign-in',
            search: { redirect },
            replace: true,
          })
        }
        if (error.response?.status === 500) {
          toast.error('Internal Server Error!')
          router.navigate({
            to: '/500',
            replace: true,
          })
        }
        if (error.response?.status === 403) {
          router.navigate({
            to: '/403',
            replace: true,
          })
        }
      }
    },
  }),
})

// Update router context after queryClient is created
router.update({
  context: { queryClient },
})

function App() {
  useEffect(() => {
    useAuthStore.getState().loadStorage()

    const handleInitialRoute = () => {
      const currentPath = window.location.pathname
      const isRootPath = currentPath === '/' || currentPath === '/index.html'
      console.log('currentPath=============', currentPath)
      console.log('isRootPath=============', isRootPath)

      // if (isRootPath) {
      // if (true) {
      try {
        router.navigate({
          to: '/',
          replace: true,
        })
      } catch (error) {
        console.error('Navigation error:', error)
        window.location.href = '/#/'
      // }
      }
    }

    handleInitialRoute()
  }, [])

  return (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme='system' storageKey='vite-ui-theme'>
          <FontProvider>
            <I18nProvider>
              <RouterProvider router={router} />
            </I18nProvider>
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(<App />)
}
