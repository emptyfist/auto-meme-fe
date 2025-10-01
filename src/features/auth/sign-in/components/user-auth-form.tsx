import { HTMLAttributes } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { IconBrandTelegram, IconLoader2 } from '@tabler/icons-react'
import { useAuthStore } from '@/lib/stores/authStore'
import { useDepositDialogStore } from '@/lib/stores/depositDialogStore'
import { useWalletStore } from '@/lib/stores/walletStore'
import { useAuth } from '@/lib/swr/auth'
import type { SignInRequest } from '@/lib/types/auth'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

type UserAuthFormProps = HTMLAttributes<HTMLFormElement>

const formSchema = z.object({
  email_address: z
    .string()
    .min(1, { message: 'Please enter your email' })
    .email({ message: 'Invalid email address' }),
  password: z.string().min(1, { message: 'Please enter your password' }),
  inviteCode: z
    .string()
    .optional()
    .refine((val) => !val || /^[0-9]{6}$/.test(val), {
      message: 'Invite code must be 6 digits long if provided',
    }),
}) satisfies z.ZodType<SignInRequest>

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
  const { login, isLoggingIn } = useAuth()
  const email = useAuthStore((s) => s.email)
  const navigate = useNavigate()

  const getWallets = useWalletStore((s) => s.getWallets)
  // const wallets = getWallets()

  const form = useForm<SignInRequest>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email_address: email,
      password: '',
      inviteCode: '',
    },
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
  })

  async function handleSubmit(data: SignInRequest) {
    try {
      const response = await login(data)
      // Update auth state
      if (response.user_id) {
        useAuthStore.getState().setUserId(response.user_id)
      }

      useAuthStore.getState().setEmail(data.email_address)
      if (data.inviteCode) {
        useAuthStore.getState().setInviteCode(data.inviteCode)
      }

      if (response.status === undefined || response.status !== 200) {
        // throw new Error('Invalid server response: missing user/token');
        form.setError('password', {
          message: response.message,
        })
      }
      // Response handling
      if (response.needs_verification) {
        // If the user needs verification, set the step to 'verification'
        useAuthStore.getState().setStep('verification')
      } else if (response.user_id && response.token) {
        // If the user does not need verification, set the step to 'dashboard'
        const { access_token, refresh_token } = response.token
        useAuthStore.getState().setAccessToken(access_token)
        useAuthStore.getState().setRefreshToken(refresh_token)
        useAuthStore.getState().setOpen(false)

        // Combine wallets from REST API and WebSocket (zustand store)
        // 1. Extract wallets from REST API response (with type guard)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const restWallets: any[] = []
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const restWalletAddress = (response as any)?.wallet_address
        if (restWalletAddress) {
          restWallets.push({
            address: restWalletAddress,
            // Add other necessary fields if available
          })
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const restWalletsArr = (response as any)?.wallets
        if (Array.isArray(restWalletsArr)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          restWalletsArr.forEach((w: any) => {
            if (
              w.address &&
              !restWallets.some((rw) => rw.address === w.address)
            ) {
              restWallets.push(w)
            }
          })
        }
        // 2. Get wallets from WebSocket (zustand store)
        const wsWallets = getWallets()
        // 3. Merge, avoiding duplicates
        const mergedWallets = [
          ...restWallets,
          ...wsWallets.filter(
            (w) => !restWallets.some((rw) => rw.address === w.address)
          ),
        ]
        // Use mergedWallets for further logic
        const EVM_NETWORKS = [
          'eth',
          'bsc',
          'polygon',
          'arb',
          'op',
          'avax',
          'base',
          'fantom',
          'celo',
          'tron',
        ]
        const evmWallet =
          mergedWallets.find(
            (w) =>
              EVM_NETWORKS.includes(w.network?.toLowerCase()) && w.is_default
          ) ||
          mergedWallets.find((w) =>
            EVM_NETWORKS.includes(w.network?.toLowerCase())
          )
        const solWallet =
          mergedWallets.find(
            (w) => w.network?.toLowerCase() === 'sol' && w.is_default
          ) || mergedWallets.find((w) => w.network?.toLowerCase() === 'sol')
        console.log('evmWallet:', evmWallet)
        console.log('solWallet:', solWallet)
        const evmAddress = evmWallet?.address || ''
        const solAddress = solWallet?.address || ''
        console.log('evmAddress:', evmAddress)
        console.log('solAddress:', solAddress)
        useDepositDialogStore.getState().show(evmAddress, solAddress)

        // go to dashboard
        navigate({ to: '/' })
      }
    } catch (error) {
      console.error('Login failed:', error)
      form.setError('password', {
        type: 'manual',
        message: (error as Error).message,
      })
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn('grid gap-3', className)}
        {...props}
      >
        <FormField
          control={form.control}
          name='email_address'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  placeholder='name@example.com'
                  {...field}
                  value={field.value}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type='password'
                  placeholder='Enter your password'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='inviteCode'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Invite Code</FormLabel>
              <FormControl>
                <Input
                  inputMode='numeric'
                  maxLength={6}
                  onInput={(e) => {
                    // Ensure only numbers are entered
                    e.currentTarget.value = e.currentTarget.value.replace(
                      /[^0-9]/g,
                      ''
                    )
                  }}
                  placeholder='Enter your invite code (Optional)'
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button className='mt-2' type='submit' disabled={isLoggingIn}>
          {isLoggingIn === true ? (
            <IconLoader2 className='animate-spin'>Please wait...</IconLoader2>
          ) : (
            'Login'
          )}
        </Button>

        <div className='relative my-2'>
          <div className='absolute inset-0 flex items-center'>
            <span className='w-full border-t' />
          </div>
          <div className='relative flex justify-center text-xs uppercase'>
            <span className='bg-background text-muted-foreground px-2'>
              Or continue with
            </span>
          </div>
        </div>

        <Button variant='outline' type='button' disabled={isLoggingIn}>
          <IconBrandTelegram className='size-4' /> Telegram
        </Button>
      </form>
    </Form>
  )
}
