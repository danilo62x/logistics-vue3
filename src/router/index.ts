import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/rastrear',
      name: 'track',
      component: () => import('@/views/public/TrackView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/servicos',
      name: 'services',
      component: () => import('@/views/public/ServicesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/cotacao',
      name: 'quote',
      component: () => import('@/views/public/QuoteView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/pedidos',
      name: 'shipments',
      component: () => import('@/views/app/ShipmentsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/rotas',
      name: 'routes',
      component: () => import('@/views/app/RoutesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/mapa',
      name: 'live-map',
      component: () => import('@/views/app/LiveMapView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/motoristas',
      name: 'drivers',
      component: () => import('@/views/app/DriversView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
