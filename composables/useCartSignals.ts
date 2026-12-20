export function useCartSignals() {
  const cart = useCart()
  const auth = useCustomerAuth()
  const { request } = useApi()
  const session = useStorefrontSession()
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastPayload = ''

  const sync = async () => {
    if (!import.meta.client || cart.lines.value.length === 0) return
    const payload = {
      session_key: session.getKey(),
      email: auth.customer.value?.email || null,
      items: cart.lines.value.map(line => ({ product_id: line.product_id, variant_id: line.variant_id, quantity: line.quantity })),
    }
    const signature = JSON.stringify(payload)
    if (signature === lastPayload) return
    try {
      await request('/cart/signal', { method: 'POST', body: payload })
      lastPayload = signature
    } catch (error) {
      // Cart persistence remains local if the signal endpoint is temporarily unavailable.
      console.warn('[Storefront Cart] Could not sync cart activity:', error)
    }
  }

  const schedule = () => {
    if (!import.meta.client) return
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void sync(), 900)
  }

  watch(() => cart.lines.value.map(line => `${line.product_id}:${line.variant_id}:${line.quantity}`).join('|'), schedule)
  watch(() => auth.customer.value?.id, () => { lastPayload = ''; schedule() })

  onBeforeUnmount(() => { if (timer) clearTimeout(timer) })
  return { sync }
}
