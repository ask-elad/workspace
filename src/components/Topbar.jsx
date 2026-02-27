import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../routes/AuthContext'
import { useTheme } from '../hooks/useTheme'
import styles from './Topbar.module.css'

const NAV_LINKS = [
  { to: '/list',       label: 'Employees' },
  { to: '/chart',      label: 'Bar Chart' },
  { to: '/dept-chart', label: 'Dept Chart' },
  { to: '/map',        label: 'Map View' },
]

export default function Topbar() {
  const { logout, user } = useAuthContext()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/list" className={styles.brand}>
          <span className={styles.brandMark}>WF</span>
          <span className={styles.brandName}>WorkForce</span>
        </Link>

        <nav className={styles.nav} aria-label="Main navigation">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={[styles.navLink, location.pathname === to ? styles.active : ''].join(' ')}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <button onClick={toggle} className={styles.iconBtn} aria-label="Toggle theme"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            {theme === 'light' ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="8" cy="8" r="3.5"/>
                <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.05 3.05l1.06 1.06M11.89 11.89l1.06 1.06M3.05 12.95l1.06-1.06M11.89 4.11l1.06-1.06"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M13.5 9.5A6 6 0 016.5 2.5a6 6 0 100 11 6 6 0 007-4z"/>
              </svg>
            )}
          </button>
          <div className={styles.userChip}>
            <div className={styles.avatar}>{user?.username?.[0]?.toUpperCase()}</div>
            <span className={styles.username}>{user?.username}</span>
          </div>
          <button className={styles.logoutBtn} onClick={() => { logout(); navigate('/login') }}>
            Sign out
          </button>
        </div>
      </div>
    </header>
  )
}
