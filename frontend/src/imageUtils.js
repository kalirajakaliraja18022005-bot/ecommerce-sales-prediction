export function optimizeImage(url, width = 500) {
  if (!url || !url.includes('images.unsplash.com')) return url
  try {
    const u = new URL(url)
    u.searchParams.set('w', String(width))
    u.searchParams.set('q', '70')
    u.searchParams.set('auto', 'format')
    return u.toString()
  } catch {
    return url
  }
}