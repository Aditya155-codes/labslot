import { useMemo, useState } from 'react'
import axiosClient from '../api/axiosClient'
import AuthContext from './authContext'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('labslot-token'))
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('labslot-user') || 'null')
    } catch {
      return null
    }
  })

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password })
    localStorage.setItem('labslot-token', data.token)
    localStorage.setItem('labslot-user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('labslot-token')
    localStorage.removeItem('labslot-user')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({ user, token, login, logout }), [user, token])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
