import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '../stores/authStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutView.vue'),
    },

    // Auth pages: guestOnly means logged-in users get sent to their playlists instead
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue'),
      meta: { guestOnly: true },
    },

    // Playlist pages: requiresAuth means you must be logged in to open them
    {
      path: '/playlists',
      name: 'playlists',
      component: () => import('../views/PlaylistView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/playlists/:id',
      name: 'playlist-detail',
      component: () => import('../views/PlaylistDetailView.vue'),
      meta: { requiresAuth: true },
    },

    // Music search (Adam): open to everyone so visitors can browse and preview
    {
      path: '/search',
      name: 'search',
      component: () => import('../views/SearchView.vue'),
    },
  ],
})

// Runs before every page change.
// Waits for Firebase to finish checking for a saved login (so a page refresh
// doesn't wrongly bounce a logged-in user), then:
//  - not logged in + protected page -> go to login, remembering where they were headed
//  - logged in + login/register page -> go to My Playlists
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.ready

  if (to.meta.requiresAuth && !auth.user) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && auth.user) {
    return { name: 'playlists' }
  }
})

export default router