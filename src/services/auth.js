export async function hashPassword(password, salt) {
  const enc = new TextEncoder()
  const data = enc.encode(salt + password)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function generateSalt() {
  const arr = new Uint8Array(16)
  crypto.getRandomValues(arr)
  return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function verifyPassword(password, salt, hash) {
  const h = await hashPassword(password, salt)
  return h === hash
}
