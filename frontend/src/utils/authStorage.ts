const REMEMBERED_EMAIL_KEY = 'remembered_email'
const REMEMBERED_PHONE_KEY = 'remembered_phone'

export function getRememberedEmail(): string {
  return localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? ''
}

export function setRememberedEmail(email: string): void {
  localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim().toLowerCase())
}

export function getRememberedPhone(): string {
  return localStorage.getItem(REMEMBERED_PHONE_KEY) ?? ''
}

export function setRememberedPhone(phone: string): void {
  localStorage.setItem(REMEMBERED_PHONE_KEY, phone.trim())
}
