// frontend/src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

const EquipmentList = () => import('../pages/EquipmentList.vue')
const EquipmentCrud = () => import('../pages/EquipmentCrud.vue')
const Sobre         = () => import('../pages/Sobre.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'listagem' } },
    { path: '/listagem', name: 'listagem', component: EquipmentList },
    { path: '/crud',     name: 'crud',     component: EquipmentCrud },
    { path: '/sobre',    name: 'sobre',    component: Sobre },
    // 404 opcional:
    { path: '/:pathMatch(.*)*', redirect: { name: 'listagem' } },
  ],
})

export default router
