import type { BookingStatus } from '../types'

const statuses: BookingStatus[] = ['requested', 'confirmed', 'scheduled', 'completed']

const labels: Record<BookingStatus, string> = {
  requested: 'Requested',
  confirmed: 'Confirmed',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

interface StatusPillsProps {
  current: BookingStatus
}

export default function StatusPills({ current }: StatusPillsProps) {
  if (current === 'cancelled') {
    return <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-semibold text-red-400">Cancelled</span>
  }

  const currentIndex = statuses.indexOf(current)

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status, index) => {
        const active = index <= currentIndex
        return (
          <span
            key={status}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              active ? 'bg-gold/20 text-gold' : 'bg-cardAlt text-muted'
            }`}
          >
            {labels[status]}
          </span>
        )
      })}
    </div>
  )
}
