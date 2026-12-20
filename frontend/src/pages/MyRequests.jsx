import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import RequestCard from '../components/RequestCard'

export default function MyRequests() {
  const [requests, setRequests] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/requests/my/')
      .then(setRequests)
      .catch((e) => setError(e.message))
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">My Requests</h1>

        <Link
          to="/requests/new"
          className="rounded-lg bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-dark"
        >
          + New Request
        </Link>
      </div>

      {error && <p className="rounded bg-red-100 p-4 text-red-700">{error}</p>}

      {!requests && !error && <p className="text-gray-500">Loading…</p>}

      {requests && requests.length === 0 && (
        <div className="rounded-2xl bg-white py-16 text-center shadow">
          <p className="text-xl font-bold">You have no requests yet</p>
        </div>
      )}

      {requests && requests.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((r) => (
            <RequestCard key={r.id} request={r} />
          ))}
        </div>
      )}
    </div>
  )
}