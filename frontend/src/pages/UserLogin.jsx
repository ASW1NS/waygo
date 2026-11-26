import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import loginHero from '../assets/login-hero.jpg'
import client from '../api/client'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/

function getEmailError(value) {
  const email = value.trim()

  if (!email) return 'Please enter your email address.'
  if (!EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address, like name@example.com.'
  }

  return ''
}

function getPasswordError(value) {
  return value ? '' : 'Please enter your password.'
}

export default function UserLogin() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const submitTimer = useRef(null)

  useEffect(() => () => clearTimeout(submitTimer.current), [])

  useEffect(() => {
  client
    .get('health/')
    .then((response) => {
      console.log('WAYGO Backend:', response.data)
    })
    .catch((error) => {
      console.error('Backend connection failed:', error)
    })
}, [])

  const handleChange = (name) => (event) => {
    const { value } = event.target

    setForm((current) => ({ ...current, [name]: value }))
    setShowNotice(false)
    setErrors((current) => (current[name] ? { ...current, [name]: '' } : current))
  }

  

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) 
      return

    const nextErrors = {
      email: getEmailError(form.email),
      password: getPasswordError(form.password),
    }

    const cleanedErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, message]) => Boolean(message)),
    )

    setErrors(cleanedErrors)
    setShowNotice(false)

    const [firstInvalidField] = Object.keys(cleanedErrors)

    if (firstInvalidField) {
      document.getElementById(firstInvalidField)?.focus()
      return
    }

    // Backend authentication is intentionally not connected in this phase.
    // No credentials are sent and no session or successful response is faked.
    setIsSubmitting(true)
    setApiMessage('')
    clearTimeout(submitTimer.current)

    try {
      const response = await client.post('login/', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })

      const { access, refresh, user } = response.data

      sessionStorage.setItem('access_token', access)
      sessionStorage.setItem('refresh_token', refresh)
      sessionStorage.setItem('user', JSON.stringify(user))

      console.log('WAYGO Login successful:', user)
      navigate('/dashboard')

  } catch (error) {

    const backendErrors = error.response?.data

    const message =
      backendErrors?.non_field_errors?.[0] ||
      backendErrors?.email?.[0] ||
      backendErrors?.password?.[0] ||
      backendErrors?.detail ||
      'Unable to connect to the server. Please try again.'

    setApiMessage(message)
    setShowNotice(true)
    
    console.error('Login failed:', error)
  } finally {
    setIsSubmitting(false)
  }
    
  }

  return (
    <div className="login-shell">
      <aside className="login-hero">
        <div
          className="login-hero__media"
          style={{ backgroundImage: `url(${loginHero})` }}
        />
        <div className="login-hero__overlay" />

        <div className="login-hero__content">
          <span className="hero-compass">
            <i className="bi bi-compass" />
          </span>

          <header className="login-hero__top">
            <BrandLogo theme="light" />
          </header>

          <div className="login-hero__body">
            <span className="login-hero__eyebrow">
              <i className="bi bi-stars"  />
              AI-powered intelligent travel planning
            </span>

            <h1 className="login-hero__title">
              Your next <em>adventure</em> starts here.
            </h1>

            <p className="login-hero__text">
              Discover destinations, plan smarter journeys, and create unforgettable
              travel experiences with WAYGO.
            </p>

          </div>

          <footer className="login-hero__foot">
            <span>Explore · Plan · Wander</span>
            <span>© 2026 WAYGO</span>
          </footer>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-card">
          <div className="login-card__brand">
            <BrandLogo size="sm" />
          </div>

          <header>
            <span className="login-card__eyebrow">Member access</span>
            <h2>Welcome</h2>
            <p className="login-card__subtitle">Sign in to continue your journey.</p>
          </header>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className={`form-field${errors.email ? ' form-field--error' : ''}`}>
              <label className="form-field__label">
                <span>
                  Email Address
                  <span className="form-field__required" >
                    {' '}
                    *
                  </span>
                </span>
              </label>

              <div className="form-field__control">
                <span className="form-field__icon" >
                  <i className="bi bi-envelope" />
                </span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-field__input"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  required
               
                />
              </div>

              {errors.email && (
                <p className="form-field__error" id="email-error" >
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div className={`form-field${errors.password ? ' form-field--error' : ''}`}>
              <label className="form-field__label">
                <span>
                  Password
                  <span className="form-field__required" >
                    {' '}
                    *
                  </span>
                </span>
              </label>

              <div className="form-field__control">
                <span className="form-field__icon" aria-hidden="true">
                  <i className="bi bi-lock" />
                </span>

                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-field__input form-field__input--password"
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                 
                />

                <button
                  type="button"
                  className="form-field__toggle"
                  onClick={() => setShowPassword((current) => !current)}
            
                >
                  <i
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                  />
                </button>
              </div>

              {errors.password && (
                <p className="form-field__error" id="password-error" >
                  <i className="bi bi-exclamation-circle"  />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            {showNotice && (
              <div className="auth-alert" role="status" aria-live="polite">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <div>
                  <strong className="auth-alert__title">{apiMessage}</strong>
        
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-waygo"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner-border" aria-hidden="true" />
                  <span>Logging in…</span>
                </>
              ) : (
                <>
                  Log in
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="login-switch">
            Don&apos;t have an account? <Link to="/userregister">Register</Link>
          </p>

        

          <p className="login-secure">
            <i className="bi bi-shield-check" aria-hidden="true" />
            Secure, private and built for explorers
          </p>
        </div>
      </main>
    </div>
  )
}
