import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import GuestRoute from './components/GuestRoute'
import Home from './pages/Home'
import About from './pages/About'
import Packages from './pages/Packages'
import PackageDetail from './pages/PackageDetail'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import CustomerId from './pages/CustomerId'
import Book from './pages/Book'
import BookingConfirmed from './pages/BookingConfirmed'
import Dashboard from './pages/Dashboard'
import Track from './pages/Track'
import History from './pages/History'
import Profile from './pages/Profile'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/packages" element={<Packages />} />
        <Route path="/packages/:id" element={<PackageDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/customer-id" element={<CustomerId />} />
          <Route path="/book" element={<Book />} />
          <Route path="/book/confirmed/:bookingId" element={<BookingConfirmed />} />
          <Route path="/account" element={<Dashboard />} />
          <Route path="/account/track" element={<Track />} />
          <Route path="/account/history" element={<History />} />
          <Route path="/account/profile" element={<Profile />} />
        </Route>
      </Route>
    </Routes>
  )
}
