import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { useAuth } from '../AuthContext'

export default function DonorDetail() {
  const { id } = useParams()
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const requestKey = `${id}:${user?.id ?? ''}`
  const [state, setState] = useState({ key: null, donor: null, error: '' })
  const donor = state.key === requestKey ? state.donor : null
  const error = state.key === requestKey ? state.error : ''
  const [revealError, setRevealError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false

    api(`/donors/${id}/`)
      .then((data) => {
        if (!cancelled) setState({ key: requestKey, donor: data, error: '' })
      })
      .catch((e) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            donor: null,
            error: e.status === 404 ? 'Donor not found.' : e.message,
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, requestKey])

  async function reveal() {
    setBusy(true)
    setRevealError('')

    try {
      const data = await api(`/donors/${id}/reveal/`, { method: 'POST' })
      setState({
        key: requestKey,
        donor: { ...donor, phone: data.phone, phone_visible: true },
        error: '',
      })
    } catch (e) {
      setRevealError(errorMessages(e).join(' '))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm('Delete your donor profile?')) return

    try {
      await api(`/donors/${id}/`, { method: 'DELETE' })
      await refreshUser()
      navigate('/donors')
    } catch (e) {
      setRevealError(errorMessages(e).join(' '))
    }
  }

  if (error) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-xl font-bold text-red-700">{error}</p>
        <Link to="/donors" className="mt-4 inline-block text-brand underline">
          Back to Donors
        </Link>
      </div>
    )
  }

  if (!donor) {
    return <p className="px-4 py-24 text-center text-gray-500">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <div className="text-center">
          {donor.profile_picture ? (
            <img
              src={donor.profile_picture}
              alt={donor.name}
              className="mx-auto h-36 w-36 rounded-full object-cover"
            />
          ) : (
            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-brand text-6xl font-bold text-white">
              {donor.name.charAt(0).toUpperCase()}
            </div>
          )}

          <h1 className="mt-4 text-3xl font-extrabold">{donor.name}</h1>

          <div className="mt-3 flex justify-center gap-2">
            <span className="rounded-full bg-brand px-4 py-1 font-bold text-white">
              {donor.blood_group}
            </span>

            <span
              className={`rounded-full px-4 py-1 font-semibold ${
                donor.availability === 'Available'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {donor.availability}
            </span>
          </div>
        </div>

        <hr className="my-6" />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">📞 Phone</p>

            <p className="mt-1">{donor.phone}</p>

            {donor.phone_visible ? (
              <a
                href={`tel:${donor.phone}`}
                className="mt-2 inline-block rounded-lg bg-green-600 px-4 py-1 text-sm font-semibold text-white hover:bg-green-700"
              >
                Call
              </a>
            ) : user ? (
              <>
                <button
                  onClick={reveal}
                  disabled={busy}
                  className="mt-2 rounded-lg bg-brand px-4 py-1 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
                >
                  {busy ? 'Please wait…' : 'Show number'}
                </button>

                <p className="mt-2 text-xs text-gray-500">
                  Your name is saved with this contact. Prank or fake calls are
                  reported to the admin and the account is blocked.
                </p>
              </>
            ) : (
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="mt-2 inline-block rounded-lg bg-brand px-4 py-1 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Login to see number
              </Link>
            )}

            {revealError && (
              <p className="mt-2 rounded bg-red-100 p-2 text-sm text-red-700">
                {revealError}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">📍 Location</p>
            <p className="mt-1">{donor.location}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4 md:col-span-2">
            <p className="font-semibold">📅 Last Donation</p>

            {donor.last_donation_date ? (
              <>
                <p className="mt-1">
                  {donor.last_donation_date} ({donor.months_since_last_donation}{' '}
                  month(s) ago)
                </p>

                {!donor.is_eligible && (
                  <p className="text-sm text-amber-700">
                    Can donate again after {donor.next_eligible_date}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-1">Not donated yet</p>
            )}
          </div>
        </div>

        {donor.description && (
          <div className="mt-6">
            <h2 className="text-lg font-bold">About Donor</h2>
            <p className="mt-1 text-gray-600">{donor.description}</p>
          </div>
        )}

        {donor.is_owner && (
          <div className="mt-6 flex gap-3 border-t pt-6">
            <Link
              to={`/donors/${donor.id}/edit`}
              className="rounded-lg bg-amber-500 px-5 py-2 font-semibold text-white hover:bg-amber-600"
            >
              Edit
            </Link>

            <button
              onClick={remove}
              className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        )}

        <Link
          to="/donors"
          className="mt-6 inline-block rounded-lg border border-gray-300 px-5 py-2 text-gray-600 hover:bg-gray-100"
        >
          ← Back to Donors
        </Link>
      </div>
    </div>
  )
}