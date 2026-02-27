import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuthContext } from '../routes/AuthContext'
import Button from '../components/Button'
import styles from './LoginPage.module.css'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuthContext()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  if (isAuthenticated) return <Navigate to="/list" replace />

  const validate = () => {
    const errs = {}
    if (!form.username.trim()) errs.username = 'Username is required.'
    if (!form.password) errs.password = 'Password is required.'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAuthError('')

    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }

    setLoading(true)
    await new Promise(r => setTimeout(r, 500))
    const result = login(form.username.trim(), form.password)
    setLoading(false)

    if (result.success) {
      navigate('/list', { replace: true })
    } else {
      setAuthError(result.error)
    }
  }

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
    if (authError) setAuthError('')
  }

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.leftContent}>
          <div className={styles.brand}>
            <div className={styles.brandMark}>WF</div>
            <span className={styles.brandName}>WorkForce</span>
          </div>
          <h1 className={styles.tagline}>People operations, simplified.</h1>
          <p className={styles.subtext}>
            A unified dashboard for managing your team — directory, analytics, and more.
          </p>
          <ul className={styles.featureList}>
            {['Employee directory with search', 'Salary analytics & charts', 'Geographic team map', 'Secure, session-based access'].map(f => (
              <li key={f} className={styles.featureItem}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.formCard}>
          <div className={styles.formHeader}>
            <h2 className={styles.formTitle}>Sign in</h2>
            <p className={styles.formSub}>Enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className={styles.form}>
            <div className={styles.field}>
              <label htmlFor="username" className={styles.label}>Username</label>
              <input
                id="username"
                type="text"
                className={[styles.input, errors.username ? styles.inputError : ''].join(' ')}
                value={form.username}
                onChange={e => handleChange('username', e.target.value)}
                placeholder="Enter username"
                autoComplete="username"
                autoFocus
                aria-describedby={errors.username ? 'username-error' : undefined}
              />
              {errors.username && (
                <span id="username-error" className={styles.fieldError}>{errors.username}</span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={[styles.input, errors.password ? styles.inputError : ''].join(' ')}
                  value={form.password}
                  onChange={e => handleChange('password', e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className={styles.eyeBtn}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M2 2l12 12M6.5 6.6A2 2 0 0010 10"/>
                      <path d="M3.5 4.9C2.3 5.9 1.4 7 1 8c1 2.5 4 4.5 7 4.5a7 7 0 003.3-.8M6 2.5A7.4 7.4 0 018 2c3 0 6 2 7 6-.4 1-.9 2-1.7 2.8"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <ellipse cx="8" cy="8" rx="7" ry="4.5"/>
                      <circle cx="8" cy="8" r="2"/>
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <span id="password-error" className={styles.fieldError}>{errors.password}</span>
              )}
            </div>

            {authError && (
              <div className={styles.authError} role="alert">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M7 4v3.5M7 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                {authError}
              </div>
            )}

            <Button type="submit" fullWidth loading={loading} size="lg">
              Sign in
            </Button>
          </form>

          <p className={styles.hint}>
            Demo credentials: <code>testuser</code> / <code>Test123</code>
          </p>
        </div>
      </div>
    </div>
  )
}
