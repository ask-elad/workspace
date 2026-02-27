import { useState, useEffect } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  ResponsiveContainer, Sector,
} from 'recharts'
import toast from 'react-hot-toast'
import { fetchEmployees } from '../services/api'
import Topbar from '../components/Topbar'
import Card from '../components/Card'
import { SkeletonLine } from '../components/LoadingSkeleton'
import { formatCurrency } from '../utils/helpers'
import styles from './DeptChartPage.module.css'

const COLORS = [
  '#2a6049', '#4a9b79', '#e67e22', '#2980b9',
  '#8e44ad', '#c0392b', '#16a085', '#d68910',
  '#1a5276', '#6c3483',
]

const RADIAN = Math.PI / 180

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      fontSize={11} fontWeight={700} fontFamily="DM Sans, sans-serif">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props
  return (
    <g>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius - 4} outerRadius={outerRadius + 8}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  )
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className={styles.tooltip}>
      <p className={styles.ttDept}>{d.department}</p>
      <p className={styles.ttCount}>{d.count} employees</p>
      <p className={styles.ttSalary}>Avg: {formatCurrency(d.avgSalary)}</p>
      <p className={styles.ttTotal}>Total: {formatCurrency(d.totalSalary)}</p>
    </div>
  )
}

export default function DeptChartPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(null)
  const [view, setView] = useState('count')

  useEffect(() => {
    fetchEmployees()
      .then(data => setEmployees(data))
      .catch(() => toast.error('Failed to load chart data.'))
      .finally(() => setLoading(false))
  }, [])

  const deptData = (() => {
    const map = {}
    employees.forEach(e => {
      const d = e.department || 'General'
      if (!map[d]) map[d] = { department: d, count: 0, totalSalary: 0 }
      map[d].count++
      map[d].totalSalary += parseFloat(e.salary) || 0
    })
    return Object.values(map)
      .map(d => ({ ...d, avgSalary: d.count ? d.totalSalary / d.count : 0 }))
      .sort((a, b) => b.count - a.count)
  })()

  const totalEmployees = deptData.reduce((s, d) => s + d.count, 0)
  const totalSalary = deptData.reduce((s, d) => s + d.totalSalary, 0)

  const pieData = deptData.map(d => ({
    ...d,
    value: view === 'count' ? d.count : d.totalSalary,
  }))

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>

          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Department Overview</h1>
              <p className={styles.subtitle}>
                {loading ? 'Loading…' : `${totalEmployees} employees across ${deptData.length} departments`}
              </p>
            </div>
            <div className={styles.segmented}>
              <button
                className={[styles.seg, view === 'count' ? styles.segActive : ''].join(' ')}
                onClick={() => setView('count')}
              >By Headcount</button>
              <button
                className={[styles.seg, view === 'salary' ? styles.segActive : ''].join(' ')}
                onClick={() => setView('salary')}
              >By Salary</button>
            </div>
          </div>

          <div className={styles.grid}>
            {/* Donut chart */}
            <Card className={styles.chartCard}>
              {loading ? (
                <div className={styles.loadingWrap}>
                  <div className={`skeleton ${styles.skeletonCircle}`} />
                </div>
              ) : (
                <>
                  <div className={styles.centerLabel}>
                    <span className={styles.centerNum}>{totalEmployees}</span>
                    <span className={styles.centerSub}>employees</span>
                  </div>
                  <ResponsiveContainer width="100%" height={360}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius="42%"
                        outerRadius="68%"
                        dataKey="value"
                        labelLine={false}
                        label={renderCustomLabel}
                        activeIndex={activeIndex}
                        activeShape={renderActiveShape}
                        onMouseEnter={(_, i) => setActiveIndex(i)}
                        onMouseLeave={() => setActiveIndex(null)}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend
                        formatter={(value) => (
                          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontFamily: 'DM Sans' }}>
                            {value}
                          </span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </>
              )}
            </Card>

            {/* Department breakdown table */}
            <div className={styles.sidebar}>
              <Card className={styles.tableCard}>
                <h3 className={styles.tableTitle}>Breakdown</h3>
                {loading ? (
                  <div className={styles.loadingList}>
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className={styles.loadRow}>
                        <SkeletonLine width="50%" height="13px" />
                        <SkeletonLine width="25%" height="13px" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.deptList}>
                    {deptData.map((d, i) => (
                      <div
                        key={d.department}
                        className={[styles.deptRow, activeIndex === i ? styles.deptRowActive : ''].join(' ')}
                        onMouseEnter={() => setActiveIndex(i)}
                        onMouseLeave={() => setActiveIndex(null)}
                      >
                        <div className={styles.deptDot} style={{ background: COLORS[i % COLORS.length] }} />
                        <div className={styles.deptInfo}>
                          <span className={styles.deptName}>{d.department}</span>
                          <div className={styles.deptBar}>
                            <div
                              className={styles.deptBarFill}
                              style={{
                                width: `${(d.count / totalEmployees) * 100}%`,
                                background: COLORS[i % COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                        <div className={styles.deptStats}>
                          <span className={styles.deptCount}>{d.count}</span>
                          <span className={styles.deptAvg}>{formatCurrency(d.avgSalary)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Summary totals */}
              {!loading && (
                <Card className={styles.summaryCard}>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Total Headcount</span>
                    <span className={styles.summaryVal}>{totalEmployees}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Total Salary Bill</span>
                    <span className={styles.summaryVal}>{formatCurrency(totalSalary)}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Company Avg Salary</span>
                    <span className={styles.summaryVal}>{formatCurrency(totalSalary / totalEmployees)}</span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>Departments</span>
                    <span className={styles.summaryVal}>{deptData.length}</span>
                  </div>
                </Card>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}
