import type { PassProduct } from '@/lib/pricing'

export function selarCheckoutUrl(product: PassProduct): URL | null {
  if (product !== 'pass_1m' || process.env.SELAR_ENABLED !== 'true') return null

  try {
    const url = new URL(process.env.SELAR_PASS_1M_URL?.trim() ?? '')
    if (
      url.protocol !== 'https:' || url.username || url.password || url.port ||
      !(url.hostname === 'selar.com' || url.hostname.endsWith('.selar.com')) ||
      !/^\/[a-z0-9_-]+\/?$/i.test(url.pathname)
    ) return null

    // Product URLs are public. Avoid forwarding configuration query parameters.
    url.search = ''
    url.hash = ''
    url.searchParams.set('currency', 'USD')
    url.searchParams.set('quickcheckout', '1')
    return url
  } catch {
    return null
  }
}
