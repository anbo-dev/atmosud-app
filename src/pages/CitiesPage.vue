<script setup lang="ts">
import {ref, computed} from 'vue'
import citiesDatas from '@/data/cities.json'
import SearchBar from '@/components/CitiesComponents/SearchBar.vue';
import CitiesList from '@/components/CitiesComponents/CitiesList.vue';
import type { City } from '@/types/city'

const cities = citiesDatas.cities

const filterQuery = ref('')
const ApplyFilterQuery = (value: any) => {
  filterQuery.value = value;
};

const filteredCities = computed(() =>
  cities.filter((city: City) => city.name.toLowerCase().includes(filterQuery.value.toLowerCase()))
)
</script>

<template>
  <div class="min-h-screen bg-slate-50">

    <!-- Header sticky -->
    <header class="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-4">
        <div class="flex items-center gap-3 mb-4">
          <!-- Logo -->
          <div class="w-9 h-9 bg-sky-500 rounded-2xl flex items-center justify-center shadow-sm shadow-sky-200">
            <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
            </svg>
          </div>
          <div>
            <h1 class="text-base font-bold text-gray-900 leading-tight tracking-tight">ATMOSUD AIR</h1>
            <p class="text-xs text-gray-400 leading-none">Qualité de l'air — Région PACA</p>
          </div>
        </div>
        <SearchBar @searchInput="ApplyFilterQuery" />
      </div>
    </header>

    <!-- Content -->
    <main class="max-w-5xl mx-auto px-4 sm:px-6 py-6">

      <!-- Résultat count -->
      <div class="flex items-center gap-2 mb-5">
        <span class="inline-flex items-center justify-center w-6 h-6 bg-sky-100 text-sky-600 text-xs font-bold rounded-full">
          {{ filteredCities.length > 99 ? '99+' : filteredCities.length }}
        </span>
        <p class="text-sm text-gray-500">
          commune{{ filteredCities.length > 1 ? 's' : '' }} trouvée{{ filteredCities.length > 1 ? 's' : '' }}
        </p>
      </div>

      <!-- Empty state -->
      <div v-if="filteredCities.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
        <div class="w-14 h-14 bg-slate-100 rounded-3xl flex items-center justify-center mb-4">
          <svg class="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <p class="text-gray-600 font-medium">Aucune commune trouvée</p>
        <p class="text-sm text-gray-400 mt-1">Essayez un autre nom de ville</p>
      </div>

      <CitiesList v-else :cities="filteredCities" />
    </main>

  </div>
</template>
