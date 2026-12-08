import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import '../styles/plan-trip.css'

const INITIAL_FORM = {
  destination: '',
  numberOfPeople: 2,
  numberOfDays: 3,
  travelStyle: 'budget',
}

const PEOPLE_MIN = 1
const PEOPLE_MAX = 20
const DAYS_MIN = 1
const DAYS_MAX = 30

const TRAVEL_STYLES = [
  { value: 'budget', label: 'Budget', icon: 'bi-piggy-bank' },
  { value: 'midrange', label: 'Midrange', icon: 'bi-gem' },
]

const EXPENSE_FIELDS = [
  { key: 'accommodation', label: 'Accommodation', icon: 'bi-building' },
  { key: 'food', label: 'Food', icon: 'bi-cup-hot' },
  { key: 'transport', label: 'Transport', icon: 'bi-bus-front' },
  { key: 'activities', label: 'Activities', icon: 'bi-ticket-perforated' },
]

const STYLE_LABELS = { budget: 'Budget', midrange: 'Midrange' }
const STATUS_LABELS = {
  planned: 'Planned',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const formatCurrency = (amount) => {
  const value = Number(amount)

  return `₹${(Number.isFinite(value) ? value : 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`
}

const formatHours = (value) => {
  const hours = Number(value)

  if (!Number.isFinite(hours)) return value || '—'

  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} hrs`
}

const formatEntranceFee = (value) => {
  const fee = Number(value)

  if (!Number.isFinite(fee)) return '—'

  return fee > 0 ? formatCurrency(fee) : 'Free entry'
}

const labelFor = (labels, value) => labels[value] || value

/* Layout helpers keep the result card consistent without touching the stylesheet. */
const resultCardStyle = { marginTop: 24 }
const resultSubtitleStyle = {
  margin: '3px 0 0',
  color: 'var(--pt-muted)',
  fontSize: '0.82rem',
}
const resultChipsStyle = { marginBottom: 22 }
const sectionHeadingStyle = {
  margin: '0 0 14px',
  color: 'var(--pt-ink)',
  fontSize: '1.15rem',
}
const itineraryHeadingStyle = { ...sectionHeadingStyle, margin: '28px 0 14px' }
const statGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  gap: 14,
  marginBottom: 18,
}
const statCardStyle = (isDark) => ({
  height: 'auto',
  minHeight: 0,
  flexDirection: 'column',
  alignItems: 'flex-start',
  justifyContent: 'center',
  gap: 4,
  padding: '14px 16px',
  borderColor: isDark ? 'var(--pt-forest)' : 'var(--pt-line)',
  background: isDark ? 'var(--pt-forest)' : 'var(--pt-cream)',
})
const statLabelStyle = (isDark) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  color: isDark ? 'rgba(255, 255, 255, 0.75)' : 'var(--pt-muted)',
  fontSize: '0.68rem',
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
})
const statValueStyle = (isDark) => ({
  color: isDark ? '#ffffff' : 'var(--pt-ink)',
  fontSize: '1.25rem',
  fontWeight: 700,
  lineHeight: 1.2,
})
const statIconStyle = (isDark) => ({
  color: isDark ? 'var(--pt-sage)' : 'var(--pt-sage-strong)',
})
const expenseRowStyle = { justifyContent: 'space-between', padding: '0 16px' }
const expenseLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 9,
  color: 'var(--pt-muted)',
  fontSize: '0.85rem',
  fontWeight: 500,
}
const expenseIconStyle = {
  color: 'var(--pt-sage-strong)',
  fontSize: '0.95rem',
}
const expenseValueStyle = { color: 'var(--pt-ink)', fontSize: '0.92rem' }
const itineraryListStyle = { display: 'grid', gap: 16 }
const dayCardStyle = {
  padding: '18px 18px 20px',
  border: '1px solid var(--pt-line)',
  borderRadius: 18,
  background: 'var(--pt-white)',
}
const dayHeaderStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  marginBottom: 14,
}
const dayBadgeStyle = {
  width: 36,
  height: 36,
  borderRadius: 10,
  fontSize: '0.85rem',
  fontWeight: 700,
}
const dayTitleStyle = {
  margin: 0,
  color: 'var(--pt-ink)',
  fontSize: '1rem',
}
const dayStopCountStyle = {
  marginLeft: 'auto',
  color: 'var(--pt-muted)',
  fontSize: '0.75rem',
}
const attractionListStyle = { display: 'grid', gap: 12 }
const attractionCardStyle = {
  padding: '14px 16px',
  border: '1px solid var(--pt-line)',
  borderRadius: 14,
  background: 'var(--pt-cream)',
}
const attractionMetaRowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '6px 12px',
  marginBottom: 6,
}
const attractionNameStyle = {
  color: 'var(--pt-ink)',
  fontSize: '0.95rem',
}
const metaPillStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  padding: '3px 9px',
  borderRadius: 999,
  background: 'var(--pt-sage-soft)',
  color: 'var(--pt-forest)',
  fontSize: '0.68rem',
  fontWeight: 600,
  lineHeight: 1.4,
}
const attractionTextStyle = {
  margin: '4px 0 0',
  color: 'var(--pt-muted)',
  fontSize: '0.84rem',
  lineHeight: 1.55,
}
const bestTimeStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  margin: '8px 0 0',
  color: 'var(--pt-forest)',
  fontSize: '0.78rem',
  fontWeight: 600,
}
const emptyTextStyle = {
  margin: 0,
  color: 'var(--pt-muted)',
  fontSize: '0.85rem',
}
const resultActionsStyle = { flexWrap: 'wrap', gap: 12 }
const resetButtonStyle = { padding: '12px 18px' }

function PlanTrip() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [notice, setNotice] = useState(null)
  const [trip, setTrip] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const updateField = (field) => (event) => {
    setNotice(null)
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const normalizeCount = (field, min, max) => () => {
    setForm((current) => {
      const parsed = Math.trunc(Number(current[field]))
      const next =
        Number.isFinite(parsed) && parsed >= min ? clamp(parsed, min, max) : min

      return { ...current, [field]: next }
    })
  }

  const stepCount = (field, delta, min, max) => () => {
    setNotice(null)
    setForm((current) => {
      const base = Number(current[field]) || min

      return {
        ...current,
        [field]: clamp(Math.trunc(base) + delta, min, max),
      }
    })
  }

  const selectTravelStyle = (travelStyle) => {
    setNotice(null)
    setForm((current) => ({ ...current, travelStyle }))
  }

  const resetPlanner = () => {
    setForm(INITIAL_FORM)
    setNotice(null)
    setTrip(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice(null)

    if (!form.destination.trim()) {
      setNotice({
        type: 'error',
        message: 'Please enter a destination.',
      })
      return
    }

    const people = Number(form.numberOfPeople)
    const days = Number(form.numberOfDays)

    if (!Number.isInteger(people) || people < PEOPLE_MIN || people > PEOPLE_MAX) {
      setNotice({
        type: 'error',
        message: 'Number of people must be between 1 and 20.',
      })
      return
    }

    if (!Number.isInteger(days) || days < DAYS_MIN || days > DAYS_MAX) {
      setNotice({
        type: 'error',
        message: 'Number of days must be between 1 and 30.',
      })
      return
    }

    setIsSubmitting(true)
    setTrip(null)

    try {
      const response = await client.post('planner/generate/', {
        destination: form.destination.trim(),
        number_of_people: people,
        number_of_days: days,
        travel_style: form.travelStyle,
      })

      setTrip(response.data.trip)

      setNotice({
        type: 'success',
        message: 'Your trip has been generated and saved successfully!',
      })
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        'Unable to generate your trip. Please try again.'

      setNotice({
        type: 'error',
        message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const summaryStats = trip
    ? [
        {
          key: 'total',
          icon: 'bi-wallet2',
          label: 'Total trip',
          value: formatCurrency(trip.total_expense),
          isDark: true,
        },
        {
          key: 'per-person',
          icon: 'bi-person',
          label: 'Per person',
          value: formatCurrency(trip.expense_per_person),
          isDark: true,
        },
        ...(trip.expenses?.daily_per_person != null
          ? [
              {
                key: 'daily-per-person',
                icon: 'bi-sun',
                label: 'Daily per person',
                value: formatCurrency(trip.expenses.daily_per_person),
                isDark: false,
              },
            ]
          : []),
      ]
    : []

  const categoryExpenses = trip
    ? EXPENSE_FIELDS.filter(
        ({ key }) =>
          trip.expenses?.[key] !== undefined && trip.expenses?.[key] !== null,
      )
    : []

  const itinerary = trip?.itinerary ?? []

  return (
    <section className="waygo-plan-trip" aria-labelledby="plan-trip-heading">
      <div className="waygo-plan-trip__inner">
        <header className="waygo-plan-trip__head">
          <div className="waygo-plan-trip__chips" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className="waygo-plan-trip__chip"
              onClick={() => navigate('/dashboard')}
            >
              <i className="bi bi-arrow-left" aria-hidden="true" />
              <span>Back to dashboard</span>
            </button>
          </div>

          <h1 id="plan-trip-heading">Plan Your Journey</h1>
          <p>
            Tell us where and how you like to travel — we&apos;ll build the
            itinerary and estimate the costs.
          </p>
        </header>

        <form
          className="waygo-plan-trip__card"
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
          noValidate
        >
          <div className="waygo-plan-trip__card-head">
            <span className="waygo-plan-trip__card-icon" aria-hidden="true">
              <i className="bi bi-signpost-split" />
            </span>
            <h2>Trip details</h2>
          </div>

          <div className="waygo-plan-trip__grid">
            <div className="waygo-plan-trip__field waygo-plan-trip__field--full">
              <label htmlFor="plan-destination">Destination</label>
              <div className="waygo-plan-trip__control">
                <i className="bi bi-geo-alt" aria-hidden="true" />
                <input
                  id="plan-destination"
                  name="destination"
                  type="text"
                  placeholder="Where would you like to go?"
                  value={form.destination}
                  onChange={updateField('destination')}
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            <div className="waygo-plan-trip__field">
              <label htmlFor="plan-people">Number of people</label>
              <div className="waygo-plan-trip__stepper">
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={stepCount(
                    'numberOfPeople',
                    -1,
                    PEOPLE_MIN,
                    PEOPLE_MAX,
                  )}
                  disabled={Number(form.numberOfPeople) <= PEOPLE_MIN}
                  aria-label="Remove one person"
                >
                  <i className="bi bi-dash" aria-hidden="true" />
                </button>
                <input
                  id="plan-people"
                  name="number_of_people"
                  type="number"
                  min={PEOPLE_MIN}
                  max={PEOPLE_MAX}
                  step="1"
                  inputMode="numeric"
                  value={form.numberOfPeople}
                  onChange={updateField('numberOfPeople')}
                  onBlur={normalizeCount(
                    'numberOfPeople',
                    PEOPLE_MIN,
                    PEOPLE_MAX,
                  )}
                  required
                />
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={stepCount(
                    'numberOfPeople',
                    1,
                    PEOPLE_MIN,
                    PEOPLE_MAX,
                  )}
                  disabled={Number(form.numberOfPeople) >= PEOPLE_MAX}
                  aria-label="Add one person"
                >
                  <i className="bi bi-plus" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="waygo-plan-trip__field">
              <label htmlFor="plan-days">Number of days</label>
              <div className="waygo-plan-trip__stepper">
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={stepCount('numberOfDays', -1, DAYS_MIN, DAYS_MAX)}
                  disabled={Number(form.numberOfDays) <= DAYS_MIN}
                  aria-label="Remove one day"
                >
                  <i className="bi bi-dash" aria-hidden="true" />
                </button>
                <input
                  id="plan-days"
                  name="number_of_days"
                  type="number"
                  min={DAYS_MIN}
                  max={DAYS_MAX}
                  step="1"
                  inputMode="numeric"
                  value={form.numberOfDays}
                  onChange={updateField('numberOfDays')}
                  onBlur={normalizeCount('numberOfDays', DAYS_MIN, DAYS_MAX)}
                  required
                />
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={stepCount('numberOfDays', 1, DAYS_MIN, DAYS_MAX)}
                  disabled={Number(form.numberOfDays) >= DAYS_MAX}
                  aria-label="Add one day"
                >
                  <i className="bi bi-plus" aria-hidden="true" />
                </button>
              </div>
            </div>

            <fieldset className="waygo-plan-trip__fieldset">
              <legend>Travel style</legend>
              <div className="waygo-plan-trip__chips">
                {TRAVEL_STYLES.map((style) => {
                  const isSelected = form.travelStyle === style.value

                  return (
                    <button
                      key={style.value}
                      type="button"
                      className={`waygo-plan-trip__chip${
                        isSelected ? ' is-selected' : ''
                      }`}
                      aria-pressed={isSelected}
                      onClick={() => selectTravelStyle(style.value)}
                    >
                      <i className={`bi ${style.icon}`} aria-hidden="true" />
                      <span>{style.label}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="waygo-plan-trip__actions">
            <button
              type="submit"
              className="waygo-plan-trip__submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    aria-hidden="true"
                  />
                  <span>Generating your trip...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-stars" aria-hidden="true" />
                  <span>Generate My Trip</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {notice && (
            <div
              className={`waygo-plan-trip__notice is-${notice.type}`}
              role={notice.type === 'error' ? 'alert' : 'status'}
            >
              <i
                className={`bi ${
                  notice.type === 'error'
                    ? 'bi-exclamation-circle'
                    : 'bi-check-circle'
                }`}
                aria-hidden="true"
              />
              <p>{notice.message}</p>
            </div>
          )}
        </form>

        {trip && (
          <section
            className="waygo-plan-trip__card"
            style={resultCardStyle}
            aria-labelledby="trip-result-heading"
          >
            <div className="waygo-plan-trip__card-head">
              <span className="waygo-plan-trip__card-icon" aria-hidden="true">
                <i className="bi bi-check2-circle" />
              </span>
              <div>
                <h2 id="trip-result-heading">Your generated trip</h2>
                <p style={resultSubtitleStyle}>Saved to your trip collection</p>
              </div>
            </div>

            <div className="waygo-plan-trip__chips" style={resultChipsStyle}>
              {[
                {
                  key: 'destination',
                  icon: 'bi-geo-alt',
                  label: trip.destination,
                },
                {
                  key: 'people',
                  icon: 'bi-people',
                  label: `${trip.number_of_people} ${
                    trip.number_of_people === 1 ? 'person' : 'people'
                  }`,
                },
                {
                  key: 'days',
                  icon: 'bi-calendar3',
                  label: `${trip.number_of_days} ${
                    trip.number_of_days === 1 ? 'day' : 'days'
                  }`,
                },
                {
                  key: 'style',
                  icon: 'bi-wallet2',
                  label: labelFor(STYLE_LABELS, trip.travel_style),
                },
                {
                  key: 'status',
                  icon: 'bi-bookmark-check',
                  label: labelFor(STATUS_LABELS, trip.status),
                },
              ].map((item) => (
                <span
                  key={item.key}
                  className="waygo-plan-trip__chip"
                  style={{ cursor: 'default' }}
                >
                  <i className={`bi ${item.icon}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>

            <h3 style={sectionHeadingStyle}>Estimated expenses</h3>

            <div style={statGridStyle}>
              {summaryStats.map(({ key, icon, label, value, isDark }) => (
                <div
                  key={key}
                  className="waygo-plan-trip__control"
                  style={statCardStyle(isDark)}
                >
                  <span style={statLabelStyle(isDark)}>
                    <i
                      className={`bi ${icon}`}
                      aria-hidden="true"
                      style={statIconStyle(isDark)}
                    />
                    {label}
                  </span>
                  <strong style={statValueStyle(isDark)}>{value}</strong>
                </div>
              ))}
            </div>

            {categoryExpenses.length > 0 && (
              <div className="waygo-plan-trip__grid">
                {categoryExpenses.map(({ key, label, icon }) => (
                  <div
                    key={key}
                    className="waygo-plan-trip__control"
                    style={expenseRowStyle}
                  >
                    <span style={expenseLabelStyle}>
                      <i
                        className={`bi ${icon}`}
                        aria-hidden="true"
                        style={expenseIconStyle}
                      />
                      {label}
                    </span>
                    <strong style={expenseValueStyle}>
                      {formatCurrency(trip.expenses[key])}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            <h3 style={itineraryHeadingStyle}>Day-wise itinerary</h3>

            {itinerary.length > 0 ? (
              <div style={itineraryListStyle}>
                {itinerary.map((day) => {
                  const attractions = day.attractions || []

                  return (
                    <article key={day.day} style={dayCardStyle}>
                      <header style={dayHeaderStyle}>
                        <span
                          className="waygo-plan-trip__card-icon"
                          aria-hidden="true"
                          style={dayBadgeStyle}
                        >
                          {day.day}
                        </span>
                        <h4 style={dayTitleStyle}>Day {day.day}</h4>
                        <span style={dayStopCountStyle}>
                          {attractions.length}{' '}
                          {attractions.length === 1 ? 'stop' : 'stops'}
                        </span>
                      </header>

                      {attractions.length > 0 ? (
                        <div style={attractionListStyle}>
                          {attractions.map((attraction) => (
                            <div
                              key={attraction.id}
                              style={attractionCardStyle}
                            >
                              <div style={attractionMetaRowStyle}>
                                <strong style={attractionNameStyle}>
                                  {attraction.name}
                                </strong>
                                <span style={metaPillStyle}>
                                  {attraction.type}
                                </span>
                                <span style={metaPillStyle}>
                                  <i
                                    className="bi bi-clock"
                                    aria-hidden="true"
                                  />
                                  {formatHours(attraction.duration_hours)}
                                </span>
                                <span style={metaPillStyle}>
                                  <i
                                    className="bi bi-ticket-perforated"
                                    aria-hidden="true"
                                  />
                                  {formatEntranceFee(attraction.entrance_fee)}
                                </span>
                              </div>

                              {attraction.significance && (
                                <p style={attractionTextStyle}>
                                  {attraction.significance}
                                </p>
                              )}

                              {attraction.best_time_to_visit && (
                                <p style={bestTimeStyle}>
                                  <i
                                    className="bi bi-sun"
                                    aria-hidden="true"
                                  />
                                  Best time to visit:{' '}
                                  {attraction.best_time_to_visit}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={emptyTextStyle}>
                          No attractions scheduled for this day.
                        </p>
                      )}
                    </article>
                  )
                })}
              </div>
            ) : (
              <p style={emptyTextStyle}>
                No itinerary was generated for this trip.
              </p>
            )}

            <div
              className="waygo-plan-trip__actions"
              style={resultActionsStyle}
            >
              <button
                type="button"
                className="waygo-plan-trip__chip"
                onClick={resetPlanner}
                style={resetButtonStyle}
              >
                <i className="bi bi-arrow-repeat" aria-hidden="true" />
                <span>Plan another trip</span>
              </button>
              <button
                type="button"
                className="waygo-plan-trip__submit"
                onClick={() => navigate(`/my-trips/${trip.id}`)}
              >
                <i className="bi bi-luggage" aria-hidden="true" />
                <span>View Saved Trip</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}
      </div>
    </section>
  )
}

export default PlanTrip
