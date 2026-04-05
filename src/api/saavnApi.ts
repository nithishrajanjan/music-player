const BASE_URL = 'https://saavn.sumit.co/api'

export const searchSongs = async (query: string, page = 1) => {
  try {
    const res = await fetch(
      `${BASE_URL}/search/songs?query=${query}&page=${page}`
    )
    const json = await res.json()
    return json.data.results
  } catch (error) {
    console.error('API Error:', error)
    return []
  }
}