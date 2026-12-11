import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'
import { ErrorMessage } from '../components/PageState'

const demoAccounts = [
  { title: 'Demo Student', email: 'student@labslot.test', password: 'Student123!', role: 'Student account' },
  { title: 'Demo Admin', email: 'admin@labslot.test', password: 'Admin123!', role: 'Administrator account' },
]

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!error) return undefined
    const timeout = window.setTimeout(() => setError(''), 5000)
    return () => window.clearTimeout(timeout)
  }, [error])

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />

  const signIn = async (email, password) => {
    setBusy(true)
    setError('')
    try {
      const signedInUser = await login(email, password)
      setError('')
      navigate(signedInUser.role === 'admin' ? '/admin' : '/', { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    signIn(form.email, form.password)
  }

  return (
    <main className="login-layout">
      <section className="login-aside">
        <div className="aside-brand"><span className="brand-mark">L</span> LabSlot</div>
        <div className="aside-copy">
          <p className="eyebrow">YOUR CAMPUS, BETTER EQUIPPED</p>
          <h1>Make room for<br /><em>great ideas.</em></h1>
          <p>Find the tools you need, book time in the lab, and get straight to making.</p>
        </div>
        <div className="aside-footer">A smarter way to share your lab.</div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to LabSlot</h2>
          <p className="muted">Use your campus account to continue.</p>
          <ErrorMessage>{error}</ErrorMessage>
          <form onSubmit={submit} className="form-stack">
            <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@university.edu" /></label>
            <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" /></label>
            <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">→</span></button>
          </form>
          <div className="divider"><span>OR TRY A DEMO ACCOUNT</span></div>
          <div className="demo-options">
            {demoAccounts.map((account) => (
              <button key={account.email} className="demo-button" onClick={() => signIn(account.email, account.password)} disabled={busy}>
                <span className={`demo-avatar ${account.email.startsWith('admin') ? 'avatar-admin' : ''}`}>{account.email.startsWith('admin') ? 'A' : 'S'}</span>
                <span><strong>{account.title}</strong><small>{account.role}</small></span>
                <span className="demo-arrow">↗</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
