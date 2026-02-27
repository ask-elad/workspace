import { useMemo } from 'react'
import { formatCurrency } from '../utils/helpers'
import styles from './AnalyticsDashboard.module.css'

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={[styles.card, accent ? styles.accent : ''].join(' ')}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
    </div>
  )
}

export default function AnalyticsDashboard({ employees, loading }) {
  const stats = useMemo(() => {
    if (!employees.length) return null

    const salaries = employees.map(e => parseFloat(e.salary) || 0).filter(s => s > 0)
    const totalSalary = salaries.reduce((a, b) => a + b, 0)
    const avgSalary = salaries.length ? totalSalary / salaries.length : 0
    const maxSalary = Math.max(...salaries)
    const maxEmp = employees.find(e => parseFloat(e.salary) === maxSalary)

    // City breakdown
    const cityCounts = {}
    employees.forEach(e => { if (e.city) cityCounts[e.city] = (cityCounts[e.city] || 0) + 1 })
    const topCity = Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]

    // Department breakdown
    const deptCounts = {}
    employees.forEach(e => { if (e.department) deptCounts[e.department] = (deptCounts[e.department] || 0) + 1 })
    const topDept = Object.entries(deptCounts).sort((a, b) => b[1] - a[1])[0]

    const uniqueCities = Object.keys(cityCounts).length

    return { totalSalary, avgSalary, maxSalary, maxEmp, topCity, topDept, uniqueCities }
  }, [employees])

  if (loading) {
    return (
      <div className={styles.grid}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={`skeleton ${styles.skeletonCard}`} />
        ))}
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className={styles.grid}>
      <StatCard
        label="Total Employees"
        value={employees.length}
        sub={`Across ${stats.uniqueCities} cities`}
        accent
      />
      <StatCard
        label="Avg. Salary"
        value={formatCurrency(stats.avgSalary)}
        sub="Per employee"
      />
      <StatCard
        label="Highest Paid"
        value={formatCurrency(stats.maxSalary)}
        sub={stats.maxEmp?.name || '—'}
      />
      <StatCard
        label="Top City"
        value={stats.topCity?.[0] || '—'}
        sub={`${stats.topCity?.[1]} employees`}
      />
      <StatCard
        label="Top Department"
        value={stats.topDept?.[0] || '—'}
        sub={`${stats.topDept?.[1]} employees`}
      />
    </div>
  )
}
