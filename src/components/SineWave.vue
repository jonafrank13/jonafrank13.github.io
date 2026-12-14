<template>
  <canvas ref="canvas" class="sine-wave" aria-hidden="true"></canvas>
</template>

<script>
/**
 * Inspired by https://github.com/sdras/three-vue-pattern
 * @sdras
 * https://sarah.dev
 * original author : Sarah Drasner
 * modified by : Jona Frank
 *
 * A small replacement for the `sine-waves` library: same six waves and the same
 * cyan → magenta → yellow gradient, but the animation loop stops when the
 * component unmounts (the library's requestAnimationFrame loop never stopped, so
 * every opened dialog left another canvas animating in the background).
 */
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'

const WAVES = [
  { timeModifier: 3, lineWidth: 2, amplitude: -75, wavelength: 25 },
  { timeModifier: 2, lineWidth: 2, amplitude: -50, wavelength: 30 },
  { timeModifier: 1, lineWidth: 2, amplitude: -30, wavelength: 30 },
  { timeModifier: 3, lineWidth: 1, amplitude: 40, wavelength: 40 },
  { timeModifier: 0.5, lineWidth: 1, amplitude: -60, wavelength: 60 },
  { timeModifier: 1.3, lineWidth: 1, amplitude: -40, wavelength: 40 }
]
const SPEED = 20

export default defineComponent({
  name: 'SineWave',

  setup () {
    const canvas = ref(null)
    let frame = 0
    let ctx = null
    let width = 0
    let height = 0
    let gradient = null
    let resizeObserver = null

    function resize () {
      const el = canvas.value
      if (!el) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = el.clientWidth
      height = el.clientHeight
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      gradient = ctx.createLinearGradient(0, 0, width, 0)
      gradient.addColorStop(0, 'rgba(25, 255, 255, 0)')
      gradient.addColorStop(0.5, 'rgba(255, 25, 255, 0.75)')
      gradient.addColorStop(1, 'rgba(255, 255, 25, 0)')
    }

    // sine-in-out ease, applied across the wave so it tapers at both ends
    const ease = (percent, amplitude) => amplitude * (Math.sin(percent * Math.PI * 2 - Math.PI / 2) + 1) * 0.5

    function draw (time) {
      ctx.clearRect(0, 0, width, height)
      const mid = height / 2
      const t = (time / 1000) * SPEED
      for (const wave of WAVES) {
        ctx.beginPath()
        ctx.lineWidth = wave.lineWidth
        ctx.strokeStyle = gradient
        // like the library's wavesWidth: '50%', the waves span the middle half
        const start = width * 0.25
        const span = width * 0.5
        for (let i = 0; i <= span; i += 2) {
          const amp = ease(i / span, wave.amplitude)
          const y = Math.sin((i - t * wave.timeModifier) / wave.wavelength) * amp + mid
          if (i === 0) ctx.moveTo(start + i, y)
          else ctx.lineTo(start + i, y)
        }
        ctx.stroke()
      }
      frame = requestAnimationFrame(draw)
    }

    onMounted(() => {
      ctx = canvas.value.getContext('2d')
      resize()
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(canvas.value)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        draw(0)
        cancelAnimationFrame(frame)
      } else {
        frame = requestAnimationFrame(draw)
      }
    })

    onBeforeUnmount(() => {
      cancelAnimationFrame(frame)
      if (resizeObserver) resizeObserver.disconnect()
    })

    return { canvas }
  }
})
</script>

<style lang="scss" scoped>
.sine-wave {
  width: 100%;
  height: 175px;
  margin: auto;
  display: block;
}
</style>
