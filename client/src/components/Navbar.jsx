import { NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="topbar">
      <NavLink className="brand" to="/">
        <span className="brand-mark">L</span>
        <span>Lab<span className="brand-light">Slot</span></span>
      </NavLink>
      <nav className="nav-links" aria-label="Main navigation">
        <NavLink to="/">Equipment</NavLink>
        {user?.role === 'student' && <NavLink to="/my-bookings">My bookings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
      </nav>
      <div className="user-menu">
        <span className="user-name">{user?.name}</span>
        <span className={`role-badge ${user?.role}`}>{user?.role}</span>
        <button className="button button-quiet button-small" onClick={signOut}>Log out</button>
      </div>
    </header>
  )
}
