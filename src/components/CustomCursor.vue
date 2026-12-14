<template>
  <div class="custom-cursor" aria-hidden="true">
    <div class="custom-cursor__circle" ref="circleEl"></div>
    <div class="custom-cursor__dot" ref="dotEl"></div>
  </div>
</template>

<script>
/**
 * Due credit to https://github.com/hermanwikner/vue-custom-cursor
 * @hermanwikner
 * original author : Herman Wikner
 * modified by : Jona Frank
 *
 * Performance notes: positions are written straight to the elements once per
 * animation frame (no Vue re-render per mousemove, no layout reads), and the
 * hover state is only recomputed when the element under the pointer changes.
 */
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'

const CIRCLE_SIZE = 34
const DOT_SIZE = 5

export default defineComponent({
  name: 'CustomCursor',

  props: {
    targets: Array,
    circleColor: String,
    circleColorHover: String,
    dotColor: String,
    dotColorHover: String,
    hoverSize: Number
  },

  setup (props) {
    const circleEl = ref(null)
    const dotEl = ref(null)
    let x = -100
    let y = -100
    let scale = 1
    let frame = 0
    let hovering = null

    const selector = [
      ...(props.targets || []),
      '.q-btn', '.q-item--clickable', '[role="button"]', '.q-toggle', 'label', 'summary'
    ].join(',')

    function render () {
      frame = 0
      const circle = circleEl.value
      const dot = dotEl.value
      if (circle) {
        circle.style.transform = `translate3d(${x - CIRCLE_SIZE / 2}px, ${y - CIRCLE_SIZE / 2}px, 0) scale(${scale})`
      }
      if (dot) {
        dot.style.transform = `translate3d(${x - DOT_SIZE / 2}px, ${y - DOT_SIZE / 2}px, 0)`
      }
    }

    function setHover (isHover) {
      if (isHover === hovering) return
      hovering = isHover
      scale = isHover ? props.hoverSize : 1
      if (circleEl.value) circleEl.value.style.borderColor = isHover ? props.circleColorHover : props.circleColor
      if (dotEl.value) dotEl.value.style.backgroundColor = isHover ? props.dotColorHover : props.dotColor
    }

    function onMove (e) {
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(render)
    }

    function onOver (e) {
      const target = e.target
      setHover(!!(target && target.closest && target.closest(selector)))
      if (!frame) frame = requestAnimationFrame(render)
    }

    function onLeave () {
      x = -100
      y = -100
      if (!frame) frame = requestAnimationFrame(render)
    }

    onMounted(() => {
      setHover(false)
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerover', onOver, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      document.documentElement.classList.add('has-custom-cursor')
    })

    onBeforeUnmount(() => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.documentElement.classList.remove('has-custom-cursor')
    })

    return { circleEl, dotEl }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.23, 1, 0.32, 1);
$radius: 34px;

.custom-cursor {
  pointer-events: none;
}
.custom-cursor__circle,
.custom-cursor__dot {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  pointer-events: none;
  will-change: transform;
}
.custom-cursor__circle {
  width: $radius;
  height: $radius;
  transform: translate3d(-100px, -100px, 0);
  transition: transform 0.5s $ease;
  display: flex;
  justify-content: center;
  align-items: center;
  border-color: #5dc855;
}

.custom-cursor__circle::before {
  content: '';
  width: $radius;
  height: $radius;
  border: 1px solid #2f2f2f;
  border-radius: 50%;
  border-color: inherit;
  position: absolute;
  animation: romould 2s linear infinite;
}

.custom-cursor__circle::after {
  content: '';
  width: calc(#{$radius} / 1.5);
  height: calc(#{$radius} / 1.5);
  border: 1px solid #FB8C00;
  border-radius: 50%;
  animation: romould 2s linear infinite;
  animation-direction: reverse;
  animation-delay: 1s;
}

.custom-cursor__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: #2f2f2f;
  transform: translate3d(-100px, -100px, 0);
}

@keyframes romould {
  0% { border-radius: 0; transform: rotate(0deg) scale(0.5); }
  25% { border-radius: 25%; transform: rotate(72deg) scale(0.75); }
  50% { border-radius: 50%; transform: rotate(144deg) scale(1.25); }
  75% { border-radius: 25%; transform: rotate(216deg) scale(0.75); }
  100% { border-radius: 0; transform: rotate(360deg) scale(0.5); }
}
</style>
