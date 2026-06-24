<template>
  <div class="relative">
    <div class="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
      <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <input
      class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all duration-200"
      type="search"
      placeholder="Rechercher une commune..."
      @input="setFilter"
    />
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  searchInput: [query: string]
}>()

const setFilter = (event: any) => {
  emit('searchInput', event.target.value);
};
</script>
