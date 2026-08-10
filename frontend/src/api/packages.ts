import api from './client'
import type { Package } from '../types'

export const getPackages = (featured?: boolean) =>
  api
    .get<Package[]>('/packages', { params: featured ? { featured: true } : undefined })
    .then((r) => r.data)

export const getPackage = (id: number) =>
  api.get<Package>(`/packages/${id}`).then((r) => r.data)
