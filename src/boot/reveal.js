import { boot } from 'quasar/wrappers'

// v-reveal: fades/slides an element in the first time it scrolls into view.
// Uses one shared IntersectionObserver and only animates opacity/transform, so the
// work stays on the compositor. `v-reveal="index"` staggers siblings slightly.
// Elements are never hidden when the visitor prefers reduced motion or when
// IntersectionObserver is unavailable.

let observer = null

function getObserver () {
  if (observer) return observer
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal--in')
        observer.unobserve(entry.target)
      }
    })
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 })
  return observer
}

const canAnimate = () =>
  typeof window !== 'undefined' &&
  'IntersectionObserver' in window &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

const RevealDirective = {
  mounted (el, binding) {
    if (!canAnimate()) return
    const step = Number(binding.value) || 0
    // cap the stagger so long lists don't make people wait
    el.style.setProperty('--reveal-delay', `${Math.min(step, 8) * 45}ms`)
    el.classList.add('reveal')
    getObserver().observe(el)
  },
  beforeUnmount (el) {
    if (observer) observer.unobserve(el)
  }
}

export default boot(({ app }) => {
  app.directive('reveal', RevealDirective)
})
