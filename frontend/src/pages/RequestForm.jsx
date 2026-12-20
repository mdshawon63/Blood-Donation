import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { GROUPS, inputClass } from '../ui'

export default function RequestForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    patient_name: '',
    blood_group: '',
    hospital_name: '',
    location: '',
    required_date: '',
    bags_required: 1,
    contact_number: '',
    description: '',
  })
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(editing)
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    if (!editing) return

    api(`/requests/${id}/`)
      .then((r) => {
        if (!r.is_owner) {
          setDenied(true)
          return
        }

        setForm({
          patient_name: r.patient_name,
          blood_group: r.blood_group,
          hospital_name: r.hospital_name,
          location: r.location,
          required_date: r.required_date,
          bags_required: r.bags_required,
          contact_number: r.contact_number,
          description: r.description || '',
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

    try {
      const saved = await api(editing ? `/requests/${id}/` : '/requests/', {
        method: editing ? 'PATCH' : 'POST',
        body: { ...form, bags_required: Number(form.bags_required) },
      })

      navigate(`/requests/${saved.id}`)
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
        You are not allowed to edit this request.
      </p>
    )
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:py-12">
      <form onSubmit={submit} className="rounded-2xl bg-white p-4 shadow sm:p-8">
        <h1 className="text-center text-2xl font-extrabold">
          {editing ? 'Edit Blood Request' : 'Create Blood Request'}
        </h1>

        {errors.length > 0 && (
          <div className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">
            {errors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        <label className="mt-5 block">
          <span className="mb-1 block font-semibold">Patient Name</span>
          <input
            className={inputClass}
            value={form.patient_name}
            onChange={(e) => update('patient_name', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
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
          <span className="mb-1 block font-semibold">Hospital Name</span>
          <input
            className={inputClass}
            value={form.hospital_name}
            onChange={(e) => update('hospital_name', e.target.value)}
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
          <span className="mb-1 block font-semibold">Required Date</span>
          <input
            type="date"
            className={inputClass}
            value={form.required_date}
            onChange={(e) => update('required_date', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Bags Required</span>
          <input
            type="number"
            min="1"
            className={inputClass}
            value={form.bags_required}
            onChange={(e) => update('bags_required', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Contact Number</span>
          <input
            className={inputClass}
            placeholder="01XXXXXXXXX"
            value={form.contact_number}
            onChange={(e) => update('contact_number', e.target.value)}
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="mb-1 block font-semibold">Details (optional)</span>
          <textarea
            rows="4"
            className={inputClass}
            placeholder="Write reason or additional information..."
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {busy ? 'Please wait…' : editing ? 'Update Request' : 'Submit Request'}
        </button>
      </form>
    </div>
  )
}