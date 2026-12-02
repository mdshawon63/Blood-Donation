import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return

    api('/auth/me/')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(username, password) {
    const data = await api('/auth/login/', {
      method: 'POST',
      body: { username, password },
      auth: false,
    })

    setToken(data.token)
    setUser(data.user)
  }

  async function register(form) {
    const data = await api('/auth/register/', {
      method: 'POST',
      body: form,
      auth: false,
    })

    setToken(data.token)
    setUser(data.user)
  }

  async function logout() {
    await api('/auth/logout/', { method: 'POST' }).catch(() => null)

    setToken(null)
    setUser(null)
  }

  function refreshUser() {
    return api('/auth/me/').then(setUser)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}