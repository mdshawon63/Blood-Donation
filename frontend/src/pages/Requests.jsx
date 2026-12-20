import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import RequestCard from '../components/RequestCard'
import { GROUPS, inputClass } from '../ui'

const STATUSES = ['Pending', 'Fulfilled', 'Cancelled']

export default function Requests() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()

  const [form, setForm] = useState({
    search: params.get('search') || '',
    blood_group: params.get('blood_group') || '',
    location: params.get('location') || '',
    status: params.get('status') || '',
  })

  const query = params.toString()
  const [state, setState] = useState({ query: null, requests: null, error: '' })
  const requests = state.query === query ? state.requests : null
  const error = state.query === query ? state.error : ''

  useEffect(() => {
    let cancelled = false

    api(`/requests/${query ? `?${query}` : ''}`)
      .then((data) => {
        if (!cancelled) setState({ query, requests: data, error: '' })
      })
      .catch((e) => {
        if (!cancelled) setState({ query, requests: null, error: e.message })
      })

    return () => {
      cancelled = true
    }
  }, [query])

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  function submit(e) {
    e.preventDefault()

    const next = new URLSearchParams()

    if (form.search.trim()) next.set('search', form.search.trim())
    if (form.blood_group) next.set('blood_group', form.blood_group)
    if (form.location.trim()) next.set('location', form.location.trim())
    if (form.status) next.set('status', form.status)

    setParams(next)
  }

  function reset() {
    setForm({
      search: '',
      blood_group: '',
      location: '',
      status: '',
    })
    setParams({})
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Blood Requests</h1>
          <p className="mt-1 text-gray-500">
            Find people who urgently need blood.
          </p>
        </div>

        {user && (
          <Link
            to="/requests/new"
            className="rounded-lg bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-dark"
          >
            + Create Request
          </Link>
        )}
      </div>

      <form onSubmit={submit} className="mb-10 rounded-2xl bg-white p-4 shadow sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block font-semibold">Search</span>
            <input
              className={inputClass}
              placeholder="Patient or hospital"
              value={form.search}
              onChange={(e) => update('search', e.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-semibold">Blood Group</span>
            <select
              className={inputClass}
              value={form.blood_group}
              onChange={(e) => update('blood_group', e.target.value)}
            >
              <option value="">All Blood Groups</option>
              {GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block font-semibold">Location</span>
            <input
              className={inputClass}
              placeholder="Example: Dhaka"
              value={form.location}
              onChange={(e) => update('location', e.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-semibold">Status</span>
            <select
              className={inputClass}
              value={form.status}
              onChange={(e) => update('status', e.target.value)}
            >
              <option value="">All Status</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            className="rounded-lg bg-brand px-6 py-2 font-semibold text-white hover:bg-brand-dark"
          >
            🔍 Search
          </button>

          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-300 px-6 py-2 font-semibold text-gray-600 hover:bg-gray-100"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <p className="rounded bg-red-100 p-4 text-red-700">
          Could not load requests: {error}
        </p>
      )}

      {!requests && !error && <p className="text-gray-500">Loading…</p>}

      {requests && (
        <>
          <p className="mb-4 font-semibold text-gray-600">
            {requests.length} request(s) found
          </p>

          {requests.length === 0 ? (
            <div className="rounded-2xl bg-white py-16 text-center shadow">
              <p className="text-xl font-bold">No blood requests found</p>
              <p className="text-gray-500">Try different search filters.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {requests.map((r) => (
                <RequestCard key={r.id} request={r} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
