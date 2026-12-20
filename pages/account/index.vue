<template>
  <section class="site-shell page-enter py-16 sm:py-24"><div class="mx-auto max-w-xl"><div class="eyebrow text-moss">Your space</div><h1 class="mt-3 font-display text-5xl font-extrabold tracking-[-.08em]">{{ auth.customer.value ? `Hello, ${auth.customer.value.first_name}.` : 'Welcome back.' }}</h1>
    <div v-if="auth.customer.value" class="soft-card mt-9 p-6 sm:p-8"><div class="flex items-center gap-4"><div class="flex h-14 w-14 items-center justify-center rounded-full bg-lime font-display text-xl font-extrabold">{{ auth.customer.value.first_name.slice(0,1) }}</div><div><div class="font-display text-lg font-extrabold">{{ auth.customer.value.name }}</div><div class="mt-1 text-xs text-muted">{{ auth.customer.value.email }}</div></div></div><div class="mt-8 grid gap-3"><NuxtLink to="/account/orders" class="btn-primary w-full">View order history ↗</NuxtLink><NuxtLink to="/account/wishlist" class="btn-secondary w-full">My wishlist ♡</NuxtLink><button class="btn-secondary w-full" @click="signOut">Sign out</button></div></div>
    <div v-else class="soft-card mt-9 p-6 sm:p-8"><div class="flex rounded-full bg-[#eeeee8] p-1"><button class="flex-1 rounded-full py-3 text-xs font-bold transition" :class="mode === 'login' ? 'bg-white shadow-sm' : 'text-muted'" @click="mode = 'login'">Sign in</button><button class="flex-1 rounded-full py-3 text-xs font-bold transition" :class="mode === 'register' ? 'bg-white shadow-sm' : 'text-muted'" @click="mode = 'register'">Create account</button></div>
      <form class="mt-7 grid gap-4" @submit.prevent="submit"><template v-if="mode === 'register'"><div><label class="field-label">First name *</label><input v-model="form.first_name" class="field" required /></div><div><label class="field-label">Last name</label><input v-model="form.last_name" class="field" /></div><div><label class="field-label">Phone</label><input v-model="form.phone" class="field" /></div></template><div><label class="field-label">Email address *</label><input v-model="form.email" type="email" class="field" autocomplete="email" required /></div><div><label class="field-label">Password *</label><input v-model="form.password" type="password" class="field" autocomplete="current-password" required minlength="8" /></div><div v-if="mode === 'register'"><label class="field-label">Confirm password *</label><input v-model="form.password_confirmation" type="password" class="field" required minlength="8" /></div><p v-if="errorMessage" class="rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-700">{{ errorMessage }}</p><button class="btn-primary w-full" :disabled="busy">{{ busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create your account' }}</button></form>
      <p class="mt-5 text-center text-[10px] leading-5 text-muted">By continuing, you agree to the store's applicable terms and privacy policy.</p></div>
  </div></section>
</template>
<script setup lang="ts">
useHead({ title: 'Your account' })
const route = useRoute(); const auth = useCustomerAuth(); const mode = ref<'login' | 'register'>('login'); const busy = ref(false); const errorMessage = ref('')
const form = reactive({ first_name: '', last_name: '', phone: '', email: '', password: '', password_confirmation: '' })
onMounted(() => { void auth.restore() })
const submit = async () => {
  busy.value = true; errorMessage.value = ''
  try {
    if (mode.value === 'login') await auth.login(form.email, form.password)
    else await auth.register({ ...form })
    await navigateTo(route.query.next === 'wishlist' ? '/account/wishlist' : '/account/orders')
  } catch (error: any) {
    const errors = error?.data?.errors
    errorMessage.value = errors ? Object.values(errors).flat().join(' ') : (error?.data?.message || 'We could not complete your request.')
  } finally { busy.value = false }
}
const signOut = async () => { await auth.logout(); mode.value = 'login' }
</script>
