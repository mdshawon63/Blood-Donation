import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-semibold transition ${
    isActive
      ? 'bg-red-50 text-brand'
      : 'text-gray-700 hover:bg-red-50 hover:text-brand'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)

  function close() {
    setOpen(false)
    setMenu(false)
  }

  async function handleLogout() {
    await logout()
    close()
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-red-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          onClick={close}
          className="text-xl font-extrabold text-brand sm:text-2xl"
        >
          🩸 BloodLife
        </Link>

        <button
          className="rounded border px-3 py-1 text-xl lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          ☰
        </button>

        <div
          className={`${
            open ? 'flex' : 'hidden'
          } absolute left-0 top-full max-h-[calc(100vh-4rem)] w-full flex-col gap-1 overflow-y-auto border-b bg-white p-4 shadow-lg lg:static lg:flex lg:max-h-none lg:w-auto lg:flex-row lg:items-center lg:overflow-visible lg:border-0 lg:p-0 lg:shadow-none`}
        >
          <NavLink to="/" end className={linkClass} onClick={close}>
            Home
          </NavLink>

          <NavLink to="/donors" className={linkClass} onClick={close}>
            Find Donors
          </NavLink>

          <NavLink to="/requests" end className={linkClass} onClick={close}>
            Blood Requests
          </NavLink>

          {user ? (
            <>
              <NavLink to="/requests/new" className={linkClass} onClick={close}>
                Create Request
              </NavLink>

              <NavLink to="/requests/my" className={linkClass} onClick={close}>
                My Requests
              </NavLink>

              <div className="relative">
                <button
                  onClick={() => setMenu(!menu)}
                  className="rounded-lg px-3 py-2 font-semibold text-gray-700 hover:bg-red-50 hover:text-brand"
                >
                  👤 {user.username} ▾
                </button>

                {menu && (
                  <div className="z-50 mt-1 flex w-56 flex-col rounded-xl border bg-white p-2 shadow-lg lg:absolute lg:right-0">
                    <Link
                      to="/profile"
                      onClick={close}
                      className="rounded-lg px-3 py-2 hover:bg-red-50"
                    >
                      My Profile
                    </Link>

                    {user.donor_id ? (
                      <Link
                        to={`/donors/${user.donor_id}`}
                        onClick={close}
                        className="rounded-lg px-3 py-2 hover:bg-red-50"
                      >
                        My Donor Profile
                      </Link>
                    ) : (
                      <Link
                        to="/donors/new"
                        onClick={close}
                        className="rounded-lg px-3 py-2 hover:bg-red-50"
                      >
                        Become a Donor
                      </Link>
                    )}

                    <Link
                      to="/contacts"
                      onClick={close}
                      className="rounded-lg px-3 py-2 hover:bg-red-50"
                    >
                      Who viewed my number
                    </Link>

                    <hr className="my-1" />

                    <button
                      onClick={handleLogout}
                      className="rounded-lg px-3 py-2 text-left text-red-700 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={close}>
                Login
              </NavLink>

              <Link
                to="/register"
                onClick={close}
                className="rounded-lg bg-brand px-5 py-2 text-center font-semibold text-white hover:bg-brand-dark lg:ml-2"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}