import api from './client'
import type { ProfileUpdatePayload, User } from '../types'

export const getProfile = () => api.get<User>('/profile').then((r) => r.data)

export const updateProfile = (data: ProfileUpdatePayload) =>
  api.put<User>('/profile', data).then((r) => r.data)
