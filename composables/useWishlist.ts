import type { WishlistProduct } from '~/types/storefront'

export function useWishlist() {
  const { request } = useApi()
  const auth = useCustomerAuth()
  const items = useState<WishlistProduct[]>('storefront-wishlist-items', () => [])
  const loadedForCustomer = useState<number | null>('storefront-wishlist-customer-id', () => null)
  const loading = useState<boolean>('storefront-wishlist-loading', () => false)

  const load = async (force = false) => {
    await auth.restore()
    const customerId = auth.customer.value?.id
    if (!customerId) { items.value = []; loadedForCustomer.value = null; return }
    if (loading.value) return
    if (!force && loadedForCustomer.value === customerId) return
    loading.value = true
    try {
      const response = await request<{ data: WishlistProduct[] }>('/wishlist')
      items.value = response.data || []
      loadedForCustomer.value = customerId
    } finally { loading.value = false }
  }

  const contains = (productId: number) => items.value.some(item => item.id === productId)

  const add = async (productId: number) => {
    await auth.restore()
    const customerId = auth.customer.value?.id
    if (!customerId) { await navigateTo('/account?next=wishlist'); return false }
    await request('/wishlist/items', { method: 'POST', body: { product_id: productId } })
    if (!contains(productId)) items.value = [...items.value, { id: productId, name: 'Saved product', slug: null, image_url: null }]
    loadedForCustomer.value = customerId
    return true
  }

  const remove = async (productId: number) => {
    await request(`/wishlist/items/${productId}`, { method: 'DELETE' })
    items.value = items.value.filter(item => item.id !== productId)
  }

  const toggle = async (productId: number) => contains(productId) ? remove(productId) : add(productId)

  return { items, loading, load, contains, add, remove, toggle }
}
