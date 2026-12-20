import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { useAuth } from '../AuthContext'
import { GROUPS, inputClass } from '../ui'

export default function DonorForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    blood_group: '',
    phone: '',
    location: '',
    last_donation_date: '',
    availability: 'Available',
    description: '',
  })
  const [picture, setPicture] = useState(null)
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(editing)
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    if (!editing) return

    api(`/donors/${id}/`)
      .then((d) => {
        if (!d.is_owner) {
          setDenied(true)
          return
        }

        setForm({
          blood_group: d.blood_group,
          phone: d.phone,
          location: d.location,
          last_donation_date: d.last_donation_date || '',
          availability: d.availability,
          description: d.description || '',
        })
      })
      .catch((e) => setErrors(errorMessages(e)))
      .finally(() => setLoading(false))
  }, [id, editing])

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors([])

    const data = new FormData()

    Object.entries(form).forEach(([key, value]) => data.append(key, value))

    if (picture) {
      data.append('profile_picture', picture)
    }

    try {
      const donor = await api(editing ? `/donors/${id}/` : '/donors/', {
        method: editing ? 'PATCH' : 'POST',
        body: data,
      })

      await refreshUser()
      navigate(`/donors/${donor.id}`)
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <p className="px-4 py-24 text-center text-gray-500">Loading…</p>
  }

  if (denied) {
    return (
      <p className="px-4 py-24 text-center text-red-700">
        You are not allowed to edit this profile.
      </p>
    )
  }

  if (!editing && user.donor_id) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-lg font-semibold">
          You already have a donor profile.
        </p>

        <Link
          to={`/donors/${user.donor_id}/edit`}
          className="mt-4 inline-block rounded-lg bg-brand px-6 py-2 font-semibold text-white hover:bg-brand-dark"
        >
          Edit my profile
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">
          {editing ? 'Edit Donor Profile' : 'Become a Donor'}
        </h1>

        {errors.length > 0 && (
          <div className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {errors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        <label className="mt-5 block">
          <span className="mb-1 block font-semibold">Blood Group</span>
          <select
            className={inputClass}
            value={form.blood_group}
            onChange={(e) => update('blood_group', e.target.value)}
            required
          >
            <option value="">Select blood group</option>
            {GROUPS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Phone</span>
          <input
            className={inputClass}
            placeholder="01XXXXXXXXX"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Location</span>
          <input
            className={inputClass}
            placeholder="Example: Dhaka"
            value={form.location}
            onChange={(e) => update('location', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Last Donation Date</span>
          <input
            type="date"
            className={inputClass}
            value={form.last_donation_date}
            onChange={(e) => update('last_donation_date', e.target.value)}
          />
          <span className="text-xs text-gray-500">
            Leave empty if you never donated.
          </span>
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Availability</span>
          <select
            className={inputClass}
            value={form.availability}
            onChange={(e) => update('availability', e.target.value)}
          >
            <option value="Available">Available</option>
            <option value="Not Available">Not Available</option>
          </select>
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Description</span>
          <textarea
            rows="4"
            className={inputClass}
            placeholder="Write a short description..."
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Photo (optional)</span>
          <input
            type="file"
            accept="image/*"
            className={inputClass}
            onChange={(e) => setPicture(e.target.files[0] || null)}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? 'Please wait…' : editing ? 'Update Profile' : 'Create Donor Profile'}
        </button>
      </form>
    </div>
  )
}