<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
    <router-link
      v-for="city in cities"
      :key="city.id"
      :to="{ path: '/iqa', query: { insee: city.insee } }"
      class="group flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 border border-slate-100 shadow-sm hover:shadow-md hover:border-sky-200 hover:-translate-y-0.5 transition-all duration-200"
    >
      <!-- Icône localisation -->
      <div class="w-9 h-9 bg-sky-50 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-sky-100 transition-colors duration-200">
        <svg class="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>

      <!-- Texte -->
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-gray-800 truncate group-hover:text-sky-600 transition-colors duration-200">
          {{ city.name }}
        </p>
        <p class="text-xs text-gray-400 mt-0.5">{{ city.insee }}</p>
      </div>

      <!-- Chevron -->
      <svg class="w-4 h-4 text-gray-300 shrink-0 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </router-link>
  </div>
</template>

<script setup lang="ts">
import type { City } from '@/types/city'
import { RouterLink } from 'vue-router'

const props = defineProps<{
  cities: City[]
}>()
</script>
