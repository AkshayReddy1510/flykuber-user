export interface User {
  id: number
  customer_id: string
  full_name: string
  email: string
  phone: string
  email_verified?: boolean
}

export interface Package {
  id: number
  name: string
  description: string
  image_url: string
  duration: string
  capacity: number
  price: number
  featured: boolean
}

export interface Partner {
  id: number
  name: string
  logo_url: string
}

export type BookingStatus = 'requested' | 'confirmed' | 'scheduled' | 'completed' | 'cancelled'

export interface Booking {
  id: number
  booking_id: string
  user_id: number
  package_id: number
  package_name?: string
  travel_date: string
  tour_end_date?: string | null
  passengers: number
  adults?: number
  children?: number
  infants?: number
  rooms?: number
  extra_bed?: number
  vehicle?: string | null
  hotel_type?: string | null
  traveler_name: string
  photo_id_type?: string | null
  photo_id_number?: string | null
  mobile_no?: string | null
  gender?: string | null
  nationality?: string | null
  emergency_no?: string | null
  address_correspondence?: string | null
  additional_requirement?: string | null
  full_charter?: boolean
  amount: number
  status: BookingStatus
  notes?: string | null
  transaction_id?: string | null
  bank_account_name?: string | null
  bank_account_number?: string | null
  bank_ifsc?: string | null
  bank_name?: string | null
  bank_branch?: string | null
  upi_id?: string | null
  deposit_amount?: number | null
  balance_amount?: number | null
  passenger_details?: BookingPassenger[]
  created_at: string
}

export interface BookingPassenger {
  id: number
  sn: number
  full_name: string
  last_name: string
  gender: string
  age: string
  contact_no: string
  photo_id_type: string
  aadhar_no: string
  date_of_birth: string
  address: string
  weight: string
}

export interface BookingSummary {
  upcoming: number
  completed: number
  cancelled: number
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface ContactPayload {
  full_name: string
  email: string
  phone: string
  customer_id?: string
  message: string
}

export interface RegisterPayload {
  full_name: string
  email: string
  phone: string
  password: string
}

export interface RegisterOtpResponse {
  message: string
  expires_in: number
  otp?: string | null
}

export interface RegisterVerifyPayload {
  email: string
  otp: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface PassengerPayload {
  full_name: string
  last_name: string
  gender: string
  age: string
  contact_no: string
  photo_id_type: string
  aadhar_no: string
  date_of_birth: string
  address: string
  weight: string
}

export interface CreateBookingPayload {
  package_id: number
  tour_start_date: string
  adults: number
  children: number
  infants: number
  lead_traveler_name: string
  photo_id_type: string
  photo_id_number: string
  mobile_no: string
  gender: string
  nationality?: string
  emergency_no?: string
  address_correspondence: string
  additional_requirement?: string
  full_charter?: boolean
  passenger_details: PassengerPayload[]
}

export interface ProfileUpdatePayload {
  full_name?: string
  phone?: string
}

export interface ForgotPasswordPayload {
  email: string
  phone: string
  new_password: string
}

export interface ChangePasswordPayload {
  current_password: string
  new_password: string
}

export interface AppNotification {
  id: number
  user_id: number
  title: string
  body: string
  event_type: string
  booking_id: number | null
  booking_code: string | null
  read_at: string | null
  created_at: string
}
