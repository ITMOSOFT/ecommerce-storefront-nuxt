<template>
  <section class="site-shell page-enter py-16 sm:py-24">
    <div class="max-w-2xl"><div class="eyebrow text-moss">Saved for later</div><h1 class="mt-3 font-display text-5xl font-extrabold tracking-[-.08em] sm:text-7xl">Your wishlist.</h1><p class="mt-5 text-sm leading-7 text-muted">Keep the products you love in one place.</p></div>
    <div v-if="!auth.customer.value" class="soft-card mt-10 p-8 text-center"><p class="text-sm text-muted">Sign in to view and manage your saved products.</p><NuxtLink to="/account?next=wishlist" class="btn-primary mt-5">Sign in</NuxtLink></div>
    <div v-else-if="wishlist.loading.value" class="mt-10 text-sm text-muted">Loading your wishlist…</div>
    <div v-else-if="wishlist.items.value.length" class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <article v-for="item in wishlist.items.value" :key="item.id" class="soft-card overflow-hidden">
        <NuxtLink v-if="item.slug" :to="`/products/${item.slug}`" class="block aspect-[4/3] bg-[#e8e7df]"><img v-if="item.image_url" :src="item.image_url" :alt="item.name" class="h-full w-full object-cover" /><div v-else class="flex h-full items-center justify-center text-4xl text-moss">✳</div></NuxtLink>
        <div class="p-5"><h2 class="font-display text-lg font-extrabold">{{ item.name }}</h2><div class="mt-4 flex items-center justify-between gap-3"><NuxtLink v-if="item.slug" :to="`/products/${item.slug}`" class="text-xs font-bold text-moss">View product ↗</NuxtLink><button class="text-xs font-bold text-red-700" @click="remove(item.id)">Remove</button></div></div>
      </article>
    </div>
    <div v-else class="soft-card mt-10 p-10 text-center"><p class="text-sm text-muted">Your wishlist is empty. Save products using the heart button while browsing.</p><NuxtLink to="/products" class="btn-primary mt-5">Explore products</NuxtLink></div>
  </section>
</template>
<script setup lang="ts">
useHead({ title: 'My wishlist' })
const auth = useCustomerAuth()
const wishlist = useWishlist()
onMounted(async () => { await auth.restore(); if (auth.customer.value) await wishlist.load(true) })
const remove = async (id: number) => { try { await wishlist.remove(id) } catch (error) { console.error('[Storefront Wishlist] Remove failed:', error) } }
</script>
