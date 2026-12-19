<template>
  <Transition name="consent">
    <section v-if="visible" class="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-3xl rounded-2xl border border-white/10 bg-ink p-5 text-white shadow-2xl sm:bottom-6 sm:left-6 sm:right-6 sm:p-6" aria-label="Analytics preferences">
      <div class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="max-w-xl"><div class="eyebrow text-lime">Your privacy matters</div><p class="mt-2 text-sm leading-6 text-white/70">We use privacy-conscious analytics to understand store visits and improve the shopping experience. You can accept or decline optional analytics.</p></div>
        <div class="flex shrink-0 gap-2"><button class="rounded-full border border-white/20 px-4 py-2.5 text-xs font-bold text-white/80 transition hover:bg-white/10" @click="choose('denied')">Decline</button><button class="rounded-full bg-lime px-5 py-2.5 text-xs font-bold text-ink transition hover:bg-white" @click="choose('granted')">Accept analytics</button></div>
      </div>
    </section>
  </Transition>
</template>
<script setup lang="ts">
const visible = ref(false)
onMounted(() => { visible.value = localStorage.getItem('store-analytics-consent') === null })
const choose = (value: 'granted' | 'denied') => {
  localStorage.setItem('store-analytics-consent', value)
  visible.value = false
  window.dispatchEvent(new CustomEvent('storefront:analytics-consent', { detail: value }))
}
</script>
<style scoped>
.consent-enter-active,.consent-leave-active{transition:opacity .3s,transform .3s}.consent-enter-from,.consent-leave-to{opacity:0;transform:translateY(18px)}
</style>
