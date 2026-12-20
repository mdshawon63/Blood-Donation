import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessages } from '../api'
import { useAuth } from '../AuthContext'
import { inputClass } from '../ui'

export default function Contacts() {
  const { user } = useAuth()

  const [logs, setLogs] = useState(null)
  const [notes, setNotes] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    api('/contacts/')
      .then(setLogs)
      .catch((e) => setError(e.message))
  }, [])

  async function report(logId) {
    setError('')

    try {
      await api(`/contacts/${logId}/report/`, {
        method: 'POST',
        body: { note: notes[logId] || '' },
      })

      setLogs(logs.map((l) => (l.id === logId ? { ...l, reported: true } : l)))
    } catch (e) {
      setError(errorMessages(e).join(' '))
    }
  }

  if (!user.donor_id) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="text-lg font-semibold">
          Create a donor profile first. Then you can see who viewed your number.
        </p>

        <Link
          to="/donors/new"
          className="mt-4 inline-block rounded-lg bg-brand px-6 py-2 font-semibold text-white hover:bg-brand-dark"
        >
          Become a Donor
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Who viewed my number</h1>

      <p className="mt-2 text-gray-500">
        Every person who sees your number is saved here. If someone called just
        for fun, press Report. The admin reviews it and can block that user.
      </p>

      {error && (
        <p className="mt-4 rounded bg-red-100 p-3 text-red-700">{error}</p>
      )}

      {!logs && !error && <p className="mt-6 text-gray-500">Loading…</p>}

      {logs && logs.length === 0 && (
        <p className="mt-6 text-gray-500">Nobody has viewed your number yet.</p>
      )}

      {logs && logs.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow">
          <table className="responsive-table w-full text-left">
            <thead className="border-b bg-gray-50">
              <tr>
                <th className="p-3">Person</th>
                <th className="p-3">Email</th>
                <th className="p-3">Time</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b last:border-0">
                  <td className="p-3" data-label="Person">
                    {log.viewer_name}{' '}
                    <span className="text-sm text-gray-500">
                      @{log.viewer_username}
                    </span>
                  </td>

                  <td className="p-3" data-label="Email">{log.viewer_email}</td>

                  <td className="p-3" data-label="Time">
                    {new Date(log.created_at).toLocaleString()}
                  </td>

                  <td className="p-3" data-label="Status">
                    {log.reported ? (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                        Reported
                      </span>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          className={inputClass}
                          placeholder="Reason (optional)"
                          maxLength={200}
                          value={notes[log.id] || ''}
                          onChange={(e) =>
                            setNotes({ ...notes, [log.id]: e.target.value })
                          }
                        />

                        <button
                          onClick={() => report(log.id)}
                          className="rounded-lg border border-red-600 px-3 py-1 font-semibold text-red-600 hover:bg-red-600 hover:text-white"
                        >
                          Report
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}