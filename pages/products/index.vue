<template>
  <section class="site-shell page-enter py-16 sm:py-24">
    <div class="max-w-2xl"><div class="eyebrow text-moss">Shop all</div><h1 class="mt-3 font-display text-5xl font-extrabold tracking-[-.08em] sm:text-7xl">The collection.</h1><p class="mt-5 max-w-lg text-sm leading-7 text-muted">A focused selection of pieces chosen to make everyday living feel a little better.</p></div>
    <div class="mt-12 flex items-center justify-between border-b border-ink/10 pb-4 text-xs text-muted"><span>{{ products.length }} products shown</span><span>Thoughtfully selected</span></div>
    <div v-if="pending" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><div v-for="i in 6" :key="i" class="aspect-[4/5] animate-pulse rounded-3xl bg-ink/5"></div></div>
    <div v-else-if="products.length" class="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"><ProductCard v-for="product in products" :key="product.id" :product="product" /></div>
    <div v-else class="soft-card mt-8 p-10 text-center text-sm text-muted">No published products are available right now.</div>
  </section>
</template>
<script setup lang="ts">
import type { Product } from '~/types/storefront'
useHead({ title: 'Shop the collection' })
const { request } = useApi()
const { data, pending } = await useAsyncData('all-products', () => request<{ data: Product[] }>('/products?per_page=24').catch(() => ({ data: [] as Product[] })))
const products = computed(() => data.value?.data || [])
</script>
