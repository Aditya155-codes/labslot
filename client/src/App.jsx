import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import useAuth from './context/useAuth'
import Navbar from './components/Navbar'
import AdminDashboardPage from './pages/AdminDashboardPage'
import CatalogPage from './pages/CatalogPage'
import LoginPage from './pages/LoginPage'
import MyBookingsPage from './pages/MyBookingsPage'

function ProtectedLayout() {
  const { user, token } = useAuth()
  if (!token || !user) return <Navigate to="/login" replace />
  return <><Navbar /><Routes>
    <Route path="/" element={<CatalogPage />} />
    <Route path="/my-bookings" element={user.role === 'student' ? <MyBookingsPage /> : <Navigate to="/admin" replace />} />
    <Route path="/admin" element={user.role === 'admin' ? <AdminDashboardPage /> : <Navigate to="/" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>
}

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/*" element={<ProtectedLayout />} />
  </Routes></BrowserRouter>
}
