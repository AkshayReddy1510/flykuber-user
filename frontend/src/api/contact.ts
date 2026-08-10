import api from './client'
import type { ContactPayload } from '../types'

export const submitContact = (data: ContactPayload) =>
  api.post('/contact', data).then((r) => r.data)
