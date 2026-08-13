import api from './client'
import type { Booking, BookingSummary, BookingStatus, CreateBookingPayload } from '../types'

export const createBooking = (data: CreateBookingPayload) =>
  api.post<Booking>('/bookings', data).then((r) => r.data)

export const getBookings = (params?: {
  status?: BookingStatus
  search?: string
  start_date?: string
  end_date?: string
}) => api.get<Booking[]>('/bookings', { params }).then((r) => r.data)

type RawSummary = {
  total: number
  requested: number
  confirmed: number
  scheduled: number
  completed: number
  cancelled: number
}

export const getBookingSummary = () =>
  api.get<RawSummary>('/bookings/summary').then((r) => ({
    upcoming: r.data.requested + r.data.confirmed + r.data.scheduled,
    completed: r.data.completed,
    cancelled: r.data.cancelled,
  } satisfies BookingSummary))

const isBookingCode = (id: string | number) => typeof id === 'string' && id.startsWith('BK-')

export const getBooking = (id: string | number) => {
  const path = isBookingCode(id) ? `/bookings/by-code/${id}` : `/bookings/${id}`
  return api.get<Booking>(path).then((r) => r.data)
}

export const cancelBooking = (id: string | number) => {
  const path = isBookingCode(id) ? `/bookings/by-code/${id}/status` : `/bookings/${id}/status`
  return api.patch<Booking>(path, { status: 'cancelled' }).then((r) => r.data)
}

export const submitTransactionId = (id: string | number, transaction_id: string) => {
  const path = isBookingCode(id)
    ? `/bookings/by-code/${id}/transaction-id`
    : `/bookings/${id}/transaction-id`
  return api.patch<Booking>(path, { transaction_id }).then((r) => r.data)
}
