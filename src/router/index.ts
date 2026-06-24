import { createWebHistory, createRouter } from 'vue-router'

import CitiesPage from '@/pages/CitiesPage.vue'
import IQAPage from '@/pages/IQAPage.vue'

const routes = [
  { path: '/', component: CitiesPage },
  { path: '/iqa', component: IQAPage },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})