import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'
import type { AppNotification } from '../types'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const [items, setItems] = useState<AppNotification[]>([])
  const wrapRef = useRef<HTMLDivElement>(null)

  const refreshCount = useCallback(() => {
    void getUnreadCount()
      .then((r) => setUnread(r.unread))
      .catch(() => setUnread(0))
  }, [])

  const loadItems = useCallback(() => {
    void getNotifications()
      .then(setItems)
      .catch(() => setItems([]))
  }, [])

  useEffect(() => {
    refreshCount()
    const timer = window.setInterval(refreshCount, 30000)
    return () => window.clearInterval(timer)
  }, [refreshCount])

  useEffect(() => {
    if (!open) return
    loadItems()
    const onClick = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open, loadItems])

  const onToggle = () => {
    setOpen((prev) => !prev)
  }

  const onRead = async (item: AppNotification) => {
    if (!item.read_at) {
      await markNotificationRead(item.id).catch(() => undefined)
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read_at: new Date().toISOString() } : n)),
      )
      setUnread((n) => Math.max(0, n - 1))
    }
  }

  const onReadAll = async () => {
    await markAllNotificationsRead().catch(() => undefined)
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })))
    setUnread(0)
  }

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={onToggle}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 text-muted hover:text-white"
        aria-label="Notifications"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-[1.1rem] rounded-full bg-gold px-1 text-center text-[10px] font-semibold text-bg">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-lg border border-white/10 bg-card shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <p className="text-sm text-white">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={() => void onReadAll()} className="text-xs text-gold hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No notifications yet.</p>}
            {items.map((item) => (
              <Link
                key={item.id}
                to="/account/track"
                onClick={() => void onRead(item)}
                className={`block border-b border-white/5 px-3 py-2 text-left hover:bg-white/5 ${item.read_at ? 'opacity-70' : ''}`}
              >
                <p className="text-sm text-white">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted">{item.body}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
