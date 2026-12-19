<template>
  <div class="page-enter">
    <section class="site-shell grid min-h-[620px] items-center gap-12 py-14 lg:grid-cols-[.92fr_1.08fr] lg:py-20">
      <div class="relative z-10 max-w-xl" v-motion="{ initial: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 650 } } }">
        <div class="mb-7 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/60 px-4 py-2"><span class="h-2 w-2 rounded-full bg-moss"></span><span class="eyebrow text-moss">A more considered everyday</span></div>
        <h1 class="font-display text-[clamp(3.4rem,7vw,6.8rem)] font-extrabold leading-[.94] tracking-[-.085em]">Good things.<br><span class="text-moss">Chosen well.</span></h1>
        <p class="mt-8 max-w-md text-base leading-8 text-muted">Discover a thoughtful collection of everyday essentials, selected for the way you live and made to feel right at home.</p>
        <div class="mt-9 flex flex-wrap items-center gap-3"><NuxtLink to="#collection" class="btn-primary">Explore the collection <span aria-hidden="true">↗</span></NuxtLink><NuxtLink to="/account" class="btn-secondary">Your account</NuxtLink></div>
        <div class="mt-14 flex items-center gap-7 border-t border-ink/10 pt-6"><div><div class="font-display text-xl font-extrabold tracking-tight">Thoughtful</div><div class="mt-1 text-[10px] uppercase tracking-[.16em] text-muted">Selection</div></div><div class="h-9 w-px bg-ink/10"></div><div><div class="font-display text-xl font-extrabold tracking-tight">Simple</div><div class="mt-1 text-[10px] uppercase tracking-[.16em] text-muted">Checkout</div></div><div class="h-9 w-px bg-ink/10"></div><div><div class="font-display text-xl font-extrabold tracking-tight">Direct</div><div class="mt-1 text-[10px] uppercase tracking-[.16em] text-muted">Delivery</div></div></div>
      </div>
      <div class="relative min-h-[440px]" v-motion="{ initial: { opacity: 0, scale: .96 }, visible: { opacity: 1, scale: 1, transition: { duration: 800, delay: 100 } } }">
        <div class="absolute inset-5 rotate-[-4deg] rounded-[38px] bg-[#dfe4d8]"></div>
        <div class="absolute inset-0 overflow-hidden rounded-[34px] bg-[#e7e5dc] shadow-soft">
          <img v-if="heroImage" :src="heroImage" :alt="heroProduct?.name || 'Featured product'" class="h-full min-h-[440px] w-full object-cover" />
          <div v-else class="hero-art h-full min-h-[440px] w-full"><div class="hero-orb"></div><div class="hero-sculpture"><span></span><i></i></div><div class="absolute bottom-8 left-8 text-[10px] font-bold uppercase tracking-[.24em] text-ink/45">Objects for everyday living</div></div>
        </div>
        <div class="absolute -bottom-5 -left-4 max-w-[210px] rounded-2xl bg-white p-4 shadow-soft sm:-left-8"><div class="eyebrow text-moss">The edit</div><div class="mt-2 font-display text-lg font-extrabold leading-tight tracking-[-.04em]">{{ heroProduct?.name || 'Find your everyday favourite.' }}</div><NuxtLink v-if="heroProduct" :to="`/products/${heroProduct.slug}`" class="mt-3 inline-flex text-xs font-bold underline underline-offset-4">Discover it ↗</NuxtLink><span v-else class="mt-3 block text-xs text-muted">A collection made to be lived in.</span></div>
        <div class="absolute right-5 top-5 flex h-20 w-20 animate-float items-center justify-center rounded-full bg-lime text-center font-display text-[10px] font-extrabold uppercase leading-tight tracking-[.1em] text-ink">Made for<br>every day</div>
      </div>
    </section>

    <section class="overflow-hidden border-y border-ink/10 bg-white/45 py-5"><div class="marquee-track flex w-max animate-marquee items-center gap-10 whitespace-nowrap text-[10px] font-bold uppercase tracking-[.22em] text-ink/45"><template v-for="i in 8" :key="i"><span>Considered essentials</span><span class="text-clay">✳</span><span>Simple by design</span><span class="text-moss">✳</span><span>Made for living</span><span class="text-clay">✳</span></template></div></section>

    <section id="collection" class="site-shell py-24">
      <div class="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><div class="eyebrow text-moss">The collection</div><h2 class="mt-3 font-display text-4xl font-extrabold tracking-[-.07em] sm:text-5xl">A few good things.</h2><p class="mt-3 max-w-md text-sm leading-7 text-muted">Explore the pieces currently available in our store.</p></div><NuxtLink to="/products" class="text-xs font-bold underline underline-offset-4">View all products ↗</NuxtLink></div>
      <div v-if="pending" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><div v-for="i in 3" :key="i" class="aspect-[4/5] animate-pulse rounded-3xl bg-ink/5"></div></div>
      <div v-else-if="products.length" class="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        <ProductCard v-for="product in products.slice(0, 6)" :key="product.id" :product="product" />
      </div>
      <div v-else class="soft-card p-10 text-center"><div class="eyebrow text-moss">Almost ready</div><h3 class="mt-3 font-display text-2xl font-extrabold">Our collection is being prepared.</h3><p class="mt-2 text-sm text-muted">Published products will appear here as soon as they are available.</p></div>
    </section>

    <section id="story" class="site-shell pb-24"><div class="relative overflow-hidden rounded-[32px] bg-ink px-7 py-14 text-white sm:px-14 sm:py-20"><div class="absolute -right-20 -top-36 h-96 w-96 rounded-full border border-white/10"></div><div class="absolute -right-2 -top-16 h-64 w-64 rounded-full border border-white/10"></div><div class="relative max-w-2xl"><div class="eyebrow text-lime">Less, but better</div><h2 class="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-[-.07em] sm:text-6xl">A little more intention in the things you choose.</h2><p class="mt-6 max-w-lg text-sm leading-7 text-white/55">We believe the best things earn their place. Explore a focused collection, shop with confidence and enjoy a straightforward experience from first look to delivery.</p><NuxtLink to="#collection" class="mt-8 inline-flex rounded-full bg-lime px-6 py-3.5 text-xs font-bold text-ink transition hover:bg-white">Find your next favourite ↗</NuxtLink></div></div></section>
  </div>
</template>
<script setup lang="ts">
import type { Product } from '~/types/storefront'
useHead({ title: 'Thoughtful finds for everyday living' })
const { request } = useApi()
const { data: productResponse, pending } = await useAsyncData('featured-products', () => request<{ data: Product[] }>('/products?per_page=6').catch(() => ({ data: [] as Product[] })))
const products = computed(() => productResponse.value?.data || [])
const heroProduct = computed(() => products.value[0])
const heroImage = computed(() => heroProduct.value?.images?.[0]?.url || '')
</script>
