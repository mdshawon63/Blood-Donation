import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessages } from '../api'
import { useAuth } from '../AuthContext'

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none'

const FIELDS = [
  { name: 'first_name', label: 'First Name', type: 'text' },
  { name: 'last_name', label: 'Last Name', type: 'text' },
  { name: 'username', label: 'Username', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
  { name: 'password2', label: 'Confirm Password', type: 'password' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    password2: '',
  })
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors([])

    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">Create Account</h1>

        {errors.length > 0 && (
          <div className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {errors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        {FIELDS.map((field) => (
          <label key={field.name} className="mt-4 block">
            <span className="mb-1 block font-semibold">{field.label}</span>
            <input
              type={field.type}
              className={inputClass}
              value={form[field.name]}
              onChange={(e) =>
                setForm({ ...form, [field.name]: e.target.value })
              }
              required
            />
          </label>
        ))}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? 'Please wait…' : 'Register'}
        </button>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand">
            Login
          </Link>
        </p>
      </form>
    </div>
  )
}