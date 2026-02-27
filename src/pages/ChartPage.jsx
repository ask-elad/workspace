import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LabelList,
} from 'recharts'
import toast from 'react-hot-toast'
import { fetchEmployees } from '../services/api'
import Topbar from '../components/Topbar'
import Card from '../components/Card'
import { SkeletonLine } from '../components/LoadingSkeleton'
import styles from './ChartPage.module.css'

function getSalary(emp) {
  return parseFloat(emp.salary || emp.employee_salary || emp.annual_salary || emp.ctc || 0) || 0
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const { fullName, position, city, salary } = payload[0].payload
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipName}>{fullName}</p>
      {position && <p className={styles.tooltipRole}>{position}</p>}
      {city && <p className={styles.tooltipCity}>📍 {city}</p>}
      <p className={styles.tooltipSalary}>${salary.toLocaleString('en-US')}</p>
    </div>
  )
}

const BarLabel = ({ x, y, width, value, showCount }) => {
  if (!showCount) return null
  const formatted = value >= 1000000
    ? `$${(value / 1000000).toFixed(1)}M`
    : `$${(value / 1000).toFixed(0)}k`
  return (
    <text
      x={x + width / 2}
      y={y - 5}
      textAnchor="middle"
      fontSize={10}
      fontFamily="var(--font-mono)"
      fill="var(--color-text-muted)"
    >
      {formatted}
    </text>
  )
}

export default function ChartPage() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [highlighted, setHighlighted] = useState(null)
  const [showCount, setShowCount] = useState(10)
  const [sortBy, setSortBy] = useState('salary')
  const [showLabels, setShowLabels] = useState(true)

  useEffect(() => {
    fetchEmployees()
      .then(data => setEmployees(data))
      .catch(() => toast.error('Failed to load chart data.'))
      .finally(() => setLoading(false))
  }, [])

  const allWithSalary = employees.filter(e => getSalary(e) > 0)
  const maxCount = allWithSalary.length

  const chartData = [...allWithSalary]
    .sort((a, b) => sortBy === 'salary' ? getSalary(b) - getSalary(a) : a.name.localeCompare(b.name))
    .slice(0, showCount)
    .map((e, i) => ({
      name: (e.name || '').split(' ')[0].slice(0, 8),
      fullName: e.name || 'Unknown',
      position: e.position || '',
      city: e.city || '',
      salary: getSalary(e),
      index: i,
    }))

  const maxSalary = Math.max(...chartData.map(d => d.salary), 1)

  const barSize = showCount <= 10 ? 32 : showCount <= 20 ? 22 : showCount <= 35 ? 16 : 12

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Salary Overview</h1>
              <p className={styles.subtitle}>
                Showing {chartData.length} of {maxCount} employees
              </p>
            </div>
          </div>

          <div className={styles.grid}>
            <Card className={styles.chartCard}>
              {loading ? (
                <div className={styles.loadingChart}>
                  <SkeletonLine height="260px" />
                </div>
              ) : chartData.length === 0 ? (
                <div className={styles.empty}><p>No salary data available.</p></div>
              ) : (
                <>
                  {/* Controls */}
                  <div className={styles.controls}>
                    <div className={styles.sliderGroup}>
                      <label className={styles.sliderLabel}>
                        Employees shown: <strong>{showCount}</strong>
                      </label>
                      <input
                        type="range"
                        min={5}
                        max={maxCount}
                        step={1}
                        value={showCount}
                        onChange={e => setShowCount(Number(e.target.value))}
                        className={styles.slider}
                      />
                      <div className={styles.sliderTicks}>
                        <span>5</span>
                        <span>{Math.round(maxCount / 2)}</span>
                        <span>{maxCount}</span>
                      </div>
                    </div>

                    <div className={styles.controlRight}>
                      <div className={styles.segmented}>
                        <button
                          className={[styles.seg, sortBy === 'salary' ? styles.segActive : ''].join(' ')}
                          onClick={() => setSortBy('salary')}
                        >
                          By Salary
                        </button>
                        <button
                          className={[styles.seg, sortBy === 'name' ? styles.segActive : ''].join(' ')}
                          onClick={() => setSortBy('name')}
                        >
                          By Name
                        </button>
                      </div>
                      <label className={styles.toggleLabel}>
                        <input
                          type="checkbox"
                          checked={showLabels}
                          onChange={e => setShowLabels(e.target.checked)}
                        />
                        Labels
                      </label>
                    </div>
                  </div>

                  {/* Chart */}
                  <div className={styles.chartWrap}>
                    <ResponsiveContainer width="100%" height={Math.max(300, showCount * 12)}>
                      <BarChart
                        data={chartData}
                        margin={{ top: showLabels ? 24 : 8, right: 16, left: 0, bottom: showCount > 20 ? 40 : 8 }}
                        onMouseLeave={() => setHighlighted(null)}
                      >
                        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 0" />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fontSize: showCount > 25 ? 9 : 11,
                            fill: 'var(--color-text-muted)',
                            fontFamily: 'var(--font-sans)',
                          }}
                          angle={showCount > 20 ? -35 : 0}
                          textAnchor={showCount > 20 ? 'end' : 'middle'}
                          dy={showCount > 20 ? 4 : 6}
                          interval={0}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, fill: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}
                          tickFormatter={v => v >= 1000000 ? `$${(v/1000000).toFixed(1)}M` : `$${(v/1000).toFixed(0)}k`}
                          width={58}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-surface-alt)' }} />
                        <Bar
                          dataKey="salary"
                          radius={[3, 3, 0, 0]}
                          maxBarSize={barSize}
                          onMouseEnter={(_, index) => setHighlighted(index)}
                        >
                          {showLabels && (
                            <LabelList
                              dataKey="salary"
                              content={<BarLabel showCount={showLabels} />}
                            />
                          )}
                          {chartData.map((_, i) => (
                            <Cell
                              key={i}
                              fill={
                                highlighted === null || highlighted === i
                                  ? 'var(--color-accent)'
                                  : 'var(--color-accent-light)'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </Card>

            {/* Rankings sidebar */}
            <div className={styles.sidebar}>
              <Card className={styles.listCard}>
                <h3 className={styles.listTitle}>Rankings</h3>
                {loading ? (
                  <div className={styles.listLoading}>
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className={styles.listLoadRow}>
                        <SkeletonLine width="60%" height="13px" />
                        <SkeletonLine width="28%" height="13px" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <ol className={styles.rankList}>
                    {chartData.map((emp, i) => (
                      <li
                        key={i}
                        className={[styles.rankItem, highlighted === i ? styles.rankHighlighted : ''].join(' ')}
                        onMouseEnter={() => setHighlighted(i)}
                        onMouseLeave={() => setHighlighted(null)}
                      >
                        <span className={[
                          styles.rankNum,
                          i === 0 ? styles.gold : i === 1 ? styles.silver : i === 2 ? styles.bronze : ''
                        ].join(' ')}>
                          {i + 1}
                        </span>
                        <span className={styles.rankName}>{emp.fullName}</span>
                        <span className={styles.rankSalary}>
                          {emp.salary >= 1000000
                            ? `$${(emp.salary / 1000000).toFixed(2)}M`
                            : `$${(emp.salary / 1000).toFixed(0)}k`}
                        </span>
                        <div
                          className={styles.rankBar}
                          style={{ width: `${(emp.salary / maxSalary) * 100}%` }}
                        />
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
