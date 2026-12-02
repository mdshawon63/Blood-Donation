export const GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-brand focus:outline-none'

export function statusClass(status) {
  if (status === 'Fulfilled') return 'bg-green-100 text-green-700'
  if (status === 'Cancelled') return 'bg-gray-200 text-gray-600'
  return 'bg-amber-100 text-amber-700'
}