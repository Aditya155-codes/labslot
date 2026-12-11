import { useEffect, useState } from 'react'
import axiosClient from '../api/axiosClient'
import StatusBadge from '../components/StatusBadge'
import { EmptyState, ErrorMessage, Loading } from '../components/PageState'

const formatDate = (value) => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    axiosClient.get('/bookings').then(({ data }) => {
      if (active) {
        setBookings(data)
        setError('')
      }
    }).catch((requestError) => {
      if (active) setError(requestError.response?.data?.message || 'Could not load your bookings.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  return (
    <main className="page-shell">
      <section className="page-heading"><div><p className="eyebrow">YOUR LAB SCHEDULE</p><h1>My <em>bookings.</em></h1><p className="muted">Keep track of your requests and upcoming lab time.</p></div></section>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading label="Loading bookings" /> : bookings.length === 0 ? <EmptyState title="No bookings yet" detail="Your equipment reservations will show up here." /> : (
        <div className="booking-list">
          {bookings.map((item) => (
            <article key={item._id} className="booking-row">
              <div className="booking-date"><strong>{new Date(item.startTime).toLocaleDateString([], { day: '2-digit' })}</strong><span>{new Date(item.startTime).toLocaleDateString([], { month: 'short' })}</span></div>
              <div className="booking-details"><span className="eyebrow">{item.equipmentId?.category || 'LAB EQUIPMENT'}</span><h3>{item.equipmentId?.name || 'Equipment'}</h3><p>{formatDate(item.startTime)} – {new Date(item.endTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p><small>{item.purpose}</small></div>
              <StatusBadge status={item.status} />
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
