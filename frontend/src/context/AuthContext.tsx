import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authApi from '../api/auth'
import { setRememberedEmail, setRememberedPhone } from '../utils/authStorage'
import type { LoginPayload, RegisterPayload, RegisterVerifyPayload, User } from '../types'

interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  login: (data: LoginPayload) => Promise<void>
  completeRegistration: (data: RegisterVerifyPayload, phone?: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setUser(null)
      return
    }
    const me = await authApi.getMe()
    setUser(me)
  }, [])

  useEffect(() => {
    const init = async () => {
      try {
        if (token) await refreshUser()
      } catch {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [token, refreshUser])

  const login = useCallback(async (data: LoginPayload) => {
    const res = await authApi.login(data)
    localStorage.setItem('token', res.access_token)
    setRememberedEmail(data.email.trim().toLowerCase())
    if (res.user.phone) setRememberedPhone(res.user.phone)
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const completeRegistration = useCallback(async (data: RegisterVerifyPayload, phone?: string) => {
    const res = await authApi.registerVerify(data)
    localStorage.setItem('token', res.access_token)
    setRememberedEmail(data.email.trim().toLowerCase())
    if (phone) setRememberedPhone(phone.trim())
    else if (res.user.phone) setRememberedPhone(res.user.phone)
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      /* ignore */
    }
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      completeRegistration,
      logout,
      refreshUser,
      isAuthenticated: !!token && !!user,
    }),
    [user, token, loading, login, completeRegistration, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

// Re-export for callers that still type against RegisterPayload
export type { RegisterPayload }
