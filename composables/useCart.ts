import type { CartLine, Product, ProductVariant } from '~/types/storefront'

const STORAGE_KEY = 'itmosoft-storefront-cart-v1'

export function useCart() {
  const lines = useState<CartLine[]>('storefront-cart', () => [])
  const hydrated = useState<boolean>('storefront-cart-hydrated', () => false)

  const hydrate = () => {
    if (!import.meta.client || hydrated.value) return
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) lines.value = JSON.parse(saved) as CartLine[]
    } catch { lines.value = [] }
    hydrated.value = true
  }

  const persist = () => {
    if (import.meta.client && hydrated.value) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines.value))
  }

  const add = (product: Product, variant: ProductVariant, quantity = 1) => {
    const existing = lines.value.find(line => line.variant_id === variant.id)
    if (existing) existing.quantity = Math.min(99, existing.quantity + quantity)
    else lines.value.push({ product_id: product.id, variant_id: variant.id, quantity: Math.max(1, quantity), product, variant })
    persist()
  }

  const setQuantity = (variantId: number, quantity: number) => {
    const line = lines.value.find(item => item.variant_id === variantId)
    if (!line) return
    if (quantity < 1) remove(variantId)
    else { line.quantity = Math.min(99, Math.floor(quantity)); persist() }
  }

  const remove = (variantId: number) => {
    lines.value = lines.value.filter(item => item.variant_id !== variantId)
    persist()
  }

  const clear = () => { lines.value = []; persist() }
  const count = computed(() => lines.value.reduce((sum, item) => sum + item.quantity, 0))
  const subtotal = computed(() => lines.value.reduce((sum, item) => sum + item.variant.price * item.quantity, 0))

  if (import.meta.client) onMounted(hydrate)
  return { lines, hydrated, hydrate, add, setQuantity, remove, clear, count, subtotal }
}
