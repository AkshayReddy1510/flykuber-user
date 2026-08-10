import api from './client'
import type { Partner } from '../types'

export const getPartners = () => api.get<Partner[]>('/partners').then((r) => r.data)
