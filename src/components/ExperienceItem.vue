<template>
  <article v-reveal class="job" :class="{ 'job--timeline': timeline }">
    <span v-if="timeline" class="job__node" aria-hidden="true"></span>
    <div class="job__card lift cv-auto" :class="$q.dark.isActive ? 'job__card--dark' : 'job__card--light'">
      <header class="job__header">
        <div class="job__logo" :class="$q.dark.isActive ? 'bg-dark' : 'bg-grey-2'">
          <img
            :src="job.logo"
            :alt="`${job.company} logo`"
            width="56"
            height="56"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div class="job__titles">
          <component :is="headingLevel" class="job__company text-warning">{{ job.company }}</component>
          <p class="job__role text-accent">{{ job.role }}</p>
          <p v-if="job.level" class="job__level">{{ job.level }}</p>
          <p class="job__meta">
            <span class="job__meta-item"><q-icon name="event" size="16px" aria-hidden="true" />{{ job.period }}<template v-if="job.duration"> · {{ job.duration }}</template></span>
            <span v-if="job.location" class="job__meta-item"><q-icon name="place" size="16px" aria-hidden="true" />{{ job.location }}</span>
          </p>
        </div>
        <span v-if="job.badge" class="job__badge">{{ job.badge }}</span>
      </header>

      <p v-if="job.summary" class="job__summary">{{ job.summary }}</p>

      <template v-if="job.highlights && job.highlights.length">
        <component :is="subHeading" class="job__wins-title text-secondary">Key wins</component>
        <ul class="job__wins">
          <li v-for="(h, i) in job.highlights" :key="h.text" class="win" :style="{ '--i': i }">
            <q-icon :name="h.icon" size="18px" aria-hidden="true" class="win__icon" />
            <span>{{ h.text }}</span>
          </li>
        </ul>
      </template>

      <!-- Short entries are shown inline; longer ones get a "full details" panel.
           Collapsed content stays in the DOM, so search engines, ATS parsers and
           print all still see it. -->
      <div v-if="inline" class="job__details">
        <job-sections :sections="job.sections" :heading="subHeading" />
      </div>
      <q-expansion-item
        v-else
        v-model="open"
        dense
        class="job__expander"
        header-class="job__toggle text-secondary"
        expand-icon-class="text-secondary"
      >
        <template v-slot:header>
          <q-item-section>
            <span class="text-bold">
              {{ open ? 'Hide full details' : 'Show full details' }}<span class="visually-hidden"> for {{ job.company }}, {{ job.role }}</span>
            </span>
          </q-item-section>
        </template>
        <div class="job__details">
          <job-sections :sections="job.sections" :heading="subHeading" />
        </div>
      </q-expansion-item>
    </div>
  </article>
</template>

<script>
import { defineComponent, computed, ref, watch, h } from 'vue'

// Renders the titled bullet sections of a job
const JobSections = {
  name: 'JobSections',
  props: { sections: { type: Array, required: true }, heading: { type: String, required: true } },
  setup (props) {
    return () => props.sections.map((section, s) =>
      h('section', { class: 'job-section', key: section.title || s }, [
        section.title
          ? h(props.heading, { class: 'job-section__title text-secondary' }, section.title)
          : null,
        h('ul', { class: 'job-section__list' }, section.items.map((item, k) =>
          typeof item === 'string'
            ? h('li', { key: k }, item)
            // static, trusted copy from src/data/experience.js
            : h('li', { key: k, innerHTML: item.html })
        ))
      ])
    )
  }
}

export default defineComponent({
  name: 'ExperienceItem',
  components: { JobSections },
  props: {
    job: { type: Object, required: true },
    headingLevel: { type: String, default: 'h3' },
    timeline: { type: Boolean, default: false },
    // null = leave it to the visitor; true/false = the page's "expand all" toggle
    forceOpen: { type: Boolean, default: null }
  },
  setup (props) {
    // section titles sit one level below the company heading
    const subHeading = computed(() => `h${Math.min(6, Number(props.headingLevel.slice(1)) + 1)}`)
    const itemCount = computed(() => props.job.sections.reduce((n, s) => n + s.items.length, 0))
    const inline = computed(() => !(props.job.highlights && props.job.highlights.length) && itemCount.value <= 6)

    const open = ref(props.forceOpen === true)
    watch(() => props.forceOpen, (v) => { if (v !== null) open.value = v })

    return { subHeading, inline, open }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

.job {
  position: relative;
}
.job--timeline {
  padding-left: 40px;
}

// Timeline node: pops in when the card is revealed
.job__node {
  position: absolute;
  left: 7px;
  top: 34px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--q-warning);
  box-shadow: 0 0 0 4px rgba(255, 30, 86, 0.18);
  transition: transform 0.45s $ease 0.1s;
  &::after {
    // one-off ripple ring (transform + opacity only)
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 2px solid var(--q-warning);
    opacity: 0;
  }
}
.reveal .job__node {
  transform: scale(0);
}
.reveal--in .job__node {
  transform: scale(1);
  &::after {
    animation: node-ring 1.1s ease-out 0.35s 1;
  }
}
@keyframes node-ring {
  from { opacity: 0.8; transform: scale(0.6); }
  to { opacity: 0; transform: scale(2.2); }
}

.job__card {
  border-radius: 16px;
  padding: 20px 22px 10px;
  border: 1px solid rgba(125, 125, 125, 0.3);
}
.job__card--dark {
  background: rgba(20, 28, 41, 0.92);
}
.job__card--light {
  background: #fff;
}
@media (hover: hover) {
  .job__card:hover {
    transform: translate3d(0, -3px, 0);
  }
  .job__card:hover .job__logo img {
    transform: scale(1.08) rotate(-4deg);
  }
}

.job__header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}
.job__logo {
  flex: 0 0 auto;
  width: 72px;
  height: 72px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  overflow: hidden;
  img {
    width: 56px;
    height: 56px;
    object-fit: contain;
    transition: transform 0.35s $ease;
  }
}
.job__titles {
  flex: 1 1 auto;
  min-width: 0;
  p {
    margin: 0;
  }
}
.job__company {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.2;
  margin: 0;
}
.job__role {
  font-size: 1.1rem;
  font-weight: 800;
  line-height: 1.35;
  margin-top: 2px !important;
}
.job__level {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.8;
}
.job__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 0.82rem;
  font-weight: 700;
  opacity: 0.85;
  margin-top: 4px !important;
}
.job__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.job__badge {
  flex: 0 0 auto;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(90deg, var(--q-warning), var(--q-secondary));
  background-size: 200% 100%;
  animation: badge-shimmer 6s ease-in-out infinite alternate;
}
@keyframes badge-shimmer {
  to { background-position: 100% 0; }
}

.job__summary {
  font-weight: 600;
  font-size: 15px;
  line-height: 1.6;
  margin: 14px 0 0;
}

.job__wins-title {
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 16px 0 8px;
}
.job__wins {
  list-style: none;
  margin: 0 0 8px;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.win {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(34, 133, 246, 0.45);
  background: rgba(34, 133, 246, 0.1);
  color: var(--chip-blue);
  font-size: 13px;
  font-weight: 700;
  line-height: 1.35;
  transition: transform 0.25s $ease, background-color 0.25s ease;
  @media (hover: hover) {
    &:hover {
      transform: translate3d(0, -2px, 0);
      background: rgba(34, 133, 246, 0.18);
    }
  }
}
.win__icon {
  flex: 0 0 auto;
}
// chips pop in one after another once the card is revealed
.reveal .win {
  opacity: 0;
  transform: translate3d(0, 8px, 0) scale(0.96);
}
.reveal--in .win {
  opacity: 1;
  transform: none;
  transition:
    opacity 0.4s ease calc(120ms + var(--i) * 55ms),
    transform 0.45s $ease calc(120ms + var(--i) * 55ms),
    background-color 0.25s ease;
}
// after the entrance, hovering should respond immediately
.reveal--in .win:hover {
  transition: transform 0.25s $ease, background-color 0.25s ease;
}

.job__expander {
  margin: 4px -12px 0;
  border-radius: 10px;
  :deep(.job__toggle) {
    border-radius: 10px;
    min-height: 40px;
  }
}
.job__details {
  padding: 0 4px 8px;
}
:deep(.job-section__title) {
  font-size: 1rem;
  font-weight: 800;
  margin: 18px 0 2px;
  letter-spacing: 0.01em;
}
:deep(.job-section__list) {
  margin: 0;
  padding-left: 22px;
  li {
    font-weight: 600;
    padding: 10px 0;
    line-height: 1.6;
    border-bottom: 1px solid rgba(125, 125, 125, 0.25);
    list-style-type: circle;
  }
  li:last-of-type {
    border-bottom: none;
  }
}

@media (max-width: 600px) {
  .job--timeline {
    padding-left: 26px;
  }
  .job__node {
    left: 0;
    width: 14px;
    height: 14px;
  }
  .job__card {
    padding: 16px 14px 8px;
  }
  .job__header {
    flex-wrap: wrap;
  }
  .job__logo {
    width: 56px;
    height: 56px;
    img {
      width: 42px;
      height: 42px;
    }
  }
  .job__badge {
    order: -1;
    flex-basis: auto;
  }
  .job__company {
    font-size: 1.3rem;
  }
}
</style>
