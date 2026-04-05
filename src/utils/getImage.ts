export const getImage = (images: any[]) => {
  return (
    images?.[2]?.link ||
    images?.[2]?.url ||
    images?.[1]?.link ||
    images?.[1]?.url ||
    images?.[0]?.link ||
    images?.[0]?.url ||
    ''
  )
}