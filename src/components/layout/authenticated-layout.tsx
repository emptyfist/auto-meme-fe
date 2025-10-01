import { useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import { Outlet } from '@tanstack/react-router'
import { PanelLeftIcon } from 'lucide-react'
import { Toaster } from 'react-hot-toast'
import LogoImg from '@/assets/the-thing-logo.svg'
import { useI18n } from '@/lib/context/i18n-context'
import { useAuthStore } from '@/lib/stores/authStore'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Footer } from '@/components/footer'
import { Header } from '@/components/layout/header'
import { HeaderMenuBar } from '@/components/layout/top-nav-update'
import { NetworkSelector } from '@/components/networkSelector'
import { ProfileDropdown } from '@/components/profile-dropdown'
import TokenSearch from '@/components/searchToken'
// import SkipToMain from '@/components/skip-to-main'
import { Settings } from '@/components/settings'
// import { ChainType } from '@/lib/types/network'

interface Props {
  children?: React.ReactNode
}

export function AuthenticatedLayout({ children }: Props) {
  const { t, currentLanguage } = useI18n()
  const defaultOpen = Cookies.get('sidebar_state') !== 'false'

  const NAV_MENU = () => [
    {
      title: t('dashboard'),
      href: '/tasks',
      isActive: true,
      disabled: false,
    },
    {
      title: t('trending'),
      href: '/trending',
      isActive: false,
      disabled: false,
    },
    {
      title: t('watchList'),
      href: '/watchlist',
      isActive: false,
      disabled: false,
    },
  ]

  const [navItems, setNavItems] = useState(NAV_MENU())

  useEffect(() => {
    setNavItems(NAV_MENU())
  }, [currentLanguage, t])

  // const handleNavClick = (href: string) => {
  //   setNavItems((prev) =>
  //     prev.map((item) => ({
  //       ...item,
  //       isActive: item.href === href,
  //     }))
  //   )
  // }

  const handleClickLogin = () => {
    useAuthStore.getState().setOpen(true)
  }

  const refreshToken = useAuthStore((state) => state.refreshToken)
  const isMobile = useIsMobile()

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <TooltipProvider>
        <Toaster />
        <div
          id='content'
          className={cn(
            'ml-auto h-screen w-full max-w-full',
            'peer-data-[state=collapsed]:w-[calc(100%-var(--sidebar-width-icon)-1rem)]',
            'peer-data-[state=expanded]:w-[calc(100%-var(--sidebar-width))]',
            'sm:transition-[width] sm:duration-200 sm:ease-linear',
            'flex h-svh flex-col',
            'group-data-[scroll-locked=1]/body:h-full',
            'has-[main.fixed-main]:group-data-[scroll-locked=1]/body:h-svh'
          )}
        >
          <Header fixed className='mt-4 px-10'>
            {isMobile && (
              <div className='mr-2 flex md:hidden'>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type='button'
                      className='hover:bg-accent focus:ring-accent flex size-9 items-center justify-center rounded-md focus:ring-2 focus:outline-none'
                    >
                      <PanelLeftIcon className='size-5' />
                      <span className='sr-only'>open menu</span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='start'>
                    {navItems.map((item) => (
                      <DropdownMenuItem
                        key={item.href}
                        onClick={() => (window.location.href = item.href)}
                        disabled={item.disabled}
                      >
                        {item.title}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
            <img className='' src={LogoImg} />
            <div className='absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block'>
              <HeaderMenuBar />
            </div>

            {/* <TopNav links={navItems} onLinkClick={handleNavClick} /> */}
            {/* <div className='mt-2 ml-auto flex w-1/2 justify-center'>
              <TokenSearch />
            </div> */}
            <div className='ml-auto flex items-center space-x-4'>
              <NetworkSelector />
              <TokenSearch />
              <Settings />
              {refreshToken !== '' ? (
                <ProfileDropdown />
              ) : (
                <Button onClick={handleClickLogin}>Log in</Button>
              )}
            </div>
          </Header>
          {children ? children : <Outlet />}
          <Footer />
        </div>
      </TooltipProvider>
    </SidebarProvider>
  )
}
