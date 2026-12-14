// The layout wraps every page, so it ships with the main bundle instead of
// costing an extra round trip before anything can render.
import MainLayout from 'layouts/MainLayout.vue'

// Pages are split per route. The light pages are prefetched while the browser is
// idle, so navigating to them is instant; the heavier "About You" page
// (device detection, many probes) only loads when it is visited.
const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      { path: '', component: () => import(/* webpackChunkName: "home" */ 'pages/Index.vue'), meta: { title: 'Home' } },
      { path: '/about', component: () => import(/* webpackChunkName: "about", webpackPrefetch: true */ 'pages/About.vue'), meta: { title: 'About' } },
      { path: '/skills', component: () => import(/* webpackChunkName: "skills", webpackPrefetch: true */ 'pages/Skills.vue'), meta: { title: 'Skills' } },
      { path: '/experience', component: () => import(/* webpackChunkName: "experience", webpackPrefetch: true */ 'pages/Experience.vue'), meta: { title: 'Experience' } },
      { path: '/projects', component: () => import(/* webpackChunkName: "projects", webpackPrefetch: true */ 'pages/Projects.vue'), meta: { title: 'Projects' } },
      { path: '/education', component: () => import(/* webpackChunkName: "education", webpackPrefetch: true */ 'pages/Education.vue'), meta: { title: 'Education' } },
      { path: '/you', component: () => import(/* webpackChunkName: "you" */ 'pages/You.vue'), meta: { title: 'About You' } },
      { path: '/contact', component: () => import(/* webpackChunkName: "contact", webpackPrefetch: true */ 'pages/Contact.vue'), meta: { title: 'Contact' } }
    ]
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import(/* webpackChunkName: "not-found" */ 'pages/Error404.vue'),
    meta: { title: 'Page not found' }
  }
]

export default routes
