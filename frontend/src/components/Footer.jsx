import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:py-12 md:grid-cols-3">
        <div>
          <h5 className="text-lg font-bold">🩸 BloodLife</h5>
          <p className="mt-2 text-gray-400">
            Find a donor. Save a life. BloodLife connects blood donors with
            people who need blood.
          </p>
        </div>

        <div>
          <h5 className="text-lg font-bold">Quick Links</h5>
          <ul className="mt-2 space-y-1 text-gray-400">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/donors" className="hover:text-white">Find Donors</Link></li>
            <li><Link to="/requests" className="hover:text-white">Blood Requests</Link></li>
          </ul>
        </div>

        <div>
          <h5 className="text-lg font-bold">Contact</h5>
          <p className="mt-2 text-gray-400">📞 +8801960122965</p>
          <p className="text-gray-400">✉️ shawonsikdar632@gmail.com</p>
          <p className="text-gray-400">📍 Bangladesh</p>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} BloodLife. All Rights Reserved.
      </div>
    </footer>
  )
}