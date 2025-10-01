// components/layout/header-menu-bar.tsx

'use client'

import { Link, useRouterState } from '@tanstack/react-router'
import clsx from 'clsx'
import dashboardIcon from '@/assets/menu_dashboard.png'
import trendingIcon from '@/assets/menu_trending.png'
import watchlistIcon from '@/assets/menu_watchlist.png'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// components/layout/header-menu-bar.tsx

// components/layout/header-menu-bar.tsx

interface MenuItem {
  name: string
  to: string
  icon: string
  activeBorderColor: string // Tailwind border color class
  titleColor: string
}

const menuItems: MenuItem[] = [
  {
    name: 'Dashboard',
    to: '/tasks',
    icon: dashboardIcon,
    activeBorderColor: 'border-[#53B5F6]',
    titleColor: 'text-[#53B5F6]',
  },
  {
    name: 'Trending',
    to: '/newtrending',
    icon: trendingIcon,
    activeBorderColor: 'border-[#B1EC7B]',
    titleColor: 'text-[#B1EC7B]',
  },
  {
    name: 'Watchlist',
    to: '/watchlist',
    icon: watchlistIcon,
    activeBorderColor: 'border-[#EDD034]',
    titleColor: 'text-[#EDD034]',
  },
]

export function HeaderMenuBar() {
  const { location } = useRouterState()

  return (
    <>
      <nav className='flex gap-4'>
        {menuItems.map((item) => {
          const isActive = location.pathname.startsWith(item.to)

          return (
            <Link
              key={item.name}
              to={item.to}
              className={clsx(
                'flex items-center gap-2 px-2 text-sm font-bold transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-primary'
              )}
            >
              <Avatar className='size-9'>
                <AvatarImage src={item.icon} alt={item.name} />
                <AvatarFallback>{item.icon.slice(0, 2)}</AvatarFallback>
              </Avatar>

              <span
                className={clsx(
                  'border-b-2 px-1 py-0.5',
                  isActive ? item.activeBorderColor : 'border-transparent',
                  item.titleColor
                )}
              >
                {item.name}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
