<template>
  <span ref="el" class="count-up">
    <span aria-hidden="true">{{ prefix }}{{ display }}{{ suffix }}</span>
    <span class="visually-hidden">{{ prefix }}{{ formatted(value) }}{{ suffix }}</span>
  </span>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'

// Counts up to `value` the first time it scrolls into view (ease-out over
// ~1.4s, one text update per frame). Screen readers get the final value.
export default defineComponent({
  name: 'CountUp',
  props: {
    value: { type: Number, required: true },
    decimals: { type: Number, default: 0 },
    prefix: { type: String, default: '' },
    suffix: { type: String, default: '' },
    duration: { type: Number, default: 1400 }
  },
  setup (props) {
    const el = ref(null)
    let frame = 0
    let observer = null

    const formatted = (n) => n.toLocaleString('en-US', {
      minimumFractionDigits: props.decimals,
      maximumFractionDigits: props.decimals
    })
    const display = ref(formatted(props.value))

    function run () {
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min(1, (now - start) / props.duration)
        const eased = 1 - Math.pow(1 - p, 3)
        display.value = formatted(props.value * eased)
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    onMounted(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced || !('IntersectionObserver' in window)) return
      display.value = formatted(0)
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          run()
        }
      }, { threshold: 0.4 })
      observer.observe(el.value)
    })

    onBeforeUnmount(() => {
      cancelAnimationFrame(frame)
      if (observer) observer.disconnect()
    })

    return { el, display, formatted }
  }
})
</script>

<style lang="scss" scoped>
.count-up {
  font-variant-numeric: tabular-nums;
}
</style>
