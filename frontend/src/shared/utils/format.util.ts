const ASSET_BASE_URL =
  import.meta.env.VITE_ASSET_BASE_URL ?? 'http://localhost:4000'

export function resolveAssetUrl(pathOrUrl: string | undefined): string {
  if (!pathOrUrl) {
    return ''
  }
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl
  }
  return `${ASSET_BASE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

export function formatCurrency(amount: number, symbol = 'Rs'): string {
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  const unit = !symbol || symbol === '₹' || symbol.toLowerCase() === 'rs' ? 'Rs' : symbol
  return `${formatted} ${unit}`
}

export function buildWhatsAppShareUrl(options: {
  phone: string
  message: string
}): string {
  const rawDigits = options.phone.replace(/\D/g, '')
  const digits = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits
  const encoded = encodeURIComponent(options.message)
  return `https://wa.me/${digits}?text=${encoded}`
}
