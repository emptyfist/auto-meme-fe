import { create } from 'zustand'

export type AuthStep = 'email' | 'verification'
export type AuthState = {
  // state variables
  isOpen: boolean
  step: AuthStep

  // login Information
  email: string
  userId: string
  password: string
  inviteCode: string
  rememberMe: boolean

  // tokens
  accessToken: string
  refreshToken: string

  // actions
  setOpen: (open: boolean) => void
  setStep: (step: AuthStep) => void
  setEmail: (email: string) => void
  setUserId: (userId: string) => void
  setPassword: (password: string) => void
  setInviteCode: (code?: string) => void
  setRememberMe: (remember: boolean) => void
  setAccessToken: (token: string) => void
  setRefreshToken: (token: string) => void
  reset: () => void

  // local storage
  saveStorage: () => void
  loadStorage: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isOpen: false,
  step: 'email' as AuthStep,
  email: '',
  password: '',
  inviteCode: '',
  rememberMe: false,
  accessToken: '',
  refreshToken: '',
  userId: '',

  setOpen: (value: boolean) => {
    set({ isOpen: value, step: 'email' })
  },

  setStep: (value: AuthStep) => {
    set({ step: value ?? 'email' })
  },

  setEmail: (email: string) => {
    set({ email })
    get().saveStorage()
  },

  setUserId: (userId: string) => {
    set({ userId })
    get().saveStorage()
  },

  setPassword: (password: string) => {
    set({ password })
  },

  setInviteCode: (code: string = '') => {
    set({ inviteCode: code })
  },

  setRememberMe: (remember: boolean) => {
    set({ rememberMe: remember })
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token })
    get().saveStorage()
  },

  setRefreshToken: (token: string) => {
    set({ refreshToken: token })
    get().saveStorage()
  },

  saveStorage: () => {
    const state = get()
    if (state.email !== '') {
      localStorage.setItem('email', state.email)
    } else {
      localStorage.removeItem('email')
    }
    if (state.userId !== '') {
      localStorage.setItem('user_id', state.userId)
    } else {
      localStorage.removeItem('user_id')
    }
    if (state.accessToken !== '') {
      localStorage.setItem('access_token', state.accessToken)
      window.dispatchEvent(new Event('access_token_changed'))
    } else {
      localStorage.removeItem('access_token')
      window.dispatchEvent(new Event('access_token_changed'))
    }
    if (state.refreshToken !== '') {
      localStorage.setItem('refresh_token', state.refreshToken)
    } else {
      localStorage.removeItem('refresh_token')
    }
  },

  loadStorage: () => {
    const email = localStorage.getItem('email') || ''
    const refreshToken = localStorage.getItem('refresh_token') || ''
    set({ email, refreshToken })
  },

  reset: () => {
    set({
      isOpen: false,
      step: 'email',
      //email: '',
      password: '',
      inviteCode: '',
      rememberMe: false,
      accessToken: '',
      refreshToken: '',
    })
    get().saveStorage()
  },
}))
// export const useAuth = () => useAuthStore((state) => state.auth)
