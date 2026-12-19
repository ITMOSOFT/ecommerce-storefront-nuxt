interface Customer {
  id: number; first_name: string; last_name: string | null; name: string; email: string; phone: string | null
}

export function useCustomerAuth() {
  const { request, token } = useApi()
  const customer = useState<Customer | null>('storefront-customer', () => null)
  const ready = useState<boolean>('storefront-auth-ready', () => false)

  const restore = async () => {
    if (!import.meta.client || ready.value) return
    token.value = sessionStorage.getItem('storefront-token')
    if (token.value) {
      try {
        const response = await request<{ data: Customer }>('/auth/me')
        customer.value = response.data
      } catch {
        token.value = null
        sessionStorage.removeItem('storefront-token')
      }
    }
    ready.value = true
  }

  const acceptAuth = (response: { token: string; data: Customer }) => {
    token.value = response.token
    customer.value = response.data
    if (import.meta.client) sessionStorage.setItem('storefront-token', response.token)
    ready.value = true
  }

  const login = async (email: string, password: string) => {
    const response = await request<{ token: string; data: Customer }>('/auth/login', { method: 'POST', body: { email, password } })
    acceptAuth(response)
  }

  const register = async (payload: Record<string, string>) => {
    const response = await request<{ token: string; data: Customer }>('/auth/register', { method: 'POST', body: payload })
    acceptAuth(response)
  }

  const logout = async () => {
    try { if (token.value) await request('/auth/logout', { method: 'POST' }) } finally {
      token.value = null
      customer.value = null
      if (import.meta.client) sessionStorage.removeItem('storefront-token')
    }
  }

  return { customer, token, ready, restore, login, register, logout }
}
