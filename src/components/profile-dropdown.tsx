import { Link } from '@tanstack/react-router'
import { useAuthStore } from '@/lib/stores/authStore'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function ProfileDropdown() {
  const setRefreshToken = useAuthStore((s) => s.setRefreshToken)
  const setAccessToken = useAuthStore((s) => s.setAccessToken)
  const authEmail = useAuthStore.getState().email

  const handleClickLogout = () => {
    setRefreshToken('')
    setAccessToken('')
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='relative h-8 w-8 rounded-full'>
          <Avatar className='h-8 w-8'>
            <AvatarImage src='/avatars/01.png' alt='@shadcn' />
            <AvatarFallback>
              {authEmail.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56' align='end' forceMount>
        <DropdownMenuLabel className='font-normal'>
          <div className='flex flex-col space-y-1'>
            <p className='text-sm leading-none font-medium'>
              {authEmail.slice(0, 2).toUpperCase()}
            </p>
            <p className='text-muted-foreground text-xs leading-none'>
              {authEmail}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>Profile</DropdownMenuItem>
          <DropdownMenuItem asChild className='cursor-pointer'>
            <Link to='/managewallets'>Wallet Manager</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>Settings</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='cursor-pointer'
          onClick={handleClickLogout}
        >
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
