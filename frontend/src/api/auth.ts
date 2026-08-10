import api from './client'
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterOtpResponse,
  RegisterPayload,
  RegisterVerifyPayload,
  User,
} from '../types'

export const login = (data: LoginPayload) =>
  api.post<AuthResponse>('/auth/login', data).then((r) => r.data)

export const registerSendOtp = (data: RegisterPayload) =>
  api.post<RegisterOtpResponse>('/auth/register/send-otp', data).then((r) => r.data)

export const registerResendOtp = (data: RegisterPayload) =>
  api.post<RegisterOtpResponse>('/auth/register/resend-otp', data).then((r) => r.data)

export const registerVerify = (data: RegisterVerifyPayload) =>
  api.post<AuthResponse>('/auth/register/verify', data).then((r) => r.data)

/** @deprecated Use registerSendOtp — kept for compatibility */
export const register = (data: RegisterPayload) =>
  api.post<RegisterOtpResponse>('/auth/register', data).then((r) => r.data)

export const forgotPassword = (data: ForgotPasswordPayload) =>
  api.post<{ message: string }>('/auth/forgot-password', data).then((r) => r.data)

export const changePassword = (data: ChangePasswordPayload) =>
  api.post<{ message: string }>('/auth/change-password', data).then((r) => r.data)

export const getMe = () => api.get<User>('/auth/me').then((r) => r.data)

export const logout = () => api.post('/auth/logout')
