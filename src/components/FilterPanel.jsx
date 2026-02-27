import { useMemo } from 'react'
import { formatCurrency } from '../utils/helpers'
import styles from './FilterPanel.module.css'

export default function FilterPanel({ employees, filters, onChange, onReset }) {
  const { cities, departments, salaryMin, salaryMax } = useMemo(() => {
    const citySet = new Set()
    const deptSet = new Set()
    let min = Infinity, max = 0
    employees.forEach(e => {
      if (e.city) citySet.add(e.city)
      if (e.department) deptSet.add(e.department)
      const s = parseFloat(e.salary) || 0
      if (s > 0) { min = Math.min(min, s); max = Math.max(max, s) }
    })
    return {
      cities: [...citySet].sort(),
      departments: [...deptSet].sort(),
      salaryMin: min === Infinity ? 0 : min,
      salaryMax: max,
    }
  }, [employees])

  const hasActiveFilters = filters.city || filters.department ||
    filters.salaryRange[0] > salaryMin || filters.salaryRange[1] < salaryMax

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>Filters</span>
        {hasActiveFilters && (
          <button className={styles.resetBtn} onClick={onReset}>
            Clear all
          </button>
        )}
      </div>

      <div className={styles.fields}>
        {/* City filter */}
        <div className={styles.field}>
          <label className={styles.label}>City</label>
          <select
            className={styles.select}
            value={filters.city}
            onChange={e => onChange({ ...filters, city: e.target.value })}
          >
            <option value="">All cities</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Department filter */}
        <div className={styles.field}>
          <label className={styles.label}>Department</label>
          <select
            className={styles.select}
            value={filters.department}
            onChange={e => onChange({ ...filters, department: e.target.value })}
          >
            <option value="">All departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        {/* Salary range */}
        <div className={styles.field}>
          <label className={styles.label}>
            Min Salary
            <span className={styles.rangeVal}>{formatCurrency(filters.salaryRange[0])}</span>
          </label>
          <input
            type="range"
            className={styles.range}
            min={salaryMin}
            max={salaryMax}
            step={10000}
            value={filters.salaryRange[0]}
            onChange={e => onChange({
              ...filters,
              salaryRange: [Math.min(Number(e.target.value), filters.salaryRange[1] - 10000), filters.salaryRange[1]]
            })}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Max Salary
            <span className={styles.rangeVal}>{formatCurrency(filters.salaryRange[1])}</span>
          </label>
          <input
            type="range"
            className={styles.range}
            min={salaryMin}
            max={salaryMax}
            step={10000}
            value={filters.salaryRange[1]}
            onChange={e => onChange({
              ...filters,
              salaryRange: [filters.salaryRange[0], Math.max(Number(e.target.value), filters.salaryRange[0] + 10000)]
            })}
          />
        </div>
      </div>

      {hasActiveFilters && (
        <div className={styles.activeTags}>
          {filters.city && (
            <span className={styles.tag}>
              📍 {filters.city}
              <button onClick={() => onChange({ ...filters, city: '' })}>✕</button>
            </span>
          )}
          {filters.department && (
            <span className={styles.tag}>
              🏢 {filters.department}
              <button onClick={() => onChange({ ...filters, department: '' })}>✕</button>
            </span>
          )}
          {(filters.salaryRange[0] > salaryMin || filters.salaryRange[1] < salaryMax) && (
            <span className={styles.tag}>
              💰 Salary filtered
              <button onClick={() => onChange({ ...filters, salaryRange: [salaryMin, salaryMax] })}>✕</button>
            </span>
          )}
        </div>
      )}
    </div>
  )
}
