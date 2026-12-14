import { boot } from 'quasar/wrappers'

// v-tilt: a subtle 3D tilt that follows the pointer, plus a soft glare.
//  - Desktop only (hover + fine pointer); skipped for "reduce motion".
//  - The card's rect is read once on pointerenter (no layout reads while moving).
//  - At most one style write per frame, and only transform / a transform-driven
//    custom property change, so the work stays on the compositor.
// `v-tilt="8"` sets the maximum tilt in degrees (default 6).

const canTilt = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

const TiltDirective = {
  mounted (el, binding) {
    if (!canTilt()) return
    const max = Number(binding.value) || 6
    let rect = null
    let frame = 0
    let x = 0.5
    let y = 0.5

    const apply = () => {
      frame = 0
      const rx = (0.5 - y) * max
      const ry = (x - 0.5) * max
      el.style.transform =
        `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`
      el.style.setProperty('--tilt-gx', `${((x - 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--tilt-gy', `${((y - 0.5) * 100).toFixed(1)}%`)
    }
    const onEnter = () => {
      rect = el.getBoundingClientRect()
      el.classList.add('tilt--active')
    }
    const onMove = (e) => {
      if (!rect) rect = el.getBoundingClientRect()
      x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      rect = null
      el.classList.remove('tilt--active')
      el.style.transform = ''
    }

    el.classList.add('tilt')
    el.addEventListener('pointerenter', onEnter, { passive: true })
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })
    el._tilt = { onEnter, onMove, onLeave }
  },
  beforeUnmount (el) {
    const t = el._tilt
    if (!t) return
    t.onLeave()
    el.removeEventListener('pointerenter', t.onEnter)
    el.removeEventListener('pointermove', t.onMove)
    el.removeEventListener('pointerleave', t.onLeave)
    delete el._tilt
  }
}

export default boot(({ app }) => {
  app.directive('tilt', TiltDirective)
})
