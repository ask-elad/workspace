import { useState, useCallback } from 'react'

const AUTH_KEY = 'wf_session'
const VALID_USERNAME = 'testuser'
const VALID_PASSWORD = 'Test123'

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY)
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const login = useCallback((username, password) => {
    if (username === VALID_USERNAME && password === VALID_PASSWORD) {
      const session = { username, loggedInAt: Date.now() }
      localStorage.setItem(AUTH_KEY, JSON.stringify(session))
      setUser(session)
      return { success: true }
    }
    return { success: false, error: 'Invalid username or password.' }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY)
    setUser(null)
  }, [])

  return { user, login, logout, isAuthenticated: !!user }
}
