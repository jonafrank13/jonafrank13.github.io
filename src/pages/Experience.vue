<template>
  <q-page class="exp-page q-py-md">
    <div class="exp-wrap">
      <header class="exp-hero">
        <h1 class="text-h3 text-warning text-bold text-center page-title q-mt-xl q-mb-md">Experience</h1>
        <h2 class="visually-hidden">Professional summary</h2>
        <p class="exp-summary intro intro--1" :class="$q.dark.isActive ? 'text-grey-3' : 'text-grey-9'">{{ summary }}</p>
        <div class="exp-actions intro intro--2 no-print">
          <q-btn
            outline
            rounded
            no-caps
            color="secondary"
            :icon="allOpen ? 'unfold_less' : 'unfold_more'"
            :label="allOpen ? 'Collapse all details' : 'Expand all details'"
            @click="toggleAll"
          />
          <q-btn
            outline
            rounded
            no-caps
            color="accent"
            icon="print"
            label="Print / save as PDF"
            @click="printPage"
          />
        </div>
      </header>

      <section aria-labelledby="impact-title" class="q-mt-xl">
        <h2 id="impact-title" v-reveal class="section-heading heading-sweep text-accent">Impact at a glance</h2>
        <ul class="impact-grid">
          <li
            v-for="(stat, i) in impactStats"
            :key="stat.label"
            v-reveal="i"
            v-tilt="5"
            class="impact-card lift"
            :class="$q.dark.isActive ? 'bg-primary' : 'bg-white'"
          >
            <span class="impact-icon"><q-icon :name="stat.icon" size="22px" aria-hidden="true" /></span>
            <div class="impact-value text-warning">
              <count-up :value="stat.value" :decimals="stat.decimals || 0" :prefix="stat.prefix || ''" :suffix="stat.suffix || ''" />
            </div>
            <div class="impact-label">{{ stat.label }}</div>
          </li>
        </ul>
      </section>

      <section aria-labelledby="work-title" class="q-mt-xl">
        <h2 id="work-title" v-reveal class="section-heading heading-sweep text-accent">Work experience</h2>
        <div class="timeline">
          <div class="timeline__line" aria-hidden="true"></div>
          <experience-item
            v-for="job in jobs"
            :key="job.company + job.role"
            :job="job"
            :force-open="allOpen"
            heading-level="h3"
            timeline
          />
        </div>
      </section>

      <section aria-labelledby="gigs-title" class="q-mt-xl q-mb-xl">
        <h2 id="gigs-title" v-reveal class="section-heading heading-sweep text-accent">Other gigs: freelance &amp; consulting</h2>
        <div class="gig-grid">
          <experience-item
            v-for="job in gigs"
            :key="job.company"
            :job="job"
            :force-open="allOpen"
            heading-level="h3"
          />
        </div>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref } from 'vue'
import CountUp from 'components/CountUp.vue'
import ExperienceItem from 'components/ExperienceItem.vue'
import { impactStats, jobs, gigs } from 'src/data/experience'
import { summary } from 'src/data/profile'

export default defineComponent({
  name: 'Experience',
  components: { CountUp, ExperienceItem },
  setup () {
    // null until the visitor uses the toggle, so each card keeps its own state
    const allOpen = ref(null)
    const toggleAll = () => { allOpen.value = !allOpen.value }
    // print styles already reveal every collapsed panel
    const printPage = () => window.print()
    return { impactStats, jobs, gigs, summary, allOpen, toggleAll, printPage }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

.exp-page {
  padding-left: 24px;
  padding-right: 24px;
}
.exp-wrap {
  max-width: 1080px;
  margin: 0 auto;
}
.exp-summary {
  max-width: 820px;
  margin: 0 auto;
  text-align: center;
  font-size: 1.02rem;
  font-weight: 600;
  line-height: 1.7;
}
.exp-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 18px;
}

.section-heading {
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.3;
  margin: 0 0 18px;
}

.impact-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}
.impact-card {
  border: 1px solid rgba(125, 125, 125, 0.3);
  border-radius: 16px;
  padding: 16px 16px 14px;
  // soft spotlight that fades in on hover (opacity only)
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: radial-gradient(120% 80% at 0% 0%, rgba(34, 133, 246, 0.16), transparent 60%);
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }
  @media (hover: hover) {
    &:hover::before {
      opacity: 1;
    }
    &:hover .impact-icon {
      transform: rotate(-8deg) scale(1.1);
    }
  }
}
.impact-icon {
  display: inline-grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  color: var(--q-secondary);
  background: rgba(34, 133, 246, 0.14);
  transition: transform 0.3s $ease;
}
.impact-value {
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.2;
  margin-top: 10px;
  font-variant-numeric: tabular-nums;
}
.impact-label {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.85;
  margin-top: 2px;
}

// Career timeline: the line draws itself as you scroll (CSS scroll-driven
// animation, runs off the main thread). Browsers without support show it whole.
.timeline {
  position: relative;
  display: grid;
  gap: 22px;
}
.timeline__line {
  position: absolute;
  left: 14px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--q-warning), var(--q-secondary) 55%, var(--q-accent));
  transform-origin: top;
}
@supports (animation-timeline: view()) {
  .timeline__line {
    animation: line-grow linear both;
    animation-timeline: view();
    animation-range: entry 30% exit 30%;
  }
}
@keyframes line-grow {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}

.gig-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 460px), 1fr));
  gap: 18px;
  align-items: start;
}

@media (max-width: 600px) {
  .exp-page {
    padding-left: 12px;
    padding-right: 12px;
  }
  .timeline__line {
    left: 6px;
  }
  .impact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .impact-value {
    font-size: 1.4rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .timeline__line {
    animation: none !important;
    transform: none;
  }
}
</style>
