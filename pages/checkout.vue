<template>
  <section class="site-shell page-enter py-12 sm:py-20">
    <div class="mb-10"><div class="eyebrow text-moss">Almost yours</div><h1 class="mt-3 font-display text-5xl font-extrabold tracking-[-.08em] sm:text-6xl">Checkout<span class="text-moss">.</span></h1><p class="mt-4 text-sm text-muted">A few details, then we'll take care of the rest.</p></div>
    <div v-if="!cart.lines.value.length" class="soft-card p-8 text-center"><p class="text-sm text-muted">Your bag is empty.</p><NuxtLink to="/products" class="btn-primary mt-5">Explore the collection</NuxtLink></div>
    <form v-else class="grid gap-8 lg:grid-cols-[1.25fr_.75fr]" @submit.prevent="placeOrder">
      <div class="grid gap-5">
        <section class="soft-card p-5 sm:p-7"><div class="flex items-center justify-between"><div><div class="eyebrow text-moss">01 / Contact</div><h2 class="mt-2 font-display text-xl font-extrabold">Your details</h2></div><NuxtLink to="/account" class="text-xs font-bold underline underline-offset-4">{{ auth.customer.value ? 'Account' : 'Sign in' }}</NuxtLink></div>
          <div class="mt-6 grid gap-4 sm:grid-cols-2"><div><label class="field-label">First name *</label><input v-model="form.first_name" class="field" autocomplete="given-name" required /></div><div><label class="field-label">Last name</label><input v-model="form.last_name" class="field" autocomplete="family-name" /></div><div><label class="field-label">Email address *</label><input v-model="form.email" type="email" class="field" autocomplete="email" required /></div><div><label class="field-label">Phone number *</label><input v-model="form.phone" class="field" autocomplete="tel" required /></div></div>
        </section>
        <section class="soft-card p-5 sm:p-7"><div class="eyebrow text-moss">02 / Delivery</div><h2 class="mt-2 font-display text-xl font-extrabold">Where should we send it?</h2><div class="mt-6 grid gap-4 sm:grid-cols-2"><div class="sm:col-span-2"><label class="field-label">Street address *</label><input v-model="form.address_line_1" class="field" autocomplete="street-address" required /></div><div><label class="field-label">City *</label><input v-model="form.city" class="field" autocomplete="address-level2" required /></div><div><label class="field-label">State / province</label><input v-model="form.state" class="field" autocomplete="address-level1" /></div><div><label class="field-label">Postal code</label><input v-model="form.postal_code" class="field" autocomplete="postal-code" /></div><div><label class="field-label">Country code *</label><input v-model="form.country" class="field" maxlength="2" required /></div></div>
          <div class="mt-6"><label class="field-label">Delivery method *</label><select v-model="form.shipping_method_id" class="field" required><option value="">Choose delivery</option><option v-for="method in shippingMethods" :key="method.id" :value="String(method.id)">{{ method.name }}</option></select><p v-if="!shippingMethods.length" class="mt-2 text-xs text-clay">No delivery methods are configured yet. Please contact the store.</p></div>
        </section>
        <section class="soft-card p-5 sm:p-7"><div class="eyebrow text-moss">03 / Payment</div><h2 class="mt-2 font-display text-xl font-extrabold">How would you like to pay?</h2><div class="mt-6 grid gap-3"><label v-for="method in paymentMethods" :key="method.code" class="flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition" :class="form.payment_method === method.code ? 'border-moss bg-[#f2f5ee]' : 'border-line bg-white/40 hover:border-ink/30'"><input v-model="form.payment_method" type="radio" :value="method.code" class="mt-1 accent-moss"/><span class="min-w-0"><span class="block text-sm font-bold">{{ method.label }}</span><span class="mt-1 block text-xs leading-5 text-muted">{{ method.description }}</span></span></label></div><p v-if="!paymentMethods.length" class="mt-3 text-xs text-clay">No payment methods are currently enabled.</p><div class="mt-6"><label class="field-label">Discount code</label><div class="flex gap-2"><input v-model="form.coupon_code" class="field" placeholder="Enter code (optional)"/><button type="button" class="btn-secondary shrink-0" :disabled="quoting" @click="refreshQuote">Apply</button></div></div><div class="mt-5"><label class="field-label">Order note</label><textarea v-model="form.note" rows="3" class="field !h-auto py-3" placeholder="Anything we should know?"/></div></section>
      </div>
      <aside class="h-fit lg:sticky lg:top-28"><div class="soft-card p-5 sm:p-7"><div class="eyebrow text-moss">Your order</div><div class="mt-5 grid gap-4"> <div v-for="line in cart.lines.value" :key="line.variant_id" class="flex items-center gap-3"><div class="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-[#e8e7df]"><img v-if="line.product.images[0]" :src="line.product.images[0].url" :alt="line.product.name" class="h-full w-full object-cover"/><span class="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[9px] text-white">{{ line.quantity }}</span></div><div class="min-w-0 flex-1"><div class="truncate text-xs font-bold">{{ line.product.name }}</div><div class="mt-1 text-[10px] text-muted">{{ line.variant.name }}</div></div><strong class="text-xs">{{ money.format(line.variant.price * line.quantity) }}</strong></div></div>
          <div class="my-6 border-t border-ink/10"></div><div class="grid gap-3 text-xs"><div class="flex justify-between"><span class="text-muted">Subtotal</span><strong>{{ quote ? money.format(quote.subtotal, quote.currency) : money.format(cart.subtotal.value) }}</strong></div><div class="flex justify-between"><span class="text-muted">Discount</span><strong>{{ quote ? `− ${money.format(quote.discount_total, quote.currency)}` : '—' }}</strong></div><div class="flex justify-between"><span class="text-muted">Tax</span><strong>{{ quote ? money.format(quote.tax_total, quote.currency) : '—' }}</strong></div><div class="flex justify-between"><span class="text-muted">Delivery</span><strong>{{ quote ? money.format(quote.shipping_total, quote.currency) : 'Calculated at checkout' }}</strong></div></div><div class="my-6 border-t border-ink/10"></div><div class="flex items-end justify-between"><span class="text-sm font-bold">Total</span><strong class="font-display text-2xl font-extrabold">{{ quote ? money.format(quote.grand_total, quote.currency) : money.format(cart.subtotal.value) }}</strong></div><p v-if="quoteError" class="mt-4 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{{ quoteError }}</p><p v-if="errorMessage" class="mt-4 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{{ errorMessage }}</p><button class="btn-primary mt-6 w-full" type="submit" :disabled="submitting || !paymentMethods.length || !shippingMethods.length"><span v-if="submitting">Placing your order…</span><span v-else>Place order · {{ quote ? money.format(quote.grand_total, quote.currency) : money.format(cart.subtotal.value) }}</span><span v-if="!submitting">↗</span></button><p class="mt-4 text-center text-[10px] leading-5 text-muted">Your total is recalculated and validated securely by the store before your order is created.</p></div></aside>
    </form>
  </section>
</template>
<script setup lang="ts">
import type { CheckoutQuote, PaymentMethod, ShippingMethod, PlacedOrder } from '~/types/storefront'

/**
 * crypto.randomUUID() is restricted to secure contexts in browsers.
 * getRandomValues() remains available in modern browsers on local LAN HTTP origins.
 */
const createCheckoutIdempotencyKey = (): string => {
  const cryptoApi = globalThis.crypto

  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }

  if (typeof cryptoApi?.getRandomValues !== 'function') {
    throw new Error('Secure random number generation is unavailable in this browser.')
  }

  const bytes = new Uint8Array(16)
  cryptoApi.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-')
}

useHead({ title: 'Secure checkout' })
const cart = useCart(); const money = useMoney(); const { request } = useApi(); const auth = useCustomerAuth(); const storefrontSession = useStorefrontSession()
const configData = useNuxtData<{ data: { payment_methods: PaymentMethod[]; shipping_methods: ShippingMethod[] } }>('storefront-config')
const paymentMethods = computed(() => configData.data.value?.data?.payment_methods || [])
const shippingMethods = computed(() => configData.data.value?.data?.shipping_methods || [])
const form = reactive({ first_name: '', last_name: '', email: '', phone: '', address_line_1: '', city: '', state: 'Punjab', postal_code: '', country: 'PK', shipping_method_id: '', payment_method: 'cod', coupon_code: '', note: '' })
const quote = ref<CheckoutQuote | null>(null); const quoteError = ref(''); const errorMessage = ref(''); const submitting = ref(false); const quoting = ref(false)
const quoteAddress = () => ({ country: form.country, city: form.city, state: form.state, postal_code: form.postal_code })
const refreshQuote = async () => {
  if (!cart.lines.value.length || !form.shipping_method_id || !form.city || !form.country) { quote.value = null; return }
  quoting.value = true; quoteError.value = ''
  try {
    const result = await request<{ data: CheckoutQuote }>('/checkout/quote', { method: 'POST', body: { cart: cart.lines.value.map(l => ({ product_id: l.product_id, variant_id: l.variant_id, quantity: l.quantity })), cart_session_key: storefrontSession.getKey(), address: quoteAddress(), shipping_method_id: Number(form.shipping_method_id), coupon_code: form.coupon_code || null } })
    quote.value = result.data
  } catch (error: any) { quote.value = null; quoteError.value = error?.data?.message || 'We could not calculate delivery for this address yet.' }
  finally { quoting.value = false }
}
let quoteTimer: ReturnType<typeof setTimeout> | undefined
watch(() => [form.city, form.state, form.postal_code, form.country, form.shipping_method_id, form.coupon_code, cart.lines.value.map(l => `${l.variant_id}:${l.quantity}`).join(',')], () => { clearTimeout(quoteTimer); quoteTimer = setTimeout(() => void refreshQuote(), 500) }, { immediate: true })
onMounted(async () => { await auth.restore(); if (auth.customer.value) { form.first_name = auth.customer.value.first_name; form.last_name = auth.customer.value.last_name || ''; form.email = auth.customer.value.email; form.phone = auth.customer.value.phone || '' } if (paymentMethods.value.length && !paymentMethods.value.some(p => p.code === form.payment_method)) form.payment_method = paymentMethods.value[0].code })
const placeOrder = async () => {
  errorMessage.value = ''
  if (!cart.lines.value.length) return
  submitting.value = true
  try {
    let key = sessionStorage.getItem('storefront-checkout-key')
    if (!key) {
      key = createCheckoutIdempotencyKey()
      sessionStorage.setItem('storefront-checkout-key', key)
    }

    const response = await request<{ data: PlacedOrder }>('/orders', { method: 'POST', headers: { 'Idempotency-Key': key }, body: { cart: cart.lines.value.map(l => ({ product_id: l.product_id, variant_id: l.variant_id, quantity: l.quantity })), cart_session_key: storefrontSession.getKey(), ...form, shipping_method_id: Number(form.shipping_method_id) } })
    sessionStorage.setItem('storefront-last-order', JSON.stringify(response.data))
    sessionStorage.removeItem('storefront-checkout-key')
    cart.clear()
    await navigateTo(`/order/${encodeURIComponent(response.data.order_number)}`)
  } catch (error: any) {
    // Keep the customer-facing message concise while retaining the actual failure
    // in DevTools so frontend errors before the API request can be diagnosed.
    console.error('[Storefront Checkout] Order submission failed:', error)
    const errors = error?.data?.errors
    errorMessage.value = errors ? Object.values(errors).flat().join(' ') : (error?.data?.message || 'We could not place your order. Please review your details and try again.')
  } finally { submitting.value = false }
}
</script>
