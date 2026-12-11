import { useCallback, useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import StatusBadge from '../components/StatusBadge'
import { EmptyState, ErrorMessage, Loading } from '../components/PageState'

const displayError = (error) => error.response?.data?.message || 'Something went wrong. Please try again.'
const formatDate = (value) => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyId, setBusyId] = useState('')
  const [form, setForm] = useState({ name: '', category: '', location: '' })
  const [savingEquipment, setSavingEquipment] = useState(false)
  const [dateLabel] = useState(() => new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }))

  const refresh = useCallback(async () => {
    try {
      const [statsResult, bookingResult, equipmentResult] = await Promise.all([
        axiosClient.get('/bookings/stats'),
        axiosClient.get('/bookings'),
        axiosClient.get('/equipment'),
      ])
      setStats(statsResult.data)
      setBookings(bookingResult.data)
      setEquipment(equipmentResult.data)
      setError('')
    } catch (requestError) {
      setError(displayError(requestError))
    } finally {
      setLoading(false)
    }
  }, [])
  useEffect(() => {
    let active = true
    Promise.all([
      axiosClient.get('/bookings/stats'),
      axiosClient.get('/bookings'),
      axiosClient.get('/equipment'),
    ]).then(([statsResult, bookingResult, equipmentResult]) => {
      if (active) {
        setStats(statsResult.data)
        setBookings(bookingResult.data)
        setEquipment(equipmentResult.data)
        setError('')
      }
    }).catch((requestError) => {
      if (active) setError(displayError(requestError))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  const decide = async (booking, decision) => {
    setBusyId(booking._id)
    setError('')
    try {
      await axiosClient.patch(`/bookings/${booking._id}/decision`, { decision })
      setNotice(`Booking ${decision === 'approve' ? 'approved' : 'rejected'}.`)
      await refresh()
    } catch (requestError) {
      setError(displayError(requestError))
    } finally {
      setBusyId('')
    }
  }
  const repair = async (item) => {
    setBusyId(item._id)
    setError('')
    try {
      await axiosClient.patch(`/equipment/${item._id}/repair`)
      setNotice(`${item.name} marked as repaired.`)
      await refresh()
    } catch (requestError) {
      setError(displayError(requestError))
    } finally {
      setBusyId('')
    }
  }
  const addEquipment = async (event) => {
    event.preventDefault()
    setSavingEquipment(true)
    setError('')
    try {
      await axiosClient.post('/equipment', form)
      setForm({ name: '', category: '', location: '' })
      setNotice('Equipment added to the catalog.')
      await refresh()
    } catch (requestError) {
      setError(displayError(requestError))
    } finally {
      setSavingEquipment(false)
    }
  }

  const pending = bookings.filter((item) => item.status === 'pending')
  const damaged = equipment.filter((item) => item.status === 'damaged')
  const statuses = Object.fromEntries((stats?.byStatus || []).map((item) => [item._id, item.count]))

  return (
    <main className="page-shell admin-shell">
      <section className="page-heading admin-heading"><div><p className="eyebrow">LAB OPERATIONS</p><h1>Good morning, <em>admin.</em></h1><p className="muted">A clear view of what's happening across your lab.</p></div><div className="admin-date">{dateLabel}</div></section>
      {notice && <div className="alert alert-success">{notice}<button className="alert-close" onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading label="Loading dashboard" /> : <>
        <section className="stats-grid">
          <article className="stat-card stat-accent"><span className="stat-label">TOTAL BOOKINGS</span><strong>{stats?.totalBookings || 0}</strong><span className="stat-foot">All-time reservations</span><span className="stat-symbol">▤</span></article>
          <article className="stat-card"><span className="stat-label">AWAITING REVIEW</span><strong>{statuses.pending || 0}</strong><span className="stat-foot">Pending decisions</span><span className="stat-symbol">◷</span></article>
          <article className="stat-card"><span className="stat-label">APPROVED</span><strong>{statuses.approved || 0}</strong><span className="stat-foot">Confirmed bookings</span><span className="stat-symbol">✓</span></article>
          <article className="stat-card"><span className="stat-label">NEEDS ATTENTION</span><strong>{damaged.length}</strong><span className="stat-foot">Equipment reported damaged</span><span className="stat-symbol">!</span></article>
        </section>
        <section className="admin-columns">
          <div className="admin-main-column">
            <section className="panel">
              <div className="panel-heading"><div><p className="eyebrow">REVIEW QUEUE</p><h2>Pending bookings <span className="count-pill">{pending.length}</span></h2></div></div>
              {pending.length === 0 ? <EmptyState title="All caught up" detail="There are no booking requests to review." /> : <div className="admin-list">
                {pending.map((item) => <article key={item._id} className="admin-booking">
                  <div className="student-avatar">{(item.studentId?.name || 'S').slice(0, 1).toUpperCase()}</div>
                  <div className="admin-booking-info"><div className="admin-row-title"><strong>{item.equipmentId?.name || 'Equipment'}</strong><StatusBadge status="pending" /></div><p>{item.studentId?.name || 'Student'} · {item.studentId?.email || ''}</p><small>{formatDate(item.startTime)} – {new Date(item.endTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small>{item.purpose && <small className="purpose-note">“{item.purpose}”</small>}</div>
                  <div className="decision-actions"><button className="button button-approve" disabled={busyId === item._id} onClick={() => decide(item, 'approve')}>Approve</button><button className="button button-reject" disabled={busyId === item._id} onClick={() => decide(item, 'reject')}>Reject</button></div>
                </article>)}
              </div>}
            </section>
            <section className="panel">
              <div className="panel-heading"><div><p className="eyebrow">EQUIPMENT HEALTH</p><h2>Damaged items <span className="count-pill">{damaged.length}</span></h2></div></div>
              {damaged.length === 0 ? <EmptyState title="Everything looks good" detail="No equipment is currently marked as damaged." /> : <div className="repair-list">{damaged.map((item) => <article key={item._id} className="repair-row"><div className="repair-icon">!</div><div className="repair-info"><strong>{item.name}</strong><span>{item.location}</span><small>{item.damageReport}</small></div><button className="button button-quiet" disabled={busyId === item._id} onClick={() => repair(item)}>{busyId === item._id ? 'Saving…' : 'Mark repaired'}</button></article>)}</div>}
            </section>
          </div>
          <aside className="admin-side-column">
            <section className="panel add-panel">
              <div className="panel-heading"><div><p className="eyebrow">GROW YOUR LAB</p><h2>Add equipment</h2></div><span className="add-plus">+</span></div>
              <p className="muted panel-desc">Add a new tool to the equipment catalog.</p>
              <form className="form-stack" onSubmit={addEquipment}>
                <label>Equipment name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Oscilloscope" /></label>
                <label>Category<input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} placeholder="e.g. Electronics" /></label>
                <label>Location<input required value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="e.g. Engineering Lab 1" /></label>
                <button className="button button-primary button-wide" disabled={savingEquipment}>{savingEquipment ? 'Adding…' : 'Add to catalog'} <span>→</span></button>
              </form>
            </section>
            <section className="panel utilization-panel"><p className="eyebrow">MOST BOOKED</p><h2>Equipment use</h2>{stats?.byEquipment?.length ? <div className="util-list">{stats.byEquipment.slice(0, 5).map((item, index) => <div className="util-item" key={item.equipmentId}><div className="util-name"><span>{item.name || 'Equipment'}</span><strong>{item.count}</strong></div><div className="util-track"><span style={{ width: `${Math.max(8, item.count / stats.byEquipment[0].count * 100)}%` }} className={`util-fill util-fill-${index % 4}`} /></div></div>)}</div> : <p className="muted">Usage will appear as bookings come in.</p>}</section>
          </aside>
        </section>
      </>}
    </main>
  )
}
