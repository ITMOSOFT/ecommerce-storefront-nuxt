const SESSION_KEY = 'itmosoft-storefront-session-v1'

function createUuid(): string {
  const bytes = new Uint8Array(16)
  const webCrypto = globalThis.crypto

  if (webCrypto && typeof webCrypto.getRandomValues === 'function') {
    webCrypto.getRandomValues(bytes)
  } else {
    // Fallback for older or restricted browser environments.
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function useStorefrontSession() {
  const key = useState<string | null>('storefront-session-key', () => null)
  const getKey = () => {
    if (!import.meta.client) return ''
    if (!key.value) {
      key.value = localStorage.getItem(SESSION_KEY) || createUuid()
      localStorage.setItem(SESSION_KEY, key.value)
    }
    return key.value
  }
  return { getKey }
}
