import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import loginHero from '../assets/login-hero.jpg'
import planJourneyImg from '../assets/dashboard/plan-journey.jpg'
import exploreWorldImg from '../assets/dashboard/explore-world.jpg'
import travelCollectionImg from '../assets/dashboard/travel-collection.jpg'
import '../styles/dashboard.css'

function readStoredUser() {
  try {
    const stored = sessionStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  } catch {
    return null
  }
}

function humanizeName(value) {
  return value
    .replace(/[._+-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

function getIdentity(user) {
  const fullName =
    typeof user?.full_name === 'string' ? user.full_name.trim() : ''
  const email = typeof user?.email === 'string' ? user.email.trim() : ''
  const emailName = email.includes('@')
    ? humanizeName(email.split('@')[0])
    : ''
  const displayName = fullName || emailName || 'Traveller'
  const firstName = displayName.split(' ')[0]
  const initialsSource = fullName || displayName
  const initials =
    initialsSource
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'W'

  return { fullName, email, displayName, firstName, initials }
}

function UserDashboard() {
  const navigate = useNavigate()
  const [user] = useState(readStoredUser)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const identity = useMemo(() => getIdentity(user), [user])

  useEffect(() => {
    if (!sidebarOpen) return undefined

    const previousOverflow = document.body.style.overflow

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [sidebarOpen])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 992) setSidebarOpen(false)
    }

    window.addEventListener('resize', handleResize)

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = () => {
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('refresh_token')
    sessionStorage.removeItem('user')
    navigate('/userlogin', { replace: true })
  }

  return (
    <div className="waygo-dashboard">
      <button
        type="button"
        className={`waygo-sidebar-backdrop${sidebarOpen ? ' is-visible' : ''}`}
        aria-label="Close navigation"
        tabIndex={sidebarOpen ? 0 : -1}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        id="waygo-sidebar"
        className={`waygo-sidebar${sidebarOpen ? ' is-open' : ''}`}
      >
        <div className="waygo-sidebar__brand">
          <div className="waygo-sidebar__brand-row">
            <BrandLogo theme="light" />
            <button
              type="button"
              className="waygo-sidebar__close"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
          <span className="waygo-sidebar__tagline">
            Travel, planned beautifully.
          </span>
        </div>

        <nav className="waygo-sidebar__nav" aria-label="Dashboard navigation">
          <button
            type="button"
            className="waygo-sidebar__link is-active"
            aria-current="page"
          >
            <i className="bi bi-grid-1x2" aria-hidden="true" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className="waygo-sidebar__link"
            aria-disabled="true"
            title="Profile page is coming soon."
          >
            <i className="bi bi-person" aria-hidden="true" />
            <span>My Profile</span>
          </button>
        </nav>

        <div className="waygo-sidebar__footer">
          <div className="waygo-sidebar__note">
            <i className="bi bi-compass" aria-hidden="true" />
            <p>Explore · Plan · Wander</p>
          </div>

          <button
            type="button"
            className="waygo-sidebar__link waygo-sidebar__link--logout"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="waygo-dashboard__main">
        <header className="waygo-topbar">
          <button
            type="button"
            className="waygo-topbar__menu"
            aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={sidebarOpen}
            aria-controls="waygo-sidebar"
            onClick={() => setSidebarOpen((current) => !current)}
          >
            <i
              className={`bi ${sidebarOpen ? 'bi-x-lg' : 'bi-list'}`}
              aria-hidden="true"
            />
          </button>

          <div className="waygo-topbar__title">
            <h2 className="waygo-topbar__eyebrow">Your dashboard</h2>
            
          </div>

          <div className="waygo-topbar__actions">
            <div
              className="waygo-user"
              title={identity.email || identity.displayName}
            >
              <span className="waygo-user__avatar" aria-hidden="true">
                {identity.initials}
              </span>
              <span className="waygo-user__meta">
                <strong>{identity.displayName}</strong>
                <span>{identity.email || 'WAYGO traveller'}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="waygo-content">
          <section className="waygo-hero" aria-labelledby="waygo-welcome-title">
            <img
              className="waygo-hero__image"
              src={loginHero}
              alt=""
              aria-hidden="true"
            />
            <div className="waygo-hero__overlay" aria-hidden="true" />

            <div className="waygo-hero__content">
              <span className="waygo-hero__eyebrow">
                <i className="bi bi-stars" aria-hidden="true" />
                Your travel cockpit
              </span>

              <h2 id="waygo-welcome-title">
                {user
                  ? `Welcome back, ${identity.firstName}!`
                  : 'Welcome back!'}
              </h2>

              <p>Ready to plan your next adventure?</p>

              
            </div>

            <div className="waygo-hero__stamp" aria-hidden="true">
              <i className="bi bi-geo-alt" />
              <span>Made for curious travellers</span>
            </div>
          </section>

          <section className="your-travel-workspace" aria-labelledby="your-travel-workspace-title">
            <div className="your-travel-workspace__title">
              <span>Your Travel Workspace</span>
            </div>

            <div className="your-travel-workspace__grid">
              {/* Component 1: Plan Your Journey */}
              <div
                className="your-travel-component your-travel-component--plan"
                style={{ '--card-image': `url(${planJourneyImg})` }}
              >
                <div className="component-icon">
                  <i className="bi bi-map" aria-hidden="true" />
                </div>
                <h3 className="component-title">Plan Your Journey</h3>
                <p className="component-description">
                  Create personalized travel itineraries and organize your next adventure.
                </p>
                <button type="button" className="cta-button" onClick={() => navigate('/plan-trip')}>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                  <span>Get Started</span>
                </button>
              </div>

              {/* Component 2: Explore the World */}
              <div
                className="your-travel-component your-travel-component--explore"
                style={{ '--card-image': `url(${exploreWorldImg})` }}
              >
                <div className="component-icon">
                  <i className="bi bi-compass" aria-hidden="true" />
                </div>
                <h3 className="component-title">Explore the World</h3>
                <p className="component-description">
                  Discover beautiful destinations and find inspiration for your next trip.
                </p>
                <button type="button" className="cta-button" aria-disabled="true">
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                  <span>Discover</span>
                </button>
              </div>

              {/* Component 3: Your Travel Collection */}
              <div
                className="your-travel-component your-travel-component--collection"
                style={{ '--card-image': `url(${travelCollectionImg})` }}
              >
                <div className="component-icon">
                  <i className="bi bi-luggage" aria-hidden="true" />
                </div>
                <h3 className="component-title">Your Travel Collection</h3>
                <p className="component-description">
                  Keep your planned journeys and travel itineraries organized.
                </p>
                <button type="button" className="cta-button" aria-disabled="true">
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                  <span>View Trips</span>
                </button>
              </div>
            </div>
          </section>
        </main>

        <footer className="waygo-footer">
          <div className="waygo-footer__brand">
            <BrandLogo size="sm" />
            <p>Explore · Plan · Wander</p>
          </div>

          <p className="waygo-footer__copy">
            © 2026 WAYGO. All rights reserved.
          </p>

          <div className="waygo-footer__meta">
            <span>Made for smarter journeys</span>
            <button
              type="button"
              aria-disabled="true"
              title="Support is coming soon."
            >
              <i className="bi bi-life-preserver" aria-hidden="true" />
              Support
            </button>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default UserDashboard