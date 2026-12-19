<template>
  <section class="site-shell page-enter py-10 sm:py-16">
    <NuxtLink to="/products" class="inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-ink">← Back to collection</NuxtLink>
    <div v-if="pending" class="mt-8 grid gap-10 lg:grid-cols-2"><div class="aspect-[4/5] animate-pulse rounded-3xl bg-ink/5"></div><div class="h-96 animate-pulse rounded-3xl bg-ink/5"></div></div>
    <div v-else-if="product" class="mt-8 grid gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-20">
      <div class="grid gap-3 sm:grid-cols-2"><div v-for="(image, index) in product.images" :key="image.url" class="overflow-hidden rounded-[24px] bg-[#e8e7df]" :class="index === 0 ? 'sm:col-span-2' : ''"><img :src="image.url" :alt="image.alt" class="h-full max-h-[720px] min-h-[230px] w-full object-cover" :loading="index === 0 ? 'eager' : 'lazy'" /></div><div v-if="!product.images.length" class="product-image flex items-center justify-center rounded-[24px] bg-gradient-to-br from-[#e3e7dc] to-[#d7ddd3]"><span class="text-6xl text-moss">✳</span></div></div>
      <div class="lg:sticky lg:top-32 lg:self-start"><div class="eyebrow text-moss">Considered essentials</div><h1 class="mt-4 font-display text-4xl font-extrabold leading-[1.02] tracking-[-.07em] sm:text-6xl">{{ product.name }}</h1><p class="mt-5 text-sm leading-7 text-muted">{{ product.short_description }}</p><div class="mt-7 font-display text-2xl font-extrabold">{{ money.format(selectedVariant?.price || 0) }}</div><div v-if="selectedVariant?.compare_at_price" class="mt-1 text-sm text-muted line-through">{{ money.format(selectedVariant.compare_at_price) }}</div>
        <div v-if="product.variants.length > 1" class="mt-9"><label class="field-label">Choose an option</label><div class="grid gap-2"> <button v-for="variant in product.variants" :key="variant.id" class="flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition" :class="selectedVariant?.id === variant.id ? 'border-ink bg-white' : 'border-line bg-white/40 hover:border-ink/40'" :disabled="!variant.in_stock" @click="selectedVariant = variant"><span class="font-semibold">{{ variant.name }}</span><span class="text-xs text-muted">{{ variant.in_stock ? money.format(variant.price) : 'Sold out' }}</span></button></div></div>
        <div class="mt-8 flex items-center gap-3"><div class="flex h-[52px] items-center rounded-full border border-line bg-white/70 px-2"><button class="h-9 w-9 rounded-full text-lg" aria-label="Decrease quantity" @click="quantity = Math.max(1, quantity - 1)">−</button><span class="w-8 text-center text-sm font-bold">{{ quantity }}</span><button class="h-9 w-9 rounded-full text-lg" aria-label="Increase quantity" @click="quantity = Math.min(99, quantity + 1)">+</button></div><button class="btn-primary flex-1" :disabled="!selectedVariant?.in_stock" @click="addToCart">{{ selectedVariant?.in_stock ? 'Add to bag' : 'Currently unavailable' }} <span>↗</span></button></div>
        <p v-if="added" class="mt-3 text-xs font-semibold text-moss">Added to your bag.</p>
        <div class="mt-9 grid gap-4 border-t border-ink/10 pt-6 text-xs text-muted"><div class="flex justify-between"><span>Delivery</span><span>Calculated at checkout</span></div><div class="flex justify-between"><span>Payment</span><span>COD & bank transfer options</span></div><div class="flex justify-between"><span>SKU</span><span>{{ selectedVariant?.sku || product.sku || '—' }}</span></div></div>
        <div v-if="product.description" class="mt-10 border-t border-ink/10 pt-7"><div class="eyebrow text-moss">Product details</div><p class="mt-4 whitespace-pre-line text-sm leading-7 text-muted">{{ product.description }}</p></div>
      </div>
    </div>
    <div v-else class="soft-card mt-10 p-10 text-center"><h1 class="font-display text-3xl font-extrabold">We couldn't find that product.</h1><NuxtLink to="/products" class="btn-primary mt-6">Back to collection</NuxtLink></div>
  </section>
</template>
<script setup lang="ts">
import type { Product, ProductVariant } from '~/types/storefront'
const route = useRoute(); const { request } = useApi(); const cart = useCart(); const money = useMoney()
const productKey = computed(() => `product-${String(route.params.slug)}`)
const { data, pending } = await useAsyncData(productKey, () => request<{ data: Product }>(`/products/${encodeURIComponent(String(route.params.slug))}`).catch(() => null), { watch: [() => route.params.slug] })
const product = computed(() => data.value?.data || null)
const selectedVariant = ref<ProductVariant | null>(null)
const quantity = ref(1); const added = ref(false)
watch(product, value => { selectedVariant.value = value ? (value.variants.find(v => v.in_stock) || value.variants[0] || null) : null }, { immediate: true })
watch(() => route.params.slug, () => { selectedVariant.value = null; quantity.value = 1; added.value = false })
const addToCart = () => { if (!product.value || !selectedVariant.value) return; cart.add(product.value, selectedVariant.value, quantity.value); added.value = true }
useHead(() => ({ title: product.value?.name || 'Product' }))
</script>
