import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { useAuth } from '../AuthContext'
import { statusClass } from '../ui'

export default function RequestDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const requestKey = `${id}:${user?.id ?? ''}`
  const [state, setState] = useState({ key: null, request: null, error: '' })
  const request = state.key === requestKey ? state.request : null
  const error = state.key === requestKey ? state.error : ''
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let cancelled = false

    api(`/requests/${id}/`)
      .then((data) => {
        if (!cancelled) setState({ key: requestKey, request: data, error: '' })
      })
      .catch((e) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            request: null,
            error: e.status === 404 ? 'Request not found.' : e.message,
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id, requestKey])

  async function changeStatus(status) {
    setActionError('')

    try {
      const updated = await api(`/requests/${id}/`, {
        method: 'PATCH',
        body: { status },
      })
      setState({ key: requestKey, request: updated, error: '' })
    } catch (e) {
      setActionError(errorMessages(e).join(' '))
    }
  }

  async function remove() {
    if (!window.confirm('Delete this blood request?')) return

    try {
      await api(`/requests/${id}/`, { method: 'DELETE' })
      navigate('/requests/my')
    } catch (e) {
      setActionError(errorMessages(e).join(' '))
    }
  }

  if (error) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-xl font-bold text-red-700">{error}</p>
        <Link to="/requests" className="mt-4 inline-block text-brand underline">
          Back to Requests
        </Link>
      </div>
    )
  }

  if (!request) {
    return <p className="px-4 py-24 text-center text-gray-500">Loading…</p>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold">{request.patient_name}</h1>

          <div className="flex gap-2">
            <span className="rounded-full bg-brand px-4 py-1 font-bold text-white">
              {request.blood_group}
            </span>

            <span
              className={`rounded-full px-4 py-1 font-semibold ${statusClass(
                request.status
              )}`}
            >
              {request.status}
            </span>
          </div>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Posted by {request.requester_name}
        </p>

        <hr className="my-6" />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">🏥 Hospital</p>
            <p className="mt-1">{request.hospital_name}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">📍 Location</p>
            <p className="mt-1">{request.location}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">📅 Required Date</p>
            <p className="mt-1">{request.required_date}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="font-semibold">🩸 Bags Required</p>
            <p className="mt-1">{request.bags_required}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4 md:col-span-2">
            <p className="font-semibold">📞 Contact Number</p>
            <p className="mt-1">{request.contact_number}</p>

            {user ? (
              <a
                href={`tel:${request.contact_number}`}
                className="mt-2 inline-block rounded-lg bg-green-600 px-4 py-1 text-sm font-semibold text-white hover:bg-green-700"
              >
                Call
              </a>
            ) : (
              <Link
                to="/login"
                state={{ from: location.pathname }}
                className="mt-2 inline-block rounded-lg bg-brand px-4 py-1 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Login to see number
              </Link>
            )}
          </div>
        </div>

        {request.description && (
          <div className="mt-6">
            <h2 className="text-lg font-bold">Details</h2>
            <p className="mt-1 text-gray-600">{request.description}</p>
          </div>
        )}

        {actionError && (
          <p className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {actionError}
          </p>
        )}

        {request.is_owner && (
          <div className="mt-6 border-t pt-6">
            <p className="mb-2 font-semibold">Change status</p>

            <div className="flex flex-wrap gap-2">
              {['Pending', 'Fulfilled', 'Cancelled'].map((s) => (
                <button
                  key={s}
                  onClick={() => changeStatus(s)}
                  disabled={request.status === s}
                  className="rounded-lg border border-gray-300 px-4 py-1 font-semibold hover:bg-gray-100 disabled:bg-gray-200 disabled:opacity-60"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-4 flex gap-3">
              <Link
                to={`/requests/${request.id}/edit`}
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
          </div>
        )}

        <Link
          to="/requests"
          className="mt-6 inline-block rounded-lg border border-gray-300 px-5 py-2 text-gray-600 hover:bg-gray-100"
        >
          ← Back to Requests
        </Link>
      </div>
    </div>
  )
}