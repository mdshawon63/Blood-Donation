import { Link } from 'react-router-dom'

export default function DonorCard({ donor }) {
  return (
    <div className="flex flex-col rounded-2xl bg-white p-6 shadow transition hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-4 flex justify-center">
        {donor.profile_picture ? (
          <img
            src={donor.profile_picture}
            alt={donor.name}
            className="h-24 w-24 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand text-4xl font-bold text-white">
            {donor.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <h3 className="text-center text-lg font-bold">{donor.name}</h3>

      <div className="my-3 flex justify-center gap-2">
        <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-white">
          {donor.blood_group}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${
            donor.availability === 'Available'
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-200 text-gray-600'
          }`}
        >
          {donor.availability}
        </span>
      </div>

      <p className="text-sm text-gray-600">📞 {donor.phone}</p>
      <p className="mt-1 text-sm text-gray-600">📍 {donor.location}</p>

      <p className="mt-2 text-sm">
        {donor.is_eligible ? (
          <span className="font-semibold text-green-700">Ready to donate</span>
        ) : (
          <span className="font-semibold text-amber-700">
            Available after {donor.next_eligible_date}
          </span>
        )}
      </p>

      {donor.months_since_last_donation !== null && (
        <p className="text-xs text-gray-500">
          Last donated {donor.months_since_last_donation} month(s) ago
        </p>
      )}

      <Link
        to={`/donors/${donor.id}`}
        className="mt-4 rounded-lg border border-brand py-2 text-center font-semibold text-brand hover:bg-brand hover:text-white"
      >
        View Profile
      </Link>
    </div>
  )
}