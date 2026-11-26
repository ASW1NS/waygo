import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import client from '../api/client'
import loginHero from '../assets/login-hero.jpg'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']

function validateFullName(value) {
  const name = value.trim()

  if (!name) return 'Please enter your full name.'
  if (name.length < 2) return 'Name must be at least 2 characters.'
  if (name.length > 150) return 'Name must be 150 characters or fewer.'

  return ''
}

function validateEmail(value) {
  const email = value.trim()

  if (!email) return 'Please enter your email address.'
  if (!EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address, like name@example.com.'
  }

  return ''
}

function validatePassword(value) {
  if (!value) return 'Please enter a password.'
  if (value.length < 8) return 'Use at least 8 characters.'
  if (value.length > 128) return 'Use 128 characters or fewer.'
  if (/^\d+$/.test(value)) return "Your password can't be only numbers."

  return ''
}

function validateConfirmPassword(value, password) {
  if (!value) return 'Please confirm your password.'
  if (value !== password) return "Passwords don't match."

  return ''
}

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: '' }
  if (value.length < 8) return { score: 1, label: STRENGTH_LABELS[1] }

  let score = 1

  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1

  score = Math.min(score, 4)

  return { score, label: STRENGTH_LABELS[score] }
}

export default function UserRegister() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showNotice, setShowNotice] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [apiMessage, setApiMessage] = useState('')
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const submitTimer = useRef(null)

  const strength = getPasswordStrength(form.password)

  useEffect(() => () => clearTimeout(submitTimer.current), [])

  const handleChange = (name) => (event) => {
    const { value } = event.target

    setForm((current) => ({ ...current, [name]: value }))
    setShowNotice(false)
    setErrors((current) => {
      const hasLinkedConfirmError =
        name === 'password' && Boolean(current.confirmPassword)

      if (!current[name] && !hasLinkedConfirmError) return current

      const next = { ...current, [name]: '' }

      if (hasLinkedConfirmError) {
        next.confirmPassword = validateConfirmPassword(
          form.confirmPassword,
          value,
        )
      }

      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) return

    const nextErrors = {
      fullName: validateFullName(form.fullName),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirmPassword: validateConfirmPassword(
        form.confirmPassword,
        form.password,
      ),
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

    // Backend registration is intentionally not connected in this phase.
    // No request is sent, no account is created and no success is simulated.
    setIsSubmitting(true)
    setApiMessage('')
    setShowNotice(false)

    try {
      const response = await client.post('register/', {
        full_name: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })

      setApiMessage(response.data.message)
      setShowNotice(true)
    } catch (error) {
      const backendErrors = error.response?.data

      const message =
        backendErrors?.email?.[0] ||
        backendErrors?.password?.[0] ||
        backendErrors?.full_name?.[0] ||
        backendErrors?.detail ||
        'Registration failed. Please try again.'

    setApiMessage(message)
    setShowNotice(true)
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
              <i className="bi bi-stars" />
              Create your WAYGO account
            </span>

            <h1 className="login-hero__title">
              Your world is waiting to be <em>explored</em>.
            </h1>

            <p className="login-hero__text">
              Create a WAYGO account to save destinations, build smarter
              itineraries, and turn every trip into a story worth telling.
            </p>
          </div>

          <footer className="login-hero__foot">
            <span>Explore · Plan · Wander</span>
            <span>© 2026 WAYGO</span>
          </footer>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-card login-card--register">
          <div className="login-card__brand">
            <BrandLogo size="sm" />
          </div>

          <header>
            <span className="login-card__eyebrow">New explorer</span>
            <h2>Create account</h2>
            <p className="login-card__subtitle">
              Start planning smarter journeys in a few seconds.
            </p>
          </header>

          <form
            className="login-form login-form--register"
            onSubmit={handleSubmit}
            noValidate
          >
            <div
              className={`form-field${errors.fullName ? ' form-field--error' : ''}`}
            >
              <label className="form-field__label" htmlFor="fullName">
                Full name
                <span className="form-field__required">*</span>
              </label>

              <div className="form-field__control">
                <span className="form-field__icon" aria-hidden="true">
                  <i className="bi bi-person" />
                </span>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  className="form-field__input"
                  value={form.fullName}
                  onChange={handleChange('fullName')}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  maxLength={150}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={
                    errors.fullName ? 'fullName-error' : undefined
                  }
                  required
                />
              </div>

              {errors.fullName && (
                <p
                  className="form-field__error"
                  id="fullName-error"
                  role="alert"
                >
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errors.fullName}</span>
                </p>
              )}
            </div>

            <div
              className={`form-field${errors.email ? ' form-field--error' : ''}`}
            >
              <label className="form-field__label" htmlFor="email">
                Email address
                <span className="form-field__required">*</span>
              </label>

              <div className="form-field__control">
                <span className="form-field__icon" aria-hidden="true">
                  <i className="bi bi-envelope" />
                </span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-field__input"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  required
                />
              </div>

              {errors.email && (
                <p className="form-field__error" id="email-error" role="alert">
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div
              className={`form-field${errors.password ? ' form-field--error' : ''}`}
            >
              <label className="form-field__label" htmlFor="password">
                Password
                <span className="form-field__required">*</span>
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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  maxLength={128}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'password-hint password-error'
                      : 'password-hint'
                  }
                  required
                />

                <button
                  type="button"
                  className="form-field__toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  <i
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <p className="form-field__hint" id="password-hint">
                Use 8+ characters with a mix of letters, numbers and symbols.
              </p>

              {form.password && (
                <div className="password-strength" data-score={strength.score}>
                  <div className="password-strength__bars" aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`password-strength__bar${
                          step <= strength.score ? ' is-active' : ''
                        }`}
                      />
                    ))}
                  </div>

                  <span className="password-strength__label" aria-live="polite">
                    <span>Password strength</span>
                    <strong>{strength.label}</strong>
                  </span>
                </div>
              )}

              {errors.password && (
                <p
                  className="form-field__error"
                  id="password-error"
                  role="alert"
                >
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            <div
              className={`form-field${errors.confirmPassword ? ' form-field--error' : ''}`}
            >
              <label className="form-field__label" htmlFor="confirmPassword">
                Confirm password
                <span className="form-field__required">*</span>
              </label>

              <div className="form-field__control">
                <span className="form-field__icon" aria-hidden="true">
                  <i className="bi bi-lock" />
                </span>

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="form-field__input form-field__input--password"
                  value={form.confirmPassword}
                  onChange={handleChange('confirmPassword')}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  maxLength={128}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword
                      ? 'confirmPassword-error'
                      : undefined
                  }
                  required
                />

                <button
                  type="button"
                  className="form-field__toggle"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide password confirmation'
                      : 'Show password confirmation'
                  }
                  aria-pressed={showConfirmPassword}
                >
                  <i
                    className={`bi ${
                      showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {errors.confirmPassword && (
                <p
                  className="form-field__error"
                  id="confirmPassword-error"
                  role="alert"
                >
                  <i className="bi bi-exclamation-circle" aria-hidden="true" />
                  <span>{errors.confirmPassword}</span>
                </p>
              )}
            </div>

            {showNotice && (
              <div className="auth-alert" role="status" aria-live="polite">
                <i className="bi bi-info-circle" aria-hidden="true" />
                <div>
                  <strong className="auth-alert__title">
                    {apiMessage}
                  </strong>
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
                  <span>Creating account…</span>
                </>
              ) : (
                <>
                  Create account
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="login-switch">
            Already have an account? <Link to="/userlogin">Log in</Link>
          </p>

          <p className="login-secure">
            <i className="bi bi-shield-check" aria-hidden="true" />
            Your details stay private and secure
          </p>
        </div>
      </main>
    </div>
  )
}
