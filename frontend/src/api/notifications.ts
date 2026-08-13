import api from './client'
import type { AppNotification } from '../types'

export const getNotifications = () =>
  api.get<AppNotification[]>('/notifications').then((r) => r.data)

export const getUnreadCount = () =>
  api.get<{ unread: number }>('/notifications/unread-count').then((r) => r.data)

export const markNotificationRead = (id: number) =>
  api.patch<AppNotification>(`/notifications/${id}/read`).then((r) => r.data)

export const markAllNotificationsRead = () =>
  api.patch<{ message: string }>('/notifications/read-all').then((r) => r.data)
