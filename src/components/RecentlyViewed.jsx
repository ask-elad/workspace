import { useNavigate } from 'react-router-dom'
import { getInitials, formatCurrency } from '../utils/helpers'
import styles from './RecentlyViewed.module.css'

export default function RecentlyViewed({ recent, onClear, employees }) {
  const navigate = useNavigate()

  if (!recent.length) return null

  const handleClick = (recentEmp) => {
    // Find the full employee object from the loaded list to pass as state
    const full = employees?.find(e =>
      (e.id && e.id === recentEmp.id) || e.name === recentEmp.name
    )
    if (full) {
      const idx = employees.indexOf(full)
      navigate(`/details/${idx}`, { state: { employee: full } })
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className={styles.title}>Recently Viewed</span>
        <button className={styles.clearBtn} onClick={onClear} title="Clear history">
          Clear
        </button>
      </div>
      <div className={styles.list}>
        {recent.map((emp, i) => (
          <button
            key={emp.id || i}
            className={styles.item}
            onClick={() => handleClick(emp)}
            title={`${emp.name} — ${emp.position || emp.department || emp.city}`}
          >
            <div className={styles.avatar}>{getInitials(emp.name)}</div>
            <div className={styles.info}>
              <span className={styles.name}>{emp.name}</span>
              <span className={styles.meta}>{emp.position || emp.city || '—'}</span>
            </div>
            {emp.salary > 0 && (
              <span className={styles.salary}>
                {formatCurrency(emp.salary)}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
