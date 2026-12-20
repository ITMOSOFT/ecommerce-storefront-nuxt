<template>
  <article class="product-card group relative">
    <NuxtLink :to="`/products/${product.slug}`" class="product-image relative block rounded-[22px]">
      <img v-if="image" :src="image" :alt="product.name" loading="lazy" />
      <div v-else class="flex h-full items-center justify-center bg-gradient-to-br from-[#e3e7dc] via-[#e8e3d8] to-[#d7ddd3]"><div class="flex h-32 w-32 items-center justify-center rounded-full border border-white/70 bg-white/20 text-4xl text-moss">✳</div></div>
      <span class="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.15em] text-ink">In the collection</span>
      <span class="absolute bottom-4 right-4 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-lime text-lg opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">↗</span>
    </NuxtLink>
    <button type="button" class="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-xl shadow-sm" :aria-label="wishlisted ? 'Remove from wishlist' : 'Add to wishlist'" @click.stop.prevent="toggleWishlist">{{ wishlisted ? '♥' : '♡' }}</button>
    <div class="flex items-start justify-between gap-3 pt-4"><div class="min-w-0"><NuxtLink :to="`/products/${product.slug}`" class="font-display text-base font-extrabold tracking-[-.03em] hover:text-moss">{{ product.name }}</NuxtLink><p class="mt-1 line-clamp-2 text-xs leading-5 text-muted">{{ product.short_description || 'A considered choice for everyday living.' }}</p></div><div class="shrink-0 text-right"><div class="font-display text-sm font-extrabold">{{ money.format(minPrice) }}</div><div class="mt-1 text-[9px] uppercase tracking-wider text-muted">{{ product.variants.length > 1 ? 'From' : 'Price' }}</div></div></div>
  </article>
</template>
<script setup lang="ts">
import type { Product } from '~/types/storefront'
const props = defineProps<{ product: Product }>()
const { format } = useMoney()
const money = { format }
const image = computed(() => props.product.images?.[0]?.url || '')
const minPrice = computed(() => { const prices = props.product.variants.map(v => v.price); return prices.length ? Math.min(...prices) : 0 })
const wishlist = useWishlist()
const wishlisted = computed(() => wishlist.contains(props.product.id))
const toggleWishlist = async () => { try { await wishlist.toggle(props.product.id) } catch (error) { console.error('[Storefront Wishlist] Could not update wishlist:', error) } }
</script>
