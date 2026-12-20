<template>
  <section class="site-shell page-enter py-16 sm:py-24">
    <NuxtLink to="/account/orders" class="text-xs font-bold text-muted underline underline-offset-4">← Back to orders</NuxtLink>
    <div v-if="order" class="mx-auto mt-8 max-w-3xl">
      <div class="eyebrow text-moss">Order details</div>
      <h1 class="mt-3 font-display text-4xl font-extrabold tracking-[-.07em]">{{ order.order_number }}</h1>
      <div class="soft-card mt-8 p-6 sm:p-8">
        <div class="flex justify-between"><span class="text-xs text-muted">Order status</span><strong class="text-xs uppercase">{{ order.status }}</strong></div>
        <div class="mt-2 flex justify-between"><span class="text-xs text-muted">Payment status</span><strong class="text-xs uppercase">{{ order.payment_status }}</strong></div>
        <div class="my-6 border-t border-ink/10"></div>
        <div v-for="item in order.items" :key="item.id" class="flex flex-col gap-3 border-b border-ink/5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div><strong>{{ item.name }}</strong><div class="mt-1 text-xs text-muted">{{ item.variant }} · {{ item.quantity }} × {{ money.format(item.unit_price, order.currency) }}</div>
            <NuxtLink v-if="order.status === 'delivered' && item.product_slug" :to="`/products/${item.product_slug}`" class="mt-2 inline-block text-xs font-bold text-moss underline underline-offset-4">Review this product</NuxtLink>
          </div>
          <strong>{{ money.format(item.line_total, order.currency) }}</strong>
        </div>
        <div class="mt-6 flex justify-between"><span class="text-sm font-bold">Total</span><strong class="font-display text-2xl font-extrabold">{{ money.format(order.grand_total, order.currency) }}</strong></div>
        <div v-if="order.payment_method === 'bank_transfer' && order.bank_accounts?.length && !isClosedOrder" class="mt-8 rounded-xl bg-[#f1f4ed] p-5"><div class="eyebrow text-moss">Bank transfer accounts</div><div v-for="bank in order.bank_accounts" :key="bank.bank_name + bank.account_title" class="mt-4 border-b border-ink/10 pb-3 last:border-0"><strong class="text-sm">{{ bank.bank_name }}</strong><p class="mt-1 text-xs text-muted">{{ bank.account_title }} · {{ bank.account_number || bank.iban }}</p></div><p class="mt-3 text-xs text-muted">{{ order.transfer_instructions }}</p></div>
        <div v-if="!isClosedOrder && order.shipments?.length" class="mt-8"><div class="eyebrow text-moss">Delivery tracking</div><div v-for="shipment in order.shipments" :key="shipment.tracking_number" class="mt-3 text-sm">{{ shipment.carrier }} · {{ shipment.status }} <a v-if="shipment.tracking_url" :href="shipment.tracking_url" target="_blank" rel="noopener" class="underline">Track parcel</a></div></div>
        <div v-if="isClosedOrder" class="mt-7 rounded-xl bg-[#f1f4ed] p-4 text-xs leading-6 text-muted">Tracking details are no longer available because this order is {{ order.status }}.</div>
      </div>

      <div v-if="order.status === 'delivered'" class="soft-card mt-5 p-6 sm:p-8">
        <div class="eyebrow text-moss">Returns</div>
        <h2 class="mt-2 font-display text-2xl font-extrabold">Need to return something?</h2>
        <p class="mt-2 text-sm leading-6 text-muted">Select the products and quantities you want to return. Your request will be reviewed by the store before anything is refunded.</p>
        <div v-if="order.return_requests?.length" class="mt-4 rounded-xl bg-[#f1f4ed] p-4 text-sm">Return request <strong>{{ order.return_requests[0].number }}</strong> · {{ order.return_requests[0].status }}</div>
        <form v-else class="mt-5 grid gap-4" @submit.prevent="submitReturn">
          <div v-for="item in order.items" :key="item.id" class="flex items-center gap-3 rounded-xl border border-line p-3">
            <input v-model="returnItems[item.id].selected" type="checkbox" class="h-4 w-4 accent-moss" />
            <div class="min-w-0 flex-1"><div class="text-sm font-bold">{{ item.name }}</div><div class="text-xs text-muted">{{ item.variant }} · Ordered {{ item.quantity }}</div></div>
            <input v-model.number="returnItems[item.id].quantity" type="number" min="1" :max="item.quantity" :disabled="!returnItems[item.id].selected" class="field w-20" aria-label="Return quantity" />
          </div>
          <textarea v-model="returnReason" class="field min-h-24" required minlength="5" maxlength="2000" placeholder="Tell us why you would like to return these products…"></textarea>
          <p v-if="returnMessage" class="text-xs font-semibold text-moss">{{ returnMessage }}</p><p v-if="returnError" class="text-xs text-red-700">{{ returnError }}</p>
          <button class="btn-primary" :disabled="returnSubmitting">{{ returnSubmitting ? 'Submitting…' : 'Submit return request' }}</button>
        </form>
      </div>
    </div>
    <div v-else-if="pending" class="mt-10 text-sm text-muted">Loading order…</div><div v-else class="mt-10 text-sm text-clay">{{ errorMessage }}</div>
  </section>
</template>
<script setup lang="ts">
const route = useRoute(); const auth = useCustomerAuth(); const { request } = useApi(); const money = useMoney()
const order = ref<any>(null); const pending = ref(true); const errorMessage = ref('')
const returnItems = reactive<Record<number, { selected: boolean; quantity: number }>>({})
const returnReason = ref(''); const returnSubmitting = ref(false); const returnMessage = ref(''); const returnError = ref('')
const isClosedOrder = computed(() => ['returned', 'cancelled', 'refunded'].includes(order.value?.status))
useHead({ title: 'Order details' })
onMounted(async () => {
  await auth.restore(); if (!auth.customer.value) { pending.value = false; errorMessage.value = 'Please sign in to view this order.'; return }
  try {
    const response = await request<{ data: any }>(`/orders/${encodeURIComponent(String(route.params.orderNumber))}`); order.value = response.data
    for (const item of order.value.items) returnItems[item.id] = { selected: false, quantity: item.quantity }
  } catch (error: any) { errorMessage.value = error?.data?.message || 'Order not found.' } finally { pending.value = false }
})
const submitReturn = async () => {
  if (!order.value) return
  const items = order.value.items.filter((item: any) => returnItems[item.id]?.selected).map((item: any) => ({ order_item_id: item.id, quantity: Math.min(item.quantity, Math.max(1, Number(returnItems[item.id].quantity) || 1)) }))
  if (!items.length) { returnError.value = 'Select at least one product to return.'; return }
  returnSubmitting.value = true; returnError.value = ''; returnMessage.value = ''
  try {
    const response = await request<{ data: { number: string; status: string }; message: string }>(`/orders/${encodeURIComponent(order.value.order_number)}/returns`, { method: 'POST', body: { reason: returnReason.value, items } })
    order.value.return_requests = [{ ...response.data, reason: returnReason.value }]; returnMessage.value = response.message || 'Return request submitted.'
  } catch (error: any) { returnError.value = error?.data?.message || Object.values(error?.data?.errors || {}).flat().join(' ') || 'Unable to submit return request.' }
  finally { returnSubmitting.value = false }
}
</script>
