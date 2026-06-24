import api from '@/api/api'
import { ref } from 'vue'
import type { IQAResponse } from '@/types/iqa'

// ── Utilitaires date (exportés pour la page) ──────────────────────────────
export const getDateNow = (): string => dateToISO(new Date())

export const dateToISO = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// ── Cache module-level (persiste toute la session) ────────────────────────
const cache = new Map<string, { data: IQAResponse; at: number }>()
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 min

// ── Composable ────────────────────────────────────────────────────────────
export function useIQA() {
  const data     = ref<IQAResponse | null>(null)
  const error    = ref<string | null>(null)
  const loading  = ref(false)

  const getDatas = async (insee: string, date: string): Promise<void> => {
    const key = `${insee}_${date}`
    const hit = cache.get(key)

    // Retour immédiat depuis le cache
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      data.value  = hit.data
      error.value = null
      return
    }

    // Effacement de l'ancien résultat + spinner
    data.value  = null
    error.value = null
    loading.value = true

    const result = await api<IQAResponse>(insee, date)

    if (result.data) cache.set(key, { data: result.data, at: Date.now() })

    data.value    = result.data
    error.value   = result.error
    loading.value = false
  }

  return { getDatas, data, error, loading }
}
