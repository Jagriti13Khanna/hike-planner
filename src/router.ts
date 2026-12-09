import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Hikes' } },
    {
      path: '/hike/:id',
      name: 'hike',
      component: () => import('./views/HikeView.vue'),
      props: true,
    },
    { path: '/saved', name: 'saved', component: () => import('./views/SavedView.vue'), meta: { title: 'My list' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('./views/NotFoundView.vue'), meta: { title: 'Not found' } },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash) return { el: to.hash, top: 128 } // e.g. /hike/ha-ling-peak#week-title
    // Filter changes on the home page only touch the query; keep the scroll position.
    if (to.path === from.path) return false
    return { top: 0 }
  },
})

// Move focus to the new page's heading so screen reader and keyboard users
// land at the top of the new content, like a full page load.
router.afterEach((to, from) => {
  if (to.path === from.path) return
  const title = to.meta.title as string | undefined
  if (title) document.title = `${title} · Rockies Hike Planner`
  if (!from.matched.length) return // first load: leave focus alone
  requestAnimationFrame(() => {
    setTimeout(() => document.querySelector<HTMLElement>('main h1')?.focus(), 0)
  })
})
