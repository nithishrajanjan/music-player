const BASE = 'https://jiosaavn-api-privatecvc2.vercel.app'

export async function searchSongs(
  query: string,
  page = 1,
  limit = 20
): Promise<any[]> {
  try {
    const res = await fetch(
      `${BASE}/search/songs?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    )
    const json = await res.json()
    return json?.data?.results ?? []
  } catch (e) {
    console.warn('searchSongs error:', e)
    return []
  }
}

export async function getSongDetails(id: string): Promise<any | null> {
  try {
    const res = await fetch(`${BASE}/songs?id=${id}`)
    const json = await res.json()
    return json?.data?.[0] ?? null
  } catch (e) {
    console.warn('getSongDetails error:', e)
    return null
  }
}