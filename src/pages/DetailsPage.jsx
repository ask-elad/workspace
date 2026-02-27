import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Topbar from '../components/Topbar'
import Card, { CardSection, FieldRow } from '../components/Card'
import Button from '../components/Button'
import { getInitials, formatCurrency } from '../utils/helpers'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'
import styles from './DetailsPage.module.css'

const PHOTO_STORAGE_KEY = 'wf_photos'

function loadPhotos() {
  try {
    return JSON.parse(localStorage.getItem(PHOTO_STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

function savePhoto(employeeId, dataUrl) {
  const all = loadPhotos()
  all[employeeId] = { dataUrl, capturedAt: new Date().toISOString() }
  localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(all))
}

function buildFieldGroups(emp) {
  return {
    'Identity': [
      { label: 'Employee ID', value: emp.id },
      { label: 'Name', value: emp.name },
    ].filter(f => f.value),
    'Job': [
      { label: 'Position', value: emp.position },
      { label: 'Department', value: emp.department },
      { label: 'Start Date', value: emp.start_date },
    ].filter(f => f.value),
    'Location': [
      { label: 'City', value: emp.city },
    ].filter(f => f.value),
    'Compensation': [
      { label: 'Annual Salary', value: emp.salary ? formatCurrency(emp.salary) : null },
    ].filter(f => f.value),
  }
}

export default function DetailsPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [cameraOpen, setCameraOpen] = useState(false)
  const [existingPhoto, setExistingPhoto] = useState(null)
  const { push } = useRecentlyViewed()

  const employee = state?.employee

  useEffect(() => {
    if (!employee) {
      navigate('/list', { replace: true })
      return
    }
    push(employee)
    const photos = loadPhotos()
    const key = employee.id || employee.name
    if (photos[key]) {
      setExistingPhoto(photos[key])
    }
  }, [employee, navigate, push])

  if (!employee) return null

  const fieldGroups = buildFieldGroups(employee)
  const photoKey = employee.id || employee.name

  const handleCapture = (photo) => {
    savePhoto(photoKey, photo)
    setCameraOpen(false)
    navigate('/photo', { state: { photo, employee } })
  }

  return (
    <div className={styles.layout}>
      <Topbar />
      <main className={styles.main}>
        <div className={styles.container}>
          <div className={styles.backRow}>
            <button className={styles.backBtn} onClick={() => navigate('/list')}>
              ← Back to employees
            </button>
          </div>

          <div className={styles.grid}>
            <div className={styles.sidebar}>
              <Card className={styles.profileCard}>
                <div className={styles.profileTop}>
                  {existingPhoto ? (
                    <div className={styles.profilePhotoWrap}>
                      <img
                        src={existingPhoto.dataUrl}
                        alt={employee.name}
                        className={styles.profilePhoto}
                      />
                      <span className={styles.photoCapturedBadge}>
                        📷 {new Date(existingPhoto.capturedAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  ) : (
                    <div className={styles.profileAvatar}>
                      {getInitials(employee.name)}
                    </div>
                  )}
                  <h1 className={styles.profileName}>{employee.name}</h1>
                  {employee.position && (
                    <span className={styles.profileRole}>{employee.position}</span>
                  )}
                  {employee.department && (
                    <span className={styles.profileDept}>{employee.department}</span>
                  )}
                </div>
                <div className={styles.profileActions}>
                  <Button fullWidth onClick={() => setCameraOpen(true)}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="1" y="4" width="12" height="9" rx="1.5"/>
                      <circle cx="7" cy="8.5" r="2.5"/>
                      <path d="M4.5 4l.75-1.5h3.5L9.5 4"/>
                    </svg>
                    {existingPhoto ? 'Retake Photo' : 'Capture Photo'}
                  </Button>
                  {existingPhoto && (
                    <Button
                      variant="secondary"
                      fullWidth
                      onClick={() => navigate('/photo', { state: { photo: existingPhoto.dataUrl, employee } })}
                    >
                      View Photo
                    </Button>
                  )}
                </div>
              </Card>
            </div>

            <div className={styles.content}>
              {Object.entries(fieldGroups).map(([group, fields]) =>
                fields.length > 0 ? (
                  <Card key={group} className={styles.detailCard}>
                    <CardSection title={group}>
                      {fields.map(({ label, value }) => (
                        <FieldRow key={label} label={label} value={value} />
                      ))}
                    </CardSection>
                  </Card>
                ) : null
              )}
            </div>
          </div>
        </div>
      </main>

      {cameraOpen && (
        <CameraModal
          onClose={() => setCameraOpen(false)}
          onCapture={handleCapture}
        />
      )}
    </div>
  )
}

function CameraModal({ onClose, onCapture }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false })
      .then(stream => {
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play()
            setReady(true)
          }
        }
      })
      .catch(err => setError('Camera access denied: ' + err.message))

    return () => streamRef.current?.getTracks().forEach(t => t.stop())
  }, [])

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    onCapture(canvas.toDataURL('image/png'))
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal aria-label="Camera">
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Capture Photo</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M2 2l10 10M12 2L2 12"/>
            </svg>
          </button>
        </div>
        <div className={styles.cameraArea}>
          {error ? (
            <div className={styles.cameraError}><p>{error}</p></div>
          ) : (
            <video ref={videoRef} autoPlay playsInline muted className={styles.video} />
          )}
          <canvas ref={canvasRef} hidden />
        </div>
        <div className={styles.modalFooter}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={capture} disabled={!ready || !!error}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="7" r="6"/><circle cx="7" cy="7" r="2.5"/>
            </svg>
            Capture
          </Button>
        </div>
      </div>
    </div>
  )
}
