import styles from './Card.module.css'

export default function Card({ children, className = '', padding = 'md', ...rest }) {
  return (
    <div
      className={[styles.card, styles[`pad-${padding}`], className].join(' ')}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardSection({ title, children }) {
  return (
    <div className={styles.section}>
      {title && <h3 className={styles.sectionTitle}>{title}</h3>}
      {children}
    </div>
  )
}

export function FieldRow({ label, value }) {
  return (
    <div className={styles.fieldRow}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value ?? '—'}</span>
    </div>
  )
}
