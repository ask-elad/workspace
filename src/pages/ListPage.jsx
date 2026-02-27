import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { fetchEmployees } from '../services/api'
import { useDebounce } from '../hooks/useDebounce'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import { TableSkeleton } from '../components/LoadingSkeleton'
import Button from '../components/Button'
import Topbar from '../components/Topbar'
import AnalyticsDashboard from '../components/AnalyticsDashboard'
import FilterPanel from '../components/FilterPanel'
import RecentlyViewed from '../components/RecentlyViewed'
import { formatCurrency, getInitials } from '../utils/helpers'
import styles from './ListPage.module.css'

const PAGE_SIZE = 12
const PHOTO_KEY = 'wf_photos'

function loadAllPhotos() {
  try { return JSON.parse(localStorage.getItem(PHOTO_KEY) || '{}') }
  catch { return {} }
}

function getName(emp)      { return emp.name || emp.employee_name || emp.full_name || [emp.first_name, emp.last_name].filter(Boolean).join(' ') || emp.username || 'Unknown' }
function getSalary(emp)    { return parseFloat(emp.salary || emp.employee_salary || 0) || 0 }
function getCity(emp)      { return emp.city || emp.location || emp.employee_city || '—' }
function getDept(emp)      { return emp.department || emp.position || emp.role || '—' }
function getStartDate(emp) { return emp.start_date || emp.joining_date || '—' }

const DEFAULT_FILTERS = { city: '', department: '', salaryRange: [0, Infinity] }

export default function ListPage() {
  const navigate = useNavigate()
  const { recent, push: pushRecent, clear: clearRecent } = useRecentlyViewed()

  const [employees, setEmployees]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [photos, setPhotos]         = useState({})
  const [searchInput, setSearchInput] = useState('')
  const [sort, setSort]             = useState({ field: 'name', dir: 'asc' })
  const [page, setPage]             = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters]       = useState(DEFAULT_FILTERS)
  const [visibleCols, setVisibleCols] = useState({ startDate: true, city: true, department: true, salary: true })

  const search = useDebounce(searchInput, 280)

  const salaryBounds = useMemo(() => {
    if (!employees.length) return [0, Infinity]
    const salaries = employees.map(e => getSalary(e)).filter(s => s > 0)
    return [Math.min(...salaries), Math.max(...salaries)]
  }, [employees])

  useEffect(() => {
    if (employees.length && filters.salaryRange[1] === Infinity) {
      setFilters(f => ({ ...f, salaryRange: salaryBounds }))
    }
  }, [salaryBounds, employees.length])

  useEffect(() => {
    setLoading(true)
    fetchEmployees()
      .then(data => setEmployees(data))
      .catch(() => toast.error('Failed to load employees.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setPhotos(loadAllPhotos())
    const sync = () => setPhotos(loadAllPhotos())
    window.addEventListener('storage', sync)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') sync()
    })
    return () => window.removeEventListener('storage', sync)
  }, [])

  const filtered = useMemo(() => {
    let data = employees
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter(e =>
        getName(e).toLowerCase().includes(q) ||
        getCity(e).toLowerCase().includes(q) ||
        getDept(e).toLowerCase().includes(q)
      )
    }
    if (filters.city) data = data.filter(e => getCity(e) === filters.city)
    if (filters.department) data = data.filter(e => getDept(e) === filters.department)
    data = data.filter(e => {
      const s = getSalary(e)
      return s >= filters.salaryRange[0] && s <= filters.salaryRange[1]
    })
    
    return [...data].sort((a, b) => {
      const [va, vb] =
        sort.field === 'salary'     ? [getSalary(a), getSalary(b)] :
        sort.field === 'name'       ? [getName(a), getName(b)] :
        sort.field === 'city'       ? [getCity(a), getCity(b)] :
                                      [getDept(a), getDept(b)]
      if (va < vb) return sort.dir === 'asc' ? -1 : 1
      if (va > vb) return sort.dir === 'asc' ?  1 : -1
      return 0
    })
  }, [employees, search, sort, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageData   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSort = field => {
    setSort(prev => prev.field === field ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: 'asc' })
    setPage(1)
  }

  const hasActiveFilters = filters.city || filters.department ||
    filters.salaryRange[0] > salaryBounds[0] || filters.salaryRange[1] < salaryBounds[1]

  const resetFilters = () => setFilters({ city: '', department: '', salaryRange: salaryBounds })

  const exportCSV = () => {
    const headers = ['Name', 'Start Date', 'Salary', 'City', 'Department']
    const rows = employees.map(e => [getName(e), getStartDate(e), getSalary(e), getCity(e), getDept(e)])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = 'employees.csv'; a.click()
    toast.success('CSV exported.')
  }

  const SortIcon = ({ field }) =>
    sort.field !== field
      ? <span className={styles.sortNeutral}>↕</span>
      : <span className={styles.sortActive}>{sort.dir === 'asc' ? '↑' : '↓'}</span>

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>

          <AnalyticsDashboard employees={employees} loading={loading} />

          <RecentlyViewed recent={recent} onClear={clearRecent} employees={employees} />

          <div className={styles.pageHeader}>
            <div>
              <h1 className={styles.pageTitle}>Employees</h1>
              <p className={styles.pageDesc}>
                {loading ? 'Loading…' : `${filtered.length} of ${employees.length} records`}
              </p>
            </div>
            <div className={styles.headerActions}>
              <Button
                variant="secondary" size="sm"
                onClick={() => { setShowFilters(s => !s); if (showFilters) resetFilters() }}
                className={hasActiveFilters ? styles.filterBtnActive : ''}
              >
                {hasActiveFilters ? `Filters (${[filters.city, filters.department, hasActiveFilters].filter(Boolean).length - 1 + 1})` : 'Filters'}
              </Button>
              <Button variant="secondary" size="sm" onClick={exportCSV} disabled={loading || employees.length === 0}>
                Export CSV
              </Button>
            </div>
          </div>

          {showFilters && !loading && (
            <FilterPanel
              employees={employees}
              filters={filters}
              onChange={f => { setFilters(f); setPage(1) }}
              onReset={() => { resetFilters(); setPage(1) }}
            />
          )}

          <div className={styles.toolbar}>
            <div className={styles.searchWrap}>
              <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="5.5" cy="5.5" r="4"/><path d="M8.5 8.5L12 12"/>
              </svg>
              <input
                type="text"
                placeholder="Search name, city, department…"
                className={styles.searchInput}
                value={searchInput}
                onChange={e => { setSearchInput(e.target.value); setPage(1) }}
              />
              {searchInput && <button className={styles.clearBtn} onClick={() => { setSearchInput(''); setPage(1) }}>✕</button>}
            </div>

            <div className={styles.colToggles}>
              {[
                { key: 'startDate', label: 'Start Date' },
                { key: 'city',      label: 'City' },
                { key: 'department',label: 'Department' },
                { key: 'salary',    label: 'Salary' },
              ].map(({ key, label }) => (
                <label key={key} className={styles.colToggle}>
                  <input type="checkbox" checked={visibleCols[key]}
                    onChange={e => setVisibleCols(prev => ({ ...prev, [key]: e.target.checked }))} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead className={styles.thead}>
                <tr>
                  <th className={styles.th} onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                    Name <SortIcon field="name" />
                  </th>
                  {visibleCols.startDate && <th className={styles.th}>Start Date</th>}
                  {visibleCols.salary && (
                    <th className={styles.th} onClick={() => handleSort('salary')} style={{ cursor: 'pointer' }}>
                      Salary <SortIcon field="salary" />
                    </th>
                  )}
                  {visibleCols.city && (
                    <th className={styles.th} onClick={() => handleSort('city')} style={{ cursor: 'pointer' }}>
                      City <SortIcon field="city" />
                    </th>
                  )}
                  {visibleCols.department && (
                    <th className={styles.th} onClick={() => handleSort('department')} style={{ cursor: 'pointer' }}>
                      Department <SortIcon field="department" />
                    </th>
                  )}
                  <th className={styles.th} style={{ width: '40px' }} />
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <TableSkeleton rows={8} />
                ) : pageData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className={styles.empty}>
                      <div className={styles.emptyContent}>
                        <div className={styles.emptyIcon}>⊘</div>
                        <p>No employees match your search{hasActiveFilters ? ' or filters' : ''}.</p>
                        {hasActiveFilters && (
                          <button className={styles.resetLink} onClick={resetFilters}>Clear filters</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  pageData.map((emp, i) => {
                    const name     = getName(emp)
                    const idx      = (page - 1) * PAGE_SIZE + i
                    const photoKey = emp.id || emp.name
                    const photo    = photos[photoKey]

                    return (
                      <tr
                        key={emp.id || idx}
                        className={styles.row}
                        onClick={() => navigate(`/details/${idx}`, { state: { employee: emp } })}
                        tabIndex={0}
                        onKeyDown={e => e.key === 'Enter' && navigate(`/details/${idx}`, { state: { employee: emp } })}
                        role="button"
                        aria-label={`View details for ${name}`}
                      >
                        <td className={styles.td}>
                          <div className={styles.nameCell}>
                            {photo ? (
                              <div className={styles.avatarPhoto}>
                                <img src={photo.dataUrl} alt={name} className={styles.avatarImg} />
                                <span className={styles.photoDot} title="Photo captured" />
                              </div>
                            ) : (
                              <div className={styles.avatar}>{getInitials(name)}</div>
                            )}
                            <span className={styles.namePrimary}>{name}</span>
                          </div>
                        </td>
                        {visibleCols.startDate && <td className={styles.td}>{getStartDate(emp)}</td>}
                        {visibleCols.salary && (
                          <td className={[styles.td, styles.mono].join(' ')}>
                            {getSalary(emp) ? formatCurrency(getSalary(emp)) : '—'}
                          </td>
                        )}
                        {visibleCols.city && <td className={styles.td}>{getCity(emp)}</td>}
                        {visibleCols.department && (
                          <td className={styles.td}>
                            <span className={styles.badge}>{getDept(emp)}</span>
                          </td>
                        )}
                        <td className={styles.td}><span className={styles.arrow}>→</span></td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length > PAGE_SIZE && (
            <div className={styles.pagination}>
              <span className={styles.pageInfo}>Page {page} of {totalPages}</span>
              <div className={styles.pageButtons}>
                <button className={styles.pageBtn} disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i
                  return (
                    <button key={p}
                      className={[styles.pageBtn, page === p ? styles.pageActive : ''].join(' ')}
                      onClick={() => setPage(p)}>{p}</button>
                  )
                })}
                <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
