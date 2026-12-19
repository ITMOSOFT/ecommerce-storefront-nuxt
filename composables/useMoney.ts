export function useMoney() {
  const { data: config } = useNuxtData<{ data: { store: { currency: string } } }>('storefront-config')
  const currency = computed(() => config.value?.data?.store?.currency || 'PKR')
  const format = (amount: number, code = currency.value) => new Intl.NumberFormat('en-PK', {
    style: 'currency', currency: code, maximumFractionDigits: 0,
  }).format(amount || 0)
  return { currency, format }
}
