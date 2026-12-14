<template>
  <header class="page-hero">
    <!-- Drifting colour fields: radial gradients moved with transform only
         (no blur filter), so they cost almost nothing per frame. -->
    <div class="page-hero__aurora" aria-hidden="true">
      <span class="blob blob--1"></span>
      <span class="blob blob--2"></span>
      <span class="blob blob--3"></span>
    </div>
    <p v-if="eyebrow" class="page-hero__eyebrow intro intro--1">{{ eyebrow }}</p>
    <h1 class="page-hero__title page-title intro intro--2">
      <span class="gradient-text gradient-text--animated">{{ title }}</span>
    </h1>
    <p v-if="subtitle" class="page-hero__subtitle intro intro--3" :class="$q.dark.isActive ? 'text-grey-4' : 'text-grey-9'">
      {{ subtitle }}
    </p>
    <div v-if="$slots.default" class="page-hero__extra intro intro--4">
      <slot />
    </div>
  </header>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'PageHero',
  props: {
    eyebrow: { type: String, default: '' },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' }
  }
})
</script>

<style lang="scss" scoped>
.page-hero {
  position: relative;
  isolation: isolate;
  text-align: center;
  padding: 56px 16px 28px;
}
.page-hero__aurora {
  position: absolute;
  inset: -40px -10vw auto;
  height: 420px;
  overflow: hidden;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, #000 45%, transparent);
  mask-image: linear-gradient(180deg, #000 45%, transparent);
}
.blob {
  position: absolute;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  opacity: 0.55;
  will-change: transform;
}
.blob--1 {
  left: 8%;
  top: -180px;
  background: radial-gradient(closest-side, rgba(255, 30, 86, 0.42), transparent);
  animation: drift-1 18s ease-in-out infinite alternate;
}
.blob--2 {
  right: 6%;
  top: -220px;
  background: radial-gradient(closest-side, rgba(34, 133, 246, 0.45), transparent);
  animation: drift-2 22s ease-in-out infinite alternate;
}
.blob--3 {
  left: 38%;
  top: -120px;
  background: radial-gradient(closest-side, rgba(93, 200, 85, 0.32), transparent);
  animation: drift-3 26s ease-in-out infinite alternate;
}
@keyframes drift-1 {
  to { transform: translate3d(140px, 60px, 0) scale(1.15); }
}
@keyframes drift-2 {
  to { transform: translate3d(-160px, 80px, 0) scale(0.9); }
}
@keyframes drift-3 {
  to { transform: translate3d(-90px, 40px, 0) scale(1.2); }
}
.page-hero__eyebrow {
  display: inline-block;
  margin: 0 0 10px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--q-secondary);
  border: 1px solid rgba(34, 133, 246, 0.4);
  background: rgba(34, 133, 246, 0.08);
}
.page-hero__title {
  margin: 0;
  font-size: clamp(2.4rem, 6vw, 3.8rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.02em;
}
.page-hero__subtitle {
  max-width: 720px;
  margin: 14px auto 0;
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.65;
}
.page-hero__extra {
  margin-top: 22px;
}
</style>
