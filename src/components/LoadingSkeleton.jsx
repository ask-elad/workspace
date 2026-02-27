import styles from './LoadingSkeleton.module.css'

export function SkeletonLine({ width = '100%', height = '16px' }) {
  return (
    <div
      className={`skeleton ${styles.line}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}

export function SkeletonRow() {
  return (
    <tr className={styles.skeletonRow} aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className={styles.cell}>
          <div className={`skeleton ${styles.cellLine}`} />
        </td>
      ))}
    </tr>
  )
}

export function TableSkeleton({ rows = 8 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </>
  )
}

export function CardSkeleton() {
  return (
    <div className={styles.cardSkeleton} aria-label="Loading...">
      <div className={styles.headerLine}>
        <div className={`skeleton ${styles.avatar}`} />
        <div className={styles.headerText}>
          <div className={`skeleton ${styles.nameLine}`} />
          <div className={`skeleton ${styles.subLine}`} />
        </div>
      </div>
      <div className={styles.fields}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={styles.fieldSkeleton}>
            <div className={`skeleton ${styles.fieldLabel}`} />
            <div className={`skeleton ${styles.fieldValue}`} />
          </div>
        ))}
      </div>
    </div>
  )
}
