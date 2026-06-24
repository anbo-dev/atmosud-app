async function api<T>(insee: string, date: string): Promise<{ data: T | null; error: string | null }> {
  try {
    const response = await fetch(`https://api.atmosud.org/iqa2021/commune/indices/journalier?dates_echeances=${date}&insee=${insee}`)

    if (!response.ok) {
      return { data: null, error: `HTTP ${response.status}: ${response.statusText}` }
    }

    const data: T = await response.json()
    return { data, error: null }
  } catch (e) {
    return { data: null, error: e instanceof Error ? e.message : 'Unknown error' }
  }
}

export default api