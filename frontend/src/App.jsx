import { Routes, Route, Outlet, Link } from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Donors from './pages/Donors'
import DonorDetail from './pages/DonorDetail'
import DonorForm from './pages/DonorForm'
import Requests from './pages/Requests'
import RequestDetail from './pages/RequestDetail'
import RequestForm from './pages/RequestForm'
import MyRequests from './pages/MyRequests'
import Profile from './pages/Profile'
import Contacts from './pages/Contacts'
import Login from './pages/Login'
import Register from './pages/Register'

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-800">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

function NotFound() {
  return (
    <div className="px-4 py-24 text-center">
      <h1 className="text-4xl font-extrabold text-brand">Page not found</h1>
      <p className="mt-3 text-gray-600">This page does not exist.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-brand px-6 py-2 font-semibold text-white hover:bg-brand-dark"
      >
        Go Home
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route path="/donors" element={<Donors />} />
        <Route path="/donors/:id" element={<DonorDetail />} />

        <Route path="/requests" element={<Requests />} />
        <Route path="/requests/:id" element={<RequestDetail />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/donors/new" element={<DonorForm />} />
          <Route path="/donors/:id/edit" element={<DonorForm />} />
          <Route path="/requests/new" element={<RequestForm />} />
          <Route path="/requests/my" element={<MyRequests />} />
          <Route path="/requests/:id/edit" element={<RequestForm />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/contacts" element={<Contacts />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}