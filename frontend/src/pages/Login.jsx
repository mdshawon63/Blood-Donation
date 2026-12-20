import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { errorMessages } from '../api'
import { useAuth } from '../AuthContext'

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors([])

    try {
      await login(username, password)
      navigate(location.state?.from || '/')
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">Login</h1>

        {errors.length > 0 && (
          <div className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {errors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        <label className="mt-5 block">
          <span className="mb-1 block font-semibold">Username</span>
          <input
            className={inputClass}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Password</span>
          <input
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? 'Please wait…' : 'Login'}
        </button>

        <p className="mt-4 text-center text-sm text-gray-600">
          New here?{' '}
          <Link to="/register" className="font-semibold text-brand">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  )
}