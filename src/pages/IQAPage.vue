<script setup lang="ts">
import { onMounted, computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useIQA, getDateNow, dateToISO } from '@/composables/useIQA'
import type { IQAValeur } from '@/types/iqa'

const { getDatas, data, error, loading } = useIQA()
const route  = useRoute()
const router = useRouter()
const insee  = route.query.insee as string

// ── Gestion de la date ────────────────────────────────────────────────────
const selectedDate = ref(getDateNow())

// Limite max : aujourd'hui + 2 jours (horizon prévision)
const maxDateStr = computed(() => {
  const d = new Date()
  d.setDate(d.getDate() + 2)
  return dateToISO(d)
})
const isMaxDate = computed(() => selectedDate.value >= maxDateStr.value)
const isToday   = computed(() => selectedDate.value === getDateNow())

const shiftDate = (days: number) => {
  const d = new Date(selectedDate.value + 'T00:00:00')
  d.setDate(d.getDate() + days)
  const next = dateToISO(d)
  if (days > 0 && next > maxDateStr.value) return
  selectedDate.value = next
}

// Re-fetch à chaque changement de date
onMounted(() => getDatas(insee, selectedDate.value))
watch(selectedDate, date => getDatas(insee, date))

// ── Données dérivées ──────────────────────────────────────────────────────
const cityData = computed(() => data.value?.[insee] ?? null)

const todayIQA = computed<IQAValeur | null>(() =>
  cityData.value?.valeurs[selectedDate.value] ?? null
)

const noData = computed(
  () => !loading.value && !error.value && data.value !== null && todayIQA.value === null
)

// ── Labels ────────────────────────────────────────────────────────────────
const POLLUTANT_LABELS: Record<string, string> = {
  o3:   'Ozone (O₃)',
  no2:  'NO₂',
  pm10: 'PM10',
  pm25: 'PM2.5',
  so2:  'SO₂',
  co:   'CO',
}
const pollutantLabel = (code: string) => POLLUTANT_LABELS[code] ?? code.toUpperCase()

const formatDate = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

const echeanceLabel = (n: number) =>
  n === 1 ? "Aujourd'hui" : n === 2 ? 'Demain' : `J+${n - 1}`

// ── Styles dynamiques (couleur API) ──────────────────────────────────────
const iqaColor = computed(() => todayIQA.value?.indice.couleur ?? '#94a3b8')

const heroStyle   = computed(() => ({
  background: `linear-gradient(145deg, ${iqaColor.value}dd 0%, ${iqaColor.value}88 45%, ${iqaColor.value}22 100%)`,
}))
const badgeStyle  = computed(() => ({ backgroundColor: iqaColor.value }))
const dotStyle    = computed(() => ({ backgroundColor: iqaColor.value }))
const accentStyle = computed(() => ({ color: iqaColor.value }))
const borderStyle = computed(() => ({ borderColor: iqaColor.value + '40' }))
</script>

<template>
  <div class="min-h-screen bg-slate-50">

    <!-- ══════ LOADING initial ══════ -->
    <div v-if="loading" class="flex flex-col items-center justify-center min-h-screen gap-4">
      <div class="w-10 h-10 rounded-full border-2 border-sky-400 border-t-transparent animate-spin"></div>
      <p class="text-sm text-gray-400">Chargement des données…</p>
    </div>

    <!-- ══════ ERREUR ══════ -->
    <div v-else-if="error" class="flex items-center justify-center min-h-screen px-6">
      <div class="text-center">
        <div class="w-14 h-14 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <svg class="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p class="font-semibold text-gray-700">Données indisponibles</p>
        <p class="text-sm text-gray-400 mt-1">{{ error }}</p>
        <button @click="router.push('/')"
          class="mt-6 text-sm text-sky-500 font-semibold hover:text-sky-600 transition-colors">
          ← Retour aux communes
        </button>
      </div>
    </div>

    <!-- ══════ CONTENU PRINCIPAL ══════ -->
    <div v-else class="flex flex-col min-h-screen">

      <!-- ── Header sticky ── -->
      <header class="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-20">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">

          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 bg-sky-500 rounded-2xl flex items-center justify-center shadow-sm shadow-sky-200">
              <svg class="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <span class="text-sm font-bold text-gray-900 hidden sm:block">ATMOSUD AIR</span>
          </div>

          <div class="flex items-center gap-1.5">
            <div v-if="cityData" class="w-1.5 h-1.5 rounded-full transition-colors duration-500" :style="dotStyle"></div>
            <span class="text-sm font-semibold text-gray-700">
              {{ cityData ? cityData.commune : insee }}
            </span>
          </div>

          <button @click="router.push('/')"
            class="flex items-center gap-1.5 text-sm text-gray-500 hover:text-sky-500 transition-colors font-medium">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span class="hidden sm:block">Communes</span>
          </button>
        </div>
      </header>

      <!-- ── Sélecteur de date ── -->
      <div class="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-5 pb-2">
        <div class="flex items-center bg-white rounded-2xl border border-slate-100 shadow-sm px-2 py-1.5 gap-2">

          <!-- Bouton jour précédent -->
          <button
            @click="shiftDate(-1)"
            class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-slate-50 hover:text-sky-500 transition-all"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <!-- Date affichée + input caché -->
          <label for="date-picker" class="flex-1 flex items-center justify-center gap-2 cursor-pointer group py-1">
            <svg class="w-4 h-4 text-gray-400 group-hover:text-sky-400 transition-colors shrink-0"
              fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span class="text-sm font-semibold text-gray-700 group-hover:text-sky-600 transition-colors capitalize select-none">
              {{ formatDate(selectedDate) }}
            </span>
            <span v-if="isToday"
              class="text-xs font-bold text-sky-500 bg-sky-50 px-2 py-0.5 rounded-lg">
              Auj.
            </span>
          </label>

          <!-- Input date natif invisible, déclenché par le label -->
          <input
            id="date-picker"
            type="date"
            v-model="selectedDate"
            :max="maxDateStr"
            class="sr-only"
          />

          <!-- Bouton jour suivant -->
          <button
            @click="shiftDate(1)"
            :disabled="isMaxDate"
            class="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-slate-50 hover:text-sky-500 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <!-- Raccourci "Aujourd'hui" si on est sur une autre date -->
          <button
            v-if="!isToday"
            @click="selectedDate = getDateNow()"
            class="text-xs font-bold text-sky-500 hover:text-sky-600 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-xl transition-all shrink-0"
          >
            Aujourd'hui
          </button>
        </div>
      </div>

      <!-- ── Aucune donnée pour cette date ── -->
      <div v-if="noData" class="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center">
        <div class="w-14 h-14 bg-slate-100 rounded-3xl flex items-center justify-center mb-4">
          <svg class="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
        </div>
        <p class="font-semibold text-gray-700">Aucune donnée pour cette date</p>
        <p class="text-sm text-gray-400 mt-1 capitalize">{{ formatDate(selectedDate) }}</p>
        <button
          @click="selectedDate = getDateNow()"
          class="mt-5 text-sm text-sky-500 font-semibold hover:text-sky-600 transition-colors"
        >
          Revenir à aujourd'hui →
        </button>
      </div>

      <!-- ── Grille principale ── -->
      <main v-else-if="cityData && todayIQA"
        class="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 lg:py-6">
        <div class="lg:grid lg:grid-cols-5 lg:gap-6 space-y-4 lg:space-y-0">

          <!-- Hero card -->
          <div
            class="lg:col-span-3 relative rounded-3xl overflow-hidden h-64 sm:h-72 lg:h-auto lg:min-h-80 transition-all duration-500"
            :style="heroStyle"
          >
            <div class="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 blur-3xl pointer-events-none"></div>
            <div class="absolute bottom-0 -left-12 w-48 h-48 rounded-full bg-black/10 blur-2xl pointer-events-none"></div>
            <div class="absolute top-1/2 right-8 w-24 h-24 rounded-full bg-white/8 blur-xl pointer-events-none"></div>

            <div class="absolute top-6 left-6 right-6">
              <h1 class="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-sm">
                {{ cityData.commune }}
              </h1>
              <p class="text-xs text-white/70 mt-0.5 capitalize">
                {{ formatDate(todayIQA.date_echeance) }}
              </p>
            </div>

            <div class="absolute bottom-6 left-6 right-6">
              <p class="text-5xl sm:text-6xl lg:text-7xl font-black text-white tracking-tighter leading-none drop-shadow-md">
                {{ todayIQA.indice.qualificatif }}
              </p>
              <div class="flex items-center gap-2 mt-3">
                <span class="inline-flex items-center px-2.5 py-1 rounded-xl bg-white/20 backdrop-blur-sm text-white text-xs font-semibold">
                  {{ echeanceLabel(todayIQA.echeance) }}
                </span>
                <span v-if="todayIQA.indice.valeur" class="text-white/80 text-xs font-medium">
                  Indice {{ todayIQA.indice.valeur }}/10
                </span>
              </div>
            </div>
          </div>

          <!-- Cartes info -->
          <div class="lg:col-span-2 grid grid-cols-2 gap-3 content-start">

            <div
              class="col-span-2 bg-white rounded-2xl px-5 py-4 border shadow-sm transition-shadow hover:shadow-md"
              :style="borderStyle"
            >
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                Polluant{{ todayIQA.majoritaire.length > 1 ? 's' : '' }} responsable{{ todayIQA.majoritaire.length > 1 ? 's' : '' }}
              </p>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="p in todayIQA.majoritaire" :key="p"
                  class="inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-bold text-white"
                  :style="badgeStyle"
                >{{ pollutantLabel(p) }}</span>
              </div>
            </div>

            <div class="bg-white rounded-2xl px-4 py-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div class="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center mb-3">
                <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Prévision</p>
              <p class="text-sm font-bold text-gray-800">{{ echeanceLabel(todayIQA.echeance) }}</p>
            </div>

            <div class="bg-white rounded-2xl px-4 py-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div class="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center mb-3">
                <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Diffusé le</p>
              <p class="text-sm font-bold text-gray-800">
                {{ new Date(todayIQA.date_diffusion + 'T00:00:00').toLocaleDateString('fr-FR') }}
              </p>
            </div>

            <div class="col-span-2 bg-white rounded-2xl px-5 py-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between">
              <div>
                <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Code INSEE</p>
                <p class="text-base font-black text-gray-800 tracking-widest">{{ cityData.code_insee }}</p>
              </div>
              <div class="w-9 h-9 bg-slate-50 rounded-2xl flex items-center justify-center">
                <svg class="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>

            <!-- Échelle ATMO -->
            <div class="col-span-2 bg-white rounded-2xl px-5 py-4 border border-slate-100 shadow-sm">
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Échelle de qualité</p>
              <div class="flex gap-1 items-center">
                <div
                  v-for="step in [
                    { label: 'Bon',       color: '#50F0E6' },
                    { label: 'Moyen',     color: '#50CCAA' },
                    { label: 'Dégradé',   color: '#F0E641' },
                    { label: 'Mauvais',   color: '#FF5050' },
                    { label: 'T.mauvais', color: '#960032' },
                    { label: 'Extrême',   color: '#7D2181' },
                  ]"
                  :key="step.label"
                  class="flex-1 rounded-full transition-all duration-500"
                  :style="{
                    backgroundColor: step.color,
                    height: step.color === iqaColor ? '10px' : '6px',
                    opacity: step.color === iqaColor ? '1' : '0.25',
                  }"
                ></div>
              </div>
              <div class="flex justify-between mt-2">
                <span class="text-xs text-gray-400">Bon</span>
                <span class="text-xs font-semibold" :style="accentStyle">{{ todayIQA.indice.qualificatif }}</span>
                <span class="text-xs text-gray-400">Extrême</span>
              </div>
            </div>

          </div>
        </div>
      </main>

      <footer class="pb-6 pt-4 text-center">
        <p class="text-xs text-gray-400">
          Source : <span class="font-medium text-gray-500">ATMOSUD</span> — Surveillance de la qualité de l'air en PACA
        </p>
      </footer>

    </div>
  </div>
</template>
