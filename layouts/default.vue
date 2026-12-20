<template>
  <div class="min-h-screen bg-paper text-ink">
    <div class="border-b border-ink/10 bg-ink px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[.22em] text-white/80">
      Thoughtful finds. Delivered to your door.
    </div>
    <header class="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-xl">
      <div class="site-shell flex h-[76px] items-center justify-between gap-4">
        <NuxtLink to="/" class="font-display text-xl font-extrabold tracking-[-.07em]" aria-label="Store home">
          <img v-if="storeLogo" :src="storeLogo" :alt="storeName" class="h-9 max-w-36 object-contain" /><template v-else>{{ storeName }}<span class="text-moss">.</span></template>
        </NuxtLink>
        <nav class="hidden items-center gap-8 text-sm font-semibold md:flex">
          <NuxtLink to="/" class="nav-link">Home</NuxtLink>
          <NuxtLink to="/#collection" class="nav-link">Collection</NuxtLink>
          <NuxtLink to="/#story" class="nav-link">Our story</NuxtLink>
        </nav>
        <div class="flex items-center gap-2">
          <NuxtLink to="/account/wishlist" class="icon-link hidden sm:inline-flex" aria-label="Wishlist">♡</NuxtLink>
          <NuxtLink to="/account" class="icon-link hidden sm:inline-flex" aria-label="Your account"><IconUser /></NuxtLink>
          <NuxtLink to="/cart" class="cart-link" aria-label="Shopping bag">
            <IconBag /><span>Bag</span><span class="cart-count">{{ cart.count.value }}</span>
          </NuxtLink>
        </div>
      </div>
    </header>
    <main><slot /></main>
    <footer class="mt-24 bg-ink text-white">
      <div class="site-shell grid gap-12 py-16 md:grid-cols-[1.3fr_.7fr_.7fr]">
        <div>
          <div class="font-display text-3xl font-extrabold tracking-[-.06em]">{{ storeName }}<span class="text-lime">.</span></div>
          <p class="mt-4 max-w-sm text-sm leading-7 text-white/55">A considered collection of everyday essentials. Made to be useful, chosen to be loved.</p>
        </div>
        <div><div class="eyebrow text-lime">Explore</div><div class="mt-5 grid gap-3 text-sm text-white/70"><NuxtLink to="/">Home</NuxtLink><NuxtLink to="/#collection">Shop collection</NuxtLink><NuxtLink to="/account">My account</NuxtLink><NuxtLink to="/account/wishlist">Wishlist</NuxtLink></div></div>
        <div><div class="eyebrow text-lime">Need a hand?</div><div class="mt-5 grid gap-3 text-sm text-white/70"><a v-if="storeEmail" :href="`mailto:${storeEmail}`">{{ storeEmail }}</a><a v-if="storePhone" :href="`tel:${storePhone}`">{{ storePhone }}</a><span v-if="storeAddress">{{ storeAddress }}</span></div></div>
      </div>
      <div class="border-t border-white/10"><div class="site-shell flex flex-col justify-between gap-3 py-5 text-xs text-white/40 sm:flex-row"><span>© {{ new Date().getFullYear() }} {{ storeName }}. All rights reserved.</span><span>Thoughtfully made for everyday living.</span></div></div>
    </footer>
  </div>
</template>
<script setup lang="ts">
import { useCart } from '~/composables/useCart'
const cart = useCart()
const auth = useCustomerAuth()
const cartSignals = useCartSignals()
const wishlist = useWishlist()
onMounted(async () => { cart.hydrate(); await auth.restore(); await cartSignals.sync(); if (auth.customer.value) await wishlist.load() })
watch(() => auth.customer.value?.id, async customerId => { if (customerId) await wishlist.load(true); else await wishlist.load(true) })
const { request } = useApi()
await useAsyncData('storefront-config', () => request<{ data: { store: { name: string; email?: string; phone?: string; address?: string; logo_url?: string | null } } }>('/storefront/config').catch(() => ({ data: { store: { name: 'The Store' } } })))
const { data } = useNuxtData<{ data: { store: { name: string; email?: string; phone?: string; address?: string; logo_url?: string | null } } }>('storefront-config')
const storeName = computed(() => data.value?.data?.store?.name || 'The Store')
const storeLogo = computed(() => data.value?.data?.store?.logo_url || '')
const storeEmail = computed(() => data.value?.data?.store?.email || '')
const storePhone = computed(() => data.value?.data?.store?.phone || '')
const storeAddress = computed(() => data.value?.data?.store?.address || '')
</script>
