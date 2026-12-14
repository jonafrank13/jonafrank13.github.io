<template>
  <q-page class="skills-pg">
    <page-hero
      eyebrow="Toolbox"
      title="Skills"
      :subtitle="`${totalSkills} skills across ${skillSegments.length} areas, from frontend architecture to leadership, each self-rated out of 100.`"
    />

    <div class="page-wrap">
      <!-- Highlight: the short list recruiters and hiring managers look for -->
      <section class="core glass-card glow-border" aria-labelledby="core-title">
        <div class="core__glow" aria-hidden="true"></div>
        <div class="core__head">
          <span class="core__icon"><q-icon name="bolt" size="22px" aria-hidden="true" /></span>
          <div>
            <h2 id="core-title" class="core__title">Core competencies</h2>
            <p class="core__lead" :class="$q.dark.isActive ? 'text-grey-4' : 'text-grey-8'">What I bring to a team, at a glance.</p>
          </div>
        </div>
        <ul class="core__list">
          <li v-for="(skill, i) in coreCompetencies" :key="skill" class="core__chip" :style="{ '--i': i }">{{ skill }}</li>
        </ul>
      </section>

      <ul class="skill-stats">
        <li v-for="(stat, i) in stats" :key="stat.label" v-reveal="i" class="skill-stat glass-card">
          <div class="skill-stat__value gradient-text"><count-up :value="stat.value" /></div>
          <div class="skill-stat__label">{{ stat.label }}</div>
        </li>
      </ul>

      <!-- Toolbar: search, view mode and quick jumps (sticks while scrolling) -->
      <div class="toolbar glass-card">
        <div class="toolbar__row">
          <q-input
            v-model="search"
            :dark="$q.dark.isActive"
            outlined
            rounded
            dense
            clearable
            debounce="250"
            label="Search skills"
            clear-icon="close"
            class="toolbar__search"
          >
            <template v-slot:prepend>
              <q-icon name="search" aria-hidden="true" />
            </template>
          </q-input>
          <q-btn-toggle
            v-model="view"
            no-caps
            rounded
            unelevated
            toggle-color="blue-9"
            toggle-text-color="white"
            :color="$q.dark.isActive ? 'dark' : 'grey-3'"
            :text-color="$q.dark.isActive ? 'grey-4' : 'grey-9'"
            :options="[
              { label: 'Rings', value: 'rings', attrs: { 'aria-label': 'Show skills as rating rings' } },
              { label: 'Bars', value: 'bars', attrs: { 'aria-label': 'Show skills as rating bars' } }
            ]"
            @update:model-value="vibrate"
          />
        </div>
        <nav class="toolbar__jumps" aria-label="Skill areas">
          <button
            v-for="segment in visibleSegments"
            :key="segment.name"
            type="button"
            class="jump"
            @click="jumpTo(segment.name)"
          >{{ segment.name }} <span class="jump__count">{{ segment.skills.length }}</span></button>
        </nav>
      </div>

      <p class="note" :class="$q.dark.isActive ? 'text-grey-5' : 'text-grey-8'">
        <strong>Note:</strong> rated out of 100% on my own self-evaluation. Even when I know a topic very well, I believe there is always more
        to learn, so my maximum is 99.
      </p>
      <p class="visually-hidden" aria-live="polite">{{ resultCount }} skills shown</p>
      <p v-if="resultCount === 0" class="empty text-warning">No skills match "{{ search }}"</p>

      <section
        v-for="segment in visibleSegments"
        :id="slug(segment.name)"
        :key="segment.name"
        class="segment cv-auto"
        :aria-labelledby="slug(segment.name) + '-title'"
      >
        <div class="segment__head">
          <h2 :id="slug(segment.name) + '-title'" v-reveal class="segment__title heading-sweep">{{ segment.name }}</h2>
          <span class="count-pill">{{ segment.skills.length }} skills · avg {{ average(segment) }}</span>
        </div>

        <ul v-if="view === 'rings'" class="ring-grid">
          <li
            v-for="(skill, i) in segment.skills"
            :key="skill.name"
            v-reveal="i % 6"
            class="ring-tile glass-card"
          >
            <q-circular-progress
              show-value
              font-size="13px"
              class="ring-tile__ring text-bold"
              :value="skill.value"
              size="72px"
              :thickness="0.2"
              :color="ringColor(skill.value)"
              :track-color="$q.dark.isActive ? 'blue-grey-10' : 'grey-3'"
              :aria-label="`${skill.name}: ${skill.value} out of 100`"
            />
            <div class="ring-tile__name">{{ skill.name }}</div>
            <span class="level" :class="`level--${level(skill.value).key}`">{{ level(skill.value).label }}</span>
          </li>
        </ul>

        <ul v-else class="bar-list">
          <li
            v-for="(skill, i) in segment.skills"
            :key="skill.name"
            v-reveal="i % 6"
            class="bar-row"
            :style="{ '--v': skill.value / 100 }"
          >
            <div class="bar-row__top">
              <span class="bar-row__name">{{ skill.name }}</span>
              <span class="bar-row__value">{{ skill.value }}<span class="visually-hidden"> out of 100</span></span>
            </div>
            <div class="bar" aria-hidden="true"><span class="bar__fill" :class="`bar__fill--${level(skill.value).key}`"></span></div>
          </li>
        </ul>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import { utils } from 'src/mixins/utils'
import { skillSegments } from 'src/data/skills'
import { coreCompetencies } from 'src/data/profile'
import PageHero from 'components/PageHero.vue'
import CountUp from 'components/CountUp.vue'

const LEVELS = [
  { min: 90, key: 'expert', label: 'Expert' },
  { min: 75, key: 'advanced', label: 'Advanced' },
  { min: 50, key: 'proficient', label: 'Proficient' },
  { min: 0, key: 'familiar', label: 'Familiar' }
]

export default defineComponent({
  name: 'Skills',
  components: { PageHero, CountUp },
  mixins: [utils],

  setup () {
    const search = ref(null)
    const view = ref('rings')

    const filtered = computed(() => {
      const q = (search.value || '').trim().toLowerCase()
      if (!q) return skillSegments
      return skillSegments.map((segment) => ({
        name: segment.name,
        skills: segment.skills.filter(skill =>
          skill.name.toLowerCase().includes(q) || segment.name.toLowerCase().includes(q))
      }))
    })

    const visibleSegments = computed(() => filtered.value.filter(s => s.skills.length > 0))
    const resultCount = computed(() => visibleSegments.value.reduce((n, s) => n + s.skills.length, 0))
    const allSkills = skillSegments.flatMap(s => s.skills)
    const totalSkills = allSkills.length
    const stats = [
      { value: totalSkills, label: 'skills listed' },
      { value: skillSegments.length, label: 'areas' },
      { value: allSkills.filter(s => s.value >= 90).length, label: 'rated expert (90+)' },
      { value: coreCompetencies.length, label: 'core competencies' }
    ]

    const slug = (name) => 'skills-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const level = (v) => LEVELS.find(l => v >= l.min)
    const ringColor = (v) => (v >= 90 ? 'accent' : v >= 75 ? 'secondary' : v >= 50 ? 'warning' : 'grey-6')
    const average = (segment) => Math.round(segment.skills.reduce((n, s) => n + s.value, 0) / segment.skills.length)

    const jumpTo = (name) => {
      const el = document.getElementById(slug(name))
      if (!el) return
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
    }

    return {
      search, view, skillSegments, coreCompetencies, visibleSegments, resultCount, totalSkills,
      stats, slug, level, ringColor, average, jumpTo
    }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

// ---- Core competencies highlight ------------------------------------------
.core {
  overflow: hidden;
  padding: 26px 26px 22px;
}
.core__glow {
  position: absolute;
  inset: -40% -10% auto auto;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(93, 200, 85, 0.22), transparent);
  animation: core-glow 9s ease-in-out infinite alternate;
  pointer-events: none;
}
@keyframes core-glow {
  to { transform: translate3d(-180px, 120px, 0) scale(1.2); }
}
.core__head {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}
.core__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(135deg, var(--q-accent), var(--q-secondary));
  box-shadow: 0 8px 22px rgba(34, 133, 246, 0.35);
}
.core__title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1.2;
}
.core__lead {
  margin: 2px 0 0;
  font-weight: 600;
}
.core__list {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.core__chip {
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 800;
  color: var(--q-accent);
  border: 1px solid rgba(93, 200, 85, 0.5);
  background: rgba(93, 200, 85, 0.1);
  animation: chip-in 0.5s $ease both;
  animation-delay: calc(300ms + var(--i) * 35ms);
  transition: transform 0.25s $ease, background-color 0.25s ease;
  @media (hover: hover) {
    &:hover {
      transform: translate3d(0, -3px, 0) scale(1.04);
      background: rgba(93, 200, 85, 0.2);
    }
  }
}
@keyframes chip-in {
  from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.92); }
}

// ---- Stats ----------------------------------------------------------------
.skill-stats {
  list-style: none;
  margin: 18px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.skill-stat {
  padding: 16px;
  text-align: center;
}
.skill-stat__value {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.skill-stat__label {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.8;
}

// ---- Toolbar ----------------------------------------------------------------
.toolbar {
  position: sticky;
  top: 8px;
  z-index: 5;
  margin-top: 22px;
  padding: 12px 14px 8px;
  // opaque instead of backdrop-filter: blurring what scrolls underneath costs GPU every frame
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
}
body.body--dark .toolbar {
  background: #111824;
}
.toolbar__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.toolbar__search {
  flex: 1 1 260px;
}
.toolbar__jumps {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 10px 2px 4px;
  scrollbar-width: thin;
}
.jump {
  flex: 0 0 auto;
  font: inherit;
  font-size: 12.5px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  color: inherit;
  background: transparent;
  border: 1px solid rgba(125, 125, 125, 0.35);
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s $ease;
  &:hover,
  &:focus-visible {
    color: var(--q-secondary);
    border-color: var(--q-secondary);
    transform: translate3d(0, -1px, 0);
  }
}
.jump__count {
  opacity: 0.6;
  margin-left: 2px;
}
.note {
  margin: 14px 4px 0;
  font-size: 13px;
  font-weight: 600;
}
.empty {
  text-align: center;
  font-weight: 700;
  margin-top: 32px;
}

// ---- Segments -----------------------------------------------------------------
.segment {
  scroll-margin-top: 150px;
}
.segment__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin: 40px 0 14px;
}
.segment__title {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 800;
  line-height: 1.25;
  color: var(--q-accent);
}

// Rings view
.ring-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}
.ring-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 16px 10px 14px;
  transition: transform 0.25s $ease, border-color 0.25s ease;
  @media (hover: hover) {
    &:hover {
      transform: translate3d(0, -4px, 0);
      border-color: var(--q-secondary);
    }
    &:hover .ring-tile__ring {
      transform: rotate(-8deg) scale(1.06);
    }
  }
}
.ring-tile__ring {
  transition: transform 0.35s $ease;
}
.ring-tile__name {
  font-size: 13.5px;
  font-weight: 800;
  line-height: 1.3;
  min-height: 2.6em;
  display: flex;
  align-items: center;
}
// Rings fill from empty when the tile is revealed. The keyframe only sets the
// start; the end is Quasar's own stroke-dashoffset for the value
// (QCircularProgress uses radius 50, so the full circumference is 2π·50).
.ring-tile.reveal--in :deep(.q-circular-progress__circle) {
  animation: ring-fill 1.1s $ease calc(var(--reveal-delay, 0ms) + 120ms) both;
}
@keyframes ring-fill {
  from { stroke-dashoffset: 314.159px; }
}

.level {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 999px;
}
.level--expert { color: var(--q-accent); background: rgba(93, 200, 85, 0.14); }
.level--advanced { color: var(--chip-blue); background: rgba(34, 133, 246, 0.14); }
.level--proficient { color: var(--chip-red); background: rgba(255, 30, 86, 0.12); }
.level--familiar { color: var(--chip-grey); background: rgba(138, 143, 152, 0.14); }

// Bars view (easier to scan; the fill grows with transform only)
.bar-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: 14px 28px;
}
.bar-row__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-weight: 800;
  font-size: 14px;
  margin-bottom: 6px;
}
.bar-row__value {
  color: var(--q-secondary);
  font-variant-numeric: tabular-nums;
}
.bar {
  height: 8px;
  border-radius: 8px;
  overflow: hidden;
  background: rgba(125, 125, 125, 0.2);
}
.bar__fill {
  display: block;
  height: 100%;
  border-radius: inherit;
  transform-origin: left;
  transform: scaleX(var(--v));
}
.bar__fill--expert { background: linear-gradient(90deg, var(--q-secondary), var(--q-accent)); }
.bar__fill--advanced { background: linear-gradient(90deg, #6c5ce7, var(--q-secondary)); }
.bar__fill--proficient { background: linear-gradient(90deg, #ff8a00, var(--q-warning)); }
.bar__fill--familiar { background: #8a8f98; }
.bar-row.reveal .bar__fill {
  transform: scaleX(0);
}
.bar-row.reveal--in .bar__fill {
  transform: scaleX(var(--v));
  transition: transform 0.9s $ease calc(var(--reveal-delay, 0ms) + 100ms);
}

@media (max-width: 700px) {
  .skill-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .toolbar {
    top: 0;
    border-radius: 0 0 18px 18px;
    padding-left: 56px; // clear the floating menu button
  }
  .ring-grid {
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  }
  .core {
    padding: 20px 16px 18px;
  }
}
</style>
