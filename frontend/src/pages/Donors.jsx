import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import DonorCard from '../components/DonorCard'

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none'

export default function Donors() {
  const [params, setParams] = useSearchParams()

  const [form, setForm] = useState({
    blood_group: params.get('blood_group') || '',
    location: params.get('location') || '',
    availability: params.get('availability') || '',
    ready_only: params.get('ready_only') === '1',
  })

  const [state, setState] = useState({ query: null, donors: null, error: '' })

  const query = params.toString()
  const donors = state.query === query ? state.donors : null
  const error = state.query === query ? state.error : ''

  useEffect(() => {
    let cancelled = false

    api(`/donors/${query ? `?${query}` : ''}`)
      .then((data) => {
        if (!cancelled) setState({ query, donors: data, error: '' })
      })
      .catch((e) => {
        if (!cancelled) setState({ query, donors: null, error: e.message })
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

    if (form.blood_group) next.set('blood_group', form.blood_group)
    if (form.location.trim()) next.set('location', form.location.trim())
    if (form.availability) next.set('availability', form.availability)
    if (form.ready_only) next.set('ready_only', '1')

    setParams(next)
  }

  function reset() {
    setForm({
      blood_group: '',
      location: '',
      availability: '',
      ready_only: false,
    })
    setParams({})
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">Find Blood Donors</h1>
        <p className="mt-1 text-gray-500">
          Search for available blood donors near you.
        </p>
      </div>

      <form onSubmit={submit} className="mb-10 rounded-2xl bg-white p-4 shadow sm:p-6">
        <div className="grid gap-4 md:grid-cols-3">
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
            <span className="mb-1 block font-semibold">Availability</span>
            <select
              className={inputClass}
              value={form.availability}
              onChange={(e) => update('availability', e.target.value)}
            >
              <option value="">All</option>
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </select>
          </label>
        </div>

        <label className="mt-4 flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.ready_only}
            onChange={(e) => update('ready_only', e.target.checked)}
          />
          Show only donors who are ready to donate now
        </label>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            className="rounded-lg bg-brand px-6 py-2 text-center font-semibold text-white hover:bg-brand-dark"
          >
            🔍 Search
          </button>

          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-gray-300 px-6 py-2 text-center font-semibold text-gray-600 hover:bg-gray-100"
          >
            Reset
          </button>
        </div>
      </form>

      {error && (
        <p className="rounded bg-red-100 p-4 text-red-700">
          Could not load donors: {error}
        </p>
      )}

      {!donors && !error && <p className="text-gray-500">Loading…</p>}

      {donors && (
        <>
          <p className="mb-4 font-semibold text-gray-600">
            {donors.length} donor(s) found
          </p>

          {donors.length === 0 ? (
            <div className="rounded-2xl bg-white py-16 text-center shadow">
              <p className="text-xl font-bold">No donors found</p>
              <p className="text-gray-500">Try different search filters.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <DonorCard key={donor.id} donor={donor} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}