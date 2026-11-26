import { useState } from 'react'
import '../styles/plan-trip.css'

const PREFERENCES = [
  { id: 'adventure', label: 'Adventure', icon: 'bi-compass' },
  { id: 'nature', label: 'Nature', icon: 'bi-tree' },
  { id: 'relaxation', label: 'Relaxation', icon: 'bi-sun' },
  { id: 'culture', label: 'Culture', icon: 'bi-bank' },
  { id: 'food', label: 'Food', icon: 'bi-egg-fried' },
  { id: 'shopping', label: 'Shopping', icon: 'bi-bag' },
]

const INITIAL_FORM = {
  destination: '',
  startDate: '',
  endDate: '',
  travellers: 2,
  budget: '',
}

function PlanTrip() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [preferences, setPreferences] = useState([])
  const [notice, setNotice] = useState(null)

  const updateField = (field) => (event) => {
    const { value } = event.target
    setNotice(null)
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleTravellerInput = (event) => {
    const { value } = event.target
    setNotice(null)

    if (value === '') {
      setForm((current) => ({ ...current, travellers: '' }))
      return
    }

    const parsed = Number(value)

    if (Number.isNaN(parsed)) return

    setForm((current) => ({
      ...current,
      travellers: Math.min(20, Math.max(1, Math.trunc(parsed))),
    }))
  }

  const handleTravellerBlur = () => {
    setForm((current) => ({
      ...current,
      travellers: Math.min(20, Math.max(1, Number(current.travellers) || 1)),
    }))
  }

  const stepTravellers = (delta) => {
    setNotice(null)
    setForm((current) => {
      const base = Number(current.travellers) || 1
      return {
        ...current,
        travellers: Math.min(20, Math.max(1, base + delta)),
      }
    })
  }

  const togglePreference = (id) => {
    setNotice(null)
    setPreferences((current) =>
      current.includes(id)
        ? current.filter((preference) => preference !== id)
        : [...current, id],
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const destination = form.destination.trim()

    if (!destination) {
      setNotice({
        type: 'error',
        message: 'Please add a destination before generating your trip.',
      })
      return
    }

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setNotice({
        type: 'error',
        message: 'Your end date needs to be on or after the start date.',
      })
      return
    }

    setNotice({
      type: 'success',
      message: `Your ${destination} trip draft is ready. Trip generation is coming soon.`,
    })
  }

  return (
    <section className="waygo-plan-trip" aria-labelledby="plan-trip-heading">
      <div className="waygo-plan-trip__inner">
        <header className="waygo-plan-trip__head">
          <h1 id="plan-trip-heading">Plan Your Journey</h1>
          <p>Your next adventure starts with a plan.</p>
        </header>

        <form className="waygo-plan-trip__card" onSubmit={handleSubmit} noValidate>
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
              <label htmlFor="plan-start-date">Start date</label>
              <div className="waygo-plan-trip__control">
                <i className="bi bi-calendar3" aria-hidden="true" />
                <input
                  id="plan-start-date"
                  name="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={updateField('startDate')}
                />
              </div>
            </div>

            <div className="waygo-plan-trip__field">
              <label htmlFor="plan-end-date">End date</label>
              <div className="waygo-plan-trip__control">
                <i className="bi bi-calendar-check" aria-hidden="true" />
                <input
                  id="plan-end-date"
                  name="endDate"
                  type="date"
                  value={form.endDate}
                  min={form.startDate || undefined}
                  onChange={updateField('endDate')}
                />
              </div>
            </div>

            <div className="waygo-plan-trip__field">
              <label htmlFor="plan-travellers">Number of travellers</label>
              <div className="waygo-plan-trip__stepper">
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={() => stepTravellers(-1)}
                  disabled={Number(form.travellers) <= 1}
                  aria-label="Remove one traveller"
                >
                  <i className="bi bi-dash" aria-hidden="true" />
                </button>
                <input
                  id="plan-travellers"
                  name="travellers"
                  type="number"
                  min="1"
                  max="20"
                  value={form.travellers}
                  onChange={handleTravellerInput}
                  onBlur={handleTravellerBlur}
                />
                <button
                  type="button"
                  className="waygo-plan-trip__stepper-button"
                  onClick={() => stepTravellers(1)}
                  disabled={Number(form.travellers) >= 20}
                  aria-label="Add one traveller"
                >
                  <i className="bi bi-plus" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="waygo-plan-trip__field">
              <label htmlFor="plan-budget">Budget</label>
              <div className="waygo-plan-trip__control">
                <span className="waygo-plan-trip__currency" aria-hidden="true">
                  Rs:
                </span>
                <input
                  id="plan-budget"
                  name="budget"
                  type="number"
                  min="0"
                  step="50"
                  inputMode="decimal"
                  placeholder="2500"
                  value={form.budget}
                  onChange={updateField('budget')}
                  aria-label="Enter budget"
                />
                <span className="waygo-plan-trip__suffix">INR</span>
              </div>
            </div>

            <fieldset className="waygo-plan-trip__fieldset">
              <legend>Travel preferences</legend>
              <div className="waygo-plan-trip__chips">
                {PREFERENCES.map((preference) => {
                  const isSelected = preferences.includes(preference.id)

                  return (
                    <button
                      key={preference.id}
                      type="button"
                      className={`waygo-plan-trip__chip${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => togglePreference(preference.id)}
                    >
                      <i className={`bi ${preference.icon}`} aria-hidden="true" />
                      <span>{preference.label}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          </div>

          <div className="waygo-plan-trip__actions">
            <button type="submit" className="waygo-plan-trip__submit">
              <i className="bi bi-stars" aria-hidden="true" />
              <span>Generate My Trip</span>
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </div>

          {notice ? (
            <div
              className={`waygo-plan-trip__notice is-${notice.type}`}
              role={notice.type === 'error' ? 'alert' : 'status'}
            >
              <i
                className={`bi ${
                  notice.type === 'error' ? 'bi-exclamation-circle' : 'bi-check-circle'
                }`}
                aria-hidden="true"
              />
              <p>{notice.message}</p>
            </div>
          ) : null}
        </form>
      </div>
    </section>
  )
}

export default PlanTrip
