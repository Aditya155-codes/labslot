import { useCallback, useEffect, useMemo, useState } from 'react'
import axiosClient from '../api/axiosClient'
import useAuth from '../context/useAuth'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import { EmptyState, ErrorMessage, Loading } from '../components/PageState'

const today = () => new Date().toLocaleDateString('en-CA')
const hours = Array.from({ length: 9 }, (_, index) => `${String(index + 9).padStart(2, '0')}:00`)
const getError = (error) => error.response?.data?.message || 'Something went wrong. Please try again.'
const dateTimeIso = (date, time) => new Date(`${date}T${time}:00.000Z`).toISOString()

function EquipmentCard({ equipment, onBook, onReport, canBook }) {
  const unavailable = ['damaged', 'maintenance'].includes(equipment.status)

  return (
    <article className="equipment-card">
      <div className="equipment-art"><span>{equipment.category?.slice(0, 1)?.toUpperCase() || 'L'}</span><span className="art-spark">✳</span></div>
      <div className="equipment-content">
        <div className="card-overline"><span>{equipment.category}</span><StatusBadge status={equipment.status} /></div>
        <h3>{equipment.name}</h3>
        <p className="equipment-location"><span aria-hidden="true">⌖</span> {equipment.location}</p>
        {equipment.damageReport && <p className="damage-note">{equipment.damageReport}</p>}
        <div className="equipment-actions">
          {canBook && !unavailable && <button className="button button-primary" onClick={() => onBook(equipment)}>Book a slot <span>→</span></button>}
          <button className="button button-quiet" onClick={() => onReport(equipment)}>Report damage</button>
        </div>
      </div>
    </article>
  )
}

export default function CatalogPage() {
  const { user, token } = useAuth()
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(() => Boolean(token))
  const [error, setError] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(null)
  const [date, setDate] = useState(today())
  const [taken, setTaken] = useState([])
  const [availabilityError, setAvailabilityError] = useState('')
  const [booking, setBooking] = useState({ startTime: '', endTime: '', purpose: '' })
  const [report, setReport] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')

  const loadEquipment = useCallback(async () => {
    if (!token) return
    try {
      const { data } = await axiosClient.get('/equipment')
      setEquipment(data)
      setError('')
    } catch (requestError) {
      setError(getError(requestError))
    } finally {
      setLoading(false)
    }
  }, [token])
  useEffect(() => {
    if (!token) return undefined
    let active = true
    axiosClient.get('/equipment').then(({ data }) => {
      if (active) {
        setEquipment(data)
        setError('')
      }
    }).catch((requestError) => {
      if (active) setError(getError(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [token])

  const categories = useMemo(() => [...new Set(equipment.map((item) => item.category).filter(Boolean))].sort(), [equipment])
  const filtered = equipment.filter((item) => (category === 'all' || item.category === category) && (status === 'all' || item.status === status))
  const openBook = (item) => {
    setModal({ type: 'book', item })
    setDate(today())
    setBooking({ startTime: '', endTime: '', purpose: '' })
    setTaken([])
    setAvailabilityError('')
  }
  const closeModal = useCallback(() => {
    setModal(null)
    setAvailabilityError('')
  }, [])
  const loadAvailability = useCallback(async (item, selectedDate) => {
    if (!item || !selectedDate) return
    try {
      const { data } = await axiosClient.get('/bookings/availability', { params: { equipmentId: item._id, date: selectedDate } })
      setTaken(data.bookings || [])
    } catch (requestError) {
      setAvailabilityError(getError(requestError))
      setTaken([])
    }
  }, [])
  useEffect(() => {
    if (modal?.type !== 'book') return undefined
    let active = true
    axiosClient.get('/bookings/availability', { params: { equipmentId: modal.item._id, date } })
      .then(({ data }) => {
        if (active) setTaken(data.bookings || [])
      })
      .catch((requestError) => {
        if (active) {
          setAvailabilityError(getError(requestError))
          setTaken([])
        }
      })
    return () => { active = false }
  }, [date, modal])

  const slotTaken = (time) => taken.some((entry) => {
    const start = new Date(entry.startTime)
    const end = new Date(entry.endTime)
    const slotStart = new Date(`${date}T${time}:00.000Z`)
    const slotEnd = new Date(slotStart.getTime() + 60 * 60 * 1000)
    return slotStart < end && slotEnd > start
  })
  const submitBooking = async (event) => {
    event.preventDefault()
    setSaving(true)
    setAvailabilityError('')
    try {
      await axiosClient.post('/bookings', {
        equipmentId: modal.item._id,
        purpose: booking.purpose,
        startTime: dateTimeIso(date, booking.startTime),
        endTime: dateTimeIso(date, booking.endTime),
      })
      setModal(null)
      setNotice('Your booking request has been submitted.')
      await loadEquipment()
    } catch (requestError) {
      setAvailabilityError(getError(requestError))
      if ([400, 409].includes(requestError.response?.status)) await loadAvailability(modal.item, date)
    } finally {
      setSaving(false)
    }
  }
  const submitReport = async (event) => {
    event.preventDefault()
    setSaving(true)
    setAvailabilityError('')
    try {
      await axiosClient.patch(`/equipment/${modal.item._id}/report`, { damageReport: report })
      setModal(null)
      setReport('')
      setNotice('Damage report sent. Thank you for letting us know.')
      await loadEquipment()
    } catch (requestError) {
      setAvailabilityError(getError(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-shell">
      <section className="page-heading catalog-heading">
        <div><p className="eyebrow">THE LAB, AT YOUR FINGERTIPS</p><h1>Find your next <em>tool.</em></h1><p className="muted">Explore equipment and reserve time to bring your ideas to life.</p></div>
        <div className="catalog-count"><strong>{equipment.length.toString().padStart(2, '0')}</strong><span>tools<br />in the lab</span></div>
      </section>
      {notice && <div className="alert alert-success">{notice}<button className="alert-close" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      <section className="filter-bar">
        <div className="filter-title"><span className="filter-icon">☷</span><strong>Browse equipment</strong></div>
        <div className="filters">
          <label className="sr-only" htmlFor="category-filter">Category</label>
          <select id="category-filter" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
          <label className="sr-only" htmlFor="status-filter">Status</label>
          <select id="status-filter" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="available">Available</option><option value="damaged">Damaged</option><option value="maintenance">Maintenance</option></select>
        </div>
      </section>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading label="Loading equipment" /> : filtered.length ? <div className="equipment-grid">
        {filtered.map((item) => <EquipmentCard key={item._id} equipment={item} canBook={user?.role === 'student'} onBook={openBook} onReport={(selected) => {
          setModal({ type: 'report', item: selected })
          setReport('')
          setAvailabilityError('')
        }} />)}
      </div> : <EmptyState title="No equipment found" detail="Try changing your filters to see more of the lab." />}
      {modal?.type === 'book' && (
        <Modal title={`Book ${modal.item.name}`} onClose={closeModal}>
          <p className="modal-intro">Choose a date and a free one-hour slot. Requests are reviewed by the lab team.</p>
          <form className="form-stack" onSubmit={submitBooking}>
            <label>Date<input type="date" min={today()} value={date} onChange={(event) => { setDate(event.target.value); setAvailabilityError(''); setBooking({ ...booking, startTime: '', endTime: '' }) }} required /></label>
            {availabilityError && <ErrorMessage>{availabilityError}</ErrorMessage>}
            <div className="slot-label-row"><label>Available times</label><span className="slot-hint">UTC · 1 hour</span></div>
            <div className="slot-grid">
              {hours.map((time) => <button key={time} type="button" disabled={slotTaken(time)} className={`slot-option ${booking.startTime === time ? 'selected' : ''} ${slotTaken(time) ? 'taken' : ''}`} onClick={() => setBooking({ ...booking, startTime: time, endTime: hours[hours.indexOf(time) + 1] || '18:00' })}>{time}</button>)}
            </div>
            {taken.length > 0 && <p className="slot-hint">{taken.length} existing booking{taken.length === 1 ? '' : 's'} on this date. Unavailable times are shown in gray.</p>}
            <label>What will you use it for?<textarea rows="3" maxLength="500" required placeholder="A short note about your project" value={booking.purpose} onChange={(event) => setBooking({ ...booking, purpose: event.target.value })} /></label>
            <div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancel</button><button className="button button-primary" disabled={saving || !booking.startTime || !booking.endTime}>{saving ? 'Sending…' : 'Request booking'}</button></div>
          </form>
        </Modal>
      )}
      {modal?.type === 'report' && (
        <Modal title="Report equipment damage" onClose={closeModal}>
          <p className="modal-intro">Tell the lab team what happened to <strong>{modal.item.name}</strong>.</p>
          <form className="form-stack" onSubmit={submitReport}>
            {availabilityError && <ErrorMessage>{availabilityError}</ErrorMessage>}
            <label>What needs attention?<textarea rows="4" maxLength="1000" required placeholder="Describe the issue so the lab team can take a look." value={report} onChange={(event) => setReport(event.target.value)} /></label>
            <div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Sending…' : 'Send report'}</button></div>
          </form>
        </Modal>
      )}
    </main>
  )
}
