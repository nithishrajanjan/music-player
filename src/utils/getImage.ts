export function getImage(images: any[]): string {
  if (!images || images.length === 0) return ''
  const img =
    images[2] || images[1] || images[0]
  return img?.link || img?.url || ''
}