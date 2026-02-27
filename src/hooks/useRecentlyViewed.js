import { useState, useCallback } from 'react'

const STORAGE_KEY = 'wf_recently_viewed'
const MAX_ITEMS = 5

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function save(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function useRecentlyViewed() {
  const [recent, setRecent] = useState(load)

  const push = useCallback((employee) => {
    if (!employee?.name) return
    setRecent(prev => {
      const filtered = prev.filter(e =>
        (e.id && e.id !== employee.id) || (!e.id && e.name !== employee.name)
      )
      const next = [
        { id: employee.id, name: employee.name, position: employee.position, city: employee.city, salary: employee.salary, department: employee.department },
        ...filtered,
      ].slice(0, MAX_ITEMS)
      save(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setRecent([])
  }, [])

  return { recent, push, clear }
}
