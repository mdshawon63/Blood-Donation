import { Link } from 'react-router-dom'
import { statusClass } from '../ui'

export default function RequestCard({ request }) {
  return (
    <div className="flex flex-col rounded-2xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold">{request.patient_name}</h3>

        <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-white">
          {request.blood_group}
        </span>
      </div>

      <p className="mt-3 text-sm text-gray-600">🏥 {request.hospital_name}</p>
      <p className="mt-1 text-sm text-gray-600">📍 {request.location}</p>
      <p className="mt-1 text-sm text-gray-600">
        📅 Needed by {request.required_date}
      </p>
      <p className="mt-1 text-sm text-gray-600">
        🩸 {request.bags_required} bag(s)
      </p>

      <div className="mt-3">
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClass(
            request.status
          )}`}
        >
          {request.status}
        </span>
      </div>

      <Link
        to={`/requests/${request.id}`}
        className="mt-4 rounded-lg border border-brand py-2 text-center font-semibold text-brand hover:bg-brand hover:text-white"
      >
        View Details
      </Link>
    </div>
  )
}