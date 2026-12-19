<template>
  <section class="site-shell page-enter py-16 sm:py-24"><div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div class="eyebrow text-moss">Your account</div><h1 class="mt-3 font-display text-5xl font-extrabold tracking-[-.08em]">Your orders.</h1></div><NuxtLink to="/products" class="btn-secondary">Continue shopping</NuxtLink></div>
    <div v-if="!auth.customer.value" class="soft-card mt-9 p-8 text-center"><p class="text-sm text-muted">Sign in to see your order history.</p><NuxtLink to="/account" class="btn-primary mt-5">Sign in</NuxtLink></div>
    <div v-else-if="pending" class="mt-9 grid gap-3"><div v-for="i in 3" :key="i" class="h-24 animate-pulse rounded-2xl bg-ink/5"></div></div>
    <div v-else-if="orders.length" class="mt-9 grid gap-3"><NuxtLink v-for="order in orders" :key="order.order_number" :to="`/account/orders/${order.order_number}`" class="soft-card flex flex-col justify-between gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-soft sm:flex-row sm:items-center"><div><div class="text-xs font-bold">{{ order.order_number }}</div><div class="mt-2 text-xs text-muted">{{ order.placed_at ? new Date(order.placed_at).toLocaleDateString() : 'Order placed' }} · {{ order.items.length }} item(s)</div></div><div class="flex items-center justify-between gap-5 sm:justify-end"><span class="rounded-full bg-[#eef2e9] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-moss">{{ order.status }}</span><strong class="font-display text-lg font-extrabold">{{ money.format(order.grand_total, order.currency) }}</strong><span>↗</span></div></NuxtLink></div>
    <div v-else class="soft-card mt-9 p-10 text-center"><h2 class="font-display text-2xl font-extrabold">No orders just yet.</h2><p class="mt-2 text-sm text-muted">When you place an order, it will appear here.</p><NuxtLink to="/products" class="btn-primary mt-6">Explore the collection</NuxtLink></div>
    <p v-if="errorMessage" class="mt-5 text-sm text-clay">{{ errorMessage }}</p>
  </section>
</template>
<script setup lang="ts">
useHead({ title: 'Your orders' })
const auth = useCustomerAuth(); const money = useMoney(); const { request } = useApi()
interface OrderRow { order_number: string; status: string; currency: string; grand_total: number; placed_at: string | null; items: unknown[] }
const orders = ref<OrderRow[]>([]); const pending = ref(true); const errorMessage = ref('')
onMounted(async () => { await auth.restore(); if (!auth.customer.value) { pending.value = false; return } try { const response = await request<{ data: OrderRow[] }>('/orders'); orders.value = response.data } catch (error: any) { errorMessage.value = error?.data?.message || 'Unable to load your orders.' } finally { pending.value = false } })
</script>
