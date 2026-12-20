import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { useAuth } from '../AuthContext'
import { inputClass } from '../ui'

export default function Profile() {
  const { user, refreshUser } = useAuth()

  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  })
  const [errors, setErrors] = useState([])
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors([])
    setSaved(false)

    try {
      await api('/auth/me/', { method: 'PATCH', body: form })
      await refreshUser()
      setSaved(true)
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">My Profile</h1>

        <p className="mt-1 text-center text-gray-500">@{user.username}</p>

        {errors.length > 0 && (
          <div className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {errors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        {saved && (
          <p className="mt-4 rounded bg-green-100 p-3 text-sm text-green-700">
            Profile updated successfully.
          </p>
        )}

        <label className="mt-5 block">
          <span className="mb-1 block font-semibold">First Name</span>
          <input
            className={inputClass}
            value={form.first_name}
            onChange={(e) => setForm({ ...form, first_name: e.target.value })}
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Last Name</span>
          <input
            className={inputClass}
            value={form.last_name}
            onChange={(e) => setForm({ ...form, last_name: e.target.value })}
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Email</span>
          <input
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? 'Please wait…' : 'Save Changes'}
        </button>

        <div className="mt-6 border-t pt-4 text-center">
          {user.donor_id ? (
            <Link
              to={`/donors/${user.donor_id}`}
              className="font-semibold text-brand"
            >
              View my donor profile
            </Link>
          ) : (
            <Link to="/donors/new" className="font-semibold text-brand">
              Become a Donor
            </Link>
          )}
        </div>
      </form>
    </div>
  )
}