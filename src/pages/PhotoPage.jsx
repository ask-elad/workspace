import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Topbar from '../components/Topbar'
import Button from '../components/Button'
import Card from '../components/Card'
import { downloadBase64Image, getInitials } from '../utils/helpers'
import styles from './PhotoPage.module.css'

export default function PhotoPage() {
  const { state } = useLocation()
  const navigate = useNavigate()

  const { photo, employee } = state || {}

  useEffect(() => {
    if (!photo || !employee) navigate('/list', { replace: true })
  }, [photo, employee, navigate])

  if (!photo || !employee) return null

  const name = employee.name || 'Employee'

  const handleDownload = () => {
    downloadBase64Image(photo, `${name.replace(/\s+/g, '_')}_photo.png`)
  }

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.backRow}>
            <button className={styles.backBtn} onClick={() => navigate(-1)}>
              ← Back to details
            </button>
          </div>

          <div className={styles.grid}>
            <div className={styles.photoWrap}>
              <div className={styles.photoCard}>
                <img src={photo} alt={`Captured photo of ${name}`} className={styles.photo} />
                <div className={styles.photoBadge}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M2 10l2-2 2 2 4-6"/>
                  </svg>
                  Captured · {new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              </div>
            </div>

            <div className={styles.info}>
              <Card>
                <div className={styles.employeeInfo}>
                  <div className={styles.avatar}>{getInitials(name)}</div>
                  <div>
                    <p className={styles.label}>Captured for</p>
                    <h2 className={styles.name}>{name}</h2>
                    {employee.position && <p className={styles.dept}>{employee.position}</p>}
                    {employee.department && <p className={styles.dept}>{employee.department}</p>}
                  </div>
                </div>
              </Card>

              <Card className={styles.actionsCard}>
                <h3 className={styles.actionsTitle}>Actions</h3>
                <p className={styles.actionsDesc}>
                  This photo is saved to your browser and will persist across sessions.
                </p>
                <div className={styles.buttons}>
                  <Button fullWidth onClick={handleDownload}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M7 1v8M4 7l3 3 3-3M2 11.5h10"/>
                    </svg>
                    Download Photo
                  </Button>
                  <Button variant="secondary" fullWidth onClick={() => navigate(-1)}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 4a5 5 0 110 6"/><path d="M1 4h3V1"/>
                    </svg>
                    Retake Photo
                  </Button>
                </div>
              </Card>

              <Card>
                <h3 className={styles.metaTitle}>Photo Details</h3>
                <div className={styles.metaRows}>
                  <div className={styles.metaRow}>
                    <span className={styles.metaLabel}>Format</span>
                    <span className={styles.metaVal}>PNG</span>
                  </div>
                  <div className={styles.metaRow}>
                    <span className={styles.metaLabel}>Storage</span>
                    <span className={styles.metaVal}>localStorage (persisted)</span>
                  </div>
                  <div className={styles.metaRow}>
                    <span className={styles.metaLabel}>Employee</span>
                    <span className={styles.metaVal}>{name}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
