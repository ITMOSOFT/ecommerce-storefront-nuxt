export default defineNuxtPlugin(() => {
  const router = useRouter()
  const config = useRuntimeConfig()
  const base = String(config.public.analyticsBase).replace(/\/$/, '')
  const visitorKey = 'store-analytics-visitor'
  const sessionKey = 'store-analytics-session'
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null

  const post = async (path: string, payload: Record<string, unknown>) => {
    try {
      return await $fetch(`${base}${path}`, {
        method: 'POST', headers: { Accept: 'application/json' }, body: payload,
      }) as Record<string, any>
    } catch { return null }
  }

  const heartbeat = async () => {
    if (localStorage.getItem('store-analytics-consent') !== 'granted' || document.visibilityState !== 'visible') return
    const visitor = localStorage.getItem(visitorKey)
    const session = sessionStorage.getItem(sessionKey)
    if (!visitor || !session) return
    await post('/analytics/presence/heartbeat', { visitor_key: visitor, session_key: session, path: location.pathname })
  }

  const trackPage = async () => {
    if (localStorage.getItem('store-analytics-consent') !== 'granted') return
    const visitor = localStorage.getItem(visitorKey)
    const session = sessionStorage.getItem(sessionKey)
    const params = new URLSearchParams(location.search)
    const result = await post('/analytics/page-view', {
      path: location.pathname,
      title: document.title,
      visitor_key: visitor,
      session_key: session,
      referrer: document.referrer || null,
      campaign: { source: params.get('utm_source'), medium: params.get('utm_medium'), campaign: params.get('utm_campaign') },
    })
    if (result?.tracked) {
      if (result.visitor_key) localStorage.setItem(visitorKey, String(result.visitor_key))
      if (result.session_key) sessionStorage.setItem(sessionKey, String(result.session_key))
      window.setTimeout(() => post('/analytics/engagement', { session_key: result.session_key }), 10000)
      if (heartbeatTimer === null) heartbeatTimer = setInterval(heartbeat, 30000)
      await heartbeat()
    }
  }

  const start = () => { void trackPage() }
  if (localStorage.getItem('store-analytics-consent') === 'granted') start()
  router.afterEach(() => { if (localStorage.getItem('store-analytics-consent') === 'granted') start() })
  window.addEventListener('storefront:analytics-consent', (event: Event) => {
    if ((event as CustomEvent).detail === 'granted') start()
    else if (heartbeatTimer !== null) { clearInterval(heartbeatTimer); heartbeatTimer = null }
  })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void heartbeat() })
})
