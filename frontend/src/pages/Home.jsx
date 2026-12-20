import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const STAT_CARDS = [
  { key: 'total_donors', label: 'Total Donors', icon: '👥' },
  { key: 'available_donors', label: 'Available Donors', icon: '💚' },
  { key: 'pending_requests', label: 'Pending Requests', icon: '⏳' },
  { key: 'fulfilled_requests', label: 'Fulfilled Requests', icon: '✅' },
]

const SAFETY = [
  {
    icon: '🙈',
    title: 'Hidden numbers',
    text: 'Phone numbers stay hidden until a logged-in person asks to see them.',
  },
  {
    icon: '📅',
    title: 'Only ready donors',
    text: 'A donor who gave blood recently is marked until the 90 days gap is over.',
  },
  {
    icon: '🚩',
    title: 'Report prank calls',
    text: 'Donors can see who viewed their number and report fake calls to the admin.',
  },
]

export default function Home() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 3000)

    api('/stats/')
      .then(setStats)
      .catch(() => {})
      .finally(() => clearTimeout(timer))

    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <section className="bg-gradient-to-br from-[#7f0000] via-brand to-[#e53935] pb-24 pt-14 text-white sm:pb-32 sm:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-semibold">
              🩸 Free blood donor network
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl md:text-6xl">
              Find a donor.
              <br />
              Save a life.
            </h1>

            <p className="mt-5 max-w-lg text-base text-white/90 sm:text-lg">
              Blood is not always available when you need it. Search donors by
              blood group and area, or register yourself as a donor so people
              can reach you.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/donors"
                className="rounded-lg bg-white px-5 py-3 text-center text-base font-semibold text-brand hover:bg-gray-100 sm:px-6 sm:text-lg"
              >
                🔍 Find a Donor
              </Link>

              <Link
                to={user ? '/requests/new' : '/register'}
                className="rounded-lg border-2 border-white px-5 py-3 text-center text-base font-semibold hover:bg-white/10 sm:px-6 sm:text-lg"
              >
                {user ? 'Request Blood' : 'Join Now'}
              </Link>
            </div>
          </div>

          <div className="hidden justify-center lg:flex">
            <div className="flex h-72 w-72 items-center justify-center rounded-full border-2 border-white/30 bg-white/10 text-9xl">
              🩸
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-16 max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {STAT_CARDS.map((card) => (
            <div
              key={card.key}
              className="rounded-2xl bg-white p-6 text-center shadow-lg"
            >
              <div className="text-3xl">{card.icon}</div>
              <p className="mt-1 text-4xl font-extrabold">
                {stats ? stats[card.key] : '–'}
              </p>
              <p className="text-gray-500">{card.label}</p>
            </div>
          ))}
        </div>

        {!stats && slow && (
          <p className="mt-4 text-center text-sm text-gray-500">
            Server is waking up, please wait…
          </p>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">
          Search by blood group
        </h2>
        <p className="mt-2 text-center text-gray-500">Tap a group to see donors.</p>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {GROUPS.map((group) => (
            <Link
              key={group}
              to={`/donors?blood_group=${encodeURIComponent(group)}`}
              className="rounded-2xl border-2 border-transparent bg-white py-6 text-center text-2xl font-extrabold text-brand shadow transition hover:-translate-y-1 hover:border-brand"
            >
              🩸 {group}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">How it works</h2>

          <div className="mt-10 grid gap-8 text-center md:grid-cols-3">
            {[
              ['Search', 'Choose the blood group and your area to see donors who are ready.'],
              ['Login and view number', "Login once, then press Show number to see the donor's phone number."],
              ['Call and donate', 'Call the donor directly and arrange the donation at the hospital.'],
            ].map(([title, text], i) => (
              <div key={title}>
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand font-extrabold text-white">
                  {i + 1}
                </div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">Safe for donors</h2>
        <p className="mt-2 text-center text-gray-500">No fake calls. No disturbance.</p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAFETY.map((item) => (
            <div key={item.title} className="rounded-2xl bg-white p-7 shadow">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-3xl">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-1 text-gray-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-br from-[#7f0000] to-brand py-16 text-center text-white">
        <h2 className="text-3xl font-extrabold">Your blood can save a life</h2>
        <p className="mt-2 text-lg">Become a blood donor today.</p>

        <Link
          to={user ? '/donors/new' : '/register'}
          className="mt-6 inline-block rounded-lg bg-white px-8 py-3 text-lg font-semibold text-brand hover:bg-gray-100"
        >
          {user ? 'Become a Donor' : 'Register Now'}
        </Link>
      </section>
    </>
  )
}