<template>
  <q-page class="edu-page">
    <page-hero
      eyebrow="Always learning"
      title="Education"
      :subtitle="`A degree in Electrical & Electronics Engineering, ${certifications.length} certifications and ${awards.length} honors & awards, and still learning.`"
    />

    <div class="page-wrap">
      <ul class="edu-stats">
        <li v-for="(stat, i) in stats" :key="stat.label" v-reveal="i" class="edu-stat glass-card">
          <q-icon :name="stat.icon" size="22px" class="edu-stat__icon" aria-hidden="true" />
          <div class="edu-stat__value gradient-text">
            <count-up :value="stat.value" :decimals="stat.decimals || 0" :suffix="stat.suffix || ''" />
          </div>
          <div class="edu-stat__label">{{ stat.label }}</div>
        </li>
      </ul>

      <section aria-labelledby="edu-heading">
        <div class="section-head">
          <h2 id="edu-heading" v-reveal class="heading-sweep">Degrees &amp; schooling</h2>
        </div>
        <ul class="school-grid">
          <li v-for="(school, i) in schools" :key="school.name" v-reveal="i" class="school glass-card glow-border lift">
            <div class="school__top">
              <div class="school__logo"><img :src="school.icon" :alt="`${school.name} logo`" width="64" height="64" loading="lazy" decoding="async" /></div>
              <div>
                <h3 class="school__name">{{ school.name }}</h3>
                <p class="school__degree">{{ school.degree }}</p>
              </div>
            </div>
            <ul class="school__meta">
              <li><q-icon name="event" size="16px" aria-hidden="true" />{{ school.years }}</li>
              <li class="school__score"><q-icon name="star" size="16px" aria-hidden="true" />{{ school.score }}</li>
              <li><q-icon name="place" size="16px" aria-hidden="true" />{{ school.place }}</li>
            </ul>
            <ul class="school__details">
              <li v-for="line in school.details" :key="line">{{ line }}</li>
            </ul>
          </li>
        </ul>
      </section>

      <section aria-labelledby="cert-heading">
        <div class="section-head">
          <h2 id="cert-heading" v-reveal class="heading-sweep">Licenses &amp; certifications</h2>
          <span class="count-pill">{{ visibleCerts.length }} of {{ certifications.length }}</span>
        </div>
        <div class="filters" role="group" aria-label="Filter certifications by issuer">
          <button
            v-for="f in filters"
            :key="f.key"
            type="button"
            class="filter"
            :class="{ 'filter--on': filter === f.key }"
            :aria-pressed="filter === f.key"
            @click="filter = f.key"
          >{{ f.label }} <span class="filter__count">{{ f.count }}</span></button>
        </div>
        <ul class="cert-grid cv-auto">
          <li v-for="(cert, i) in visibleCerts" :key="cert.name" v-reveal="i % 6" class="cert glass-card glow-border">
            <img :src="cert.icon" :alt="`${cert.authority} logo`" width="44" height="44" loading="lazy" decoding="async" class="cert__logo" />
            <div class="cert__body">
              <h3 class="cert__name">{{ cert.name }}</h3>
              <p class="cert__meta">{{ cert.authority }}<template v-if="cert.issued"> · {{ cert.issued }}</template></p>
              <p v-if="cert.desc" class="cert__id">Credential ID {{ cert.desc }}</p>
              <a
                v-if="cert.url"
                :href="cert.url"
                target="_blank"
                rel="noopener"
                class="cert__verify"
              >Verify<span class="visually-hidden"> {{ cert.name }} credential (opens in a new tab)</span> <q-icon name="open_in_new" size="14px" aria-hidden="true" /></a>
            </div>
          </li>
        </ul>
      </section>

      <section aria-labelledby="award-heading">
        <div class="section-head">
          <h2 id="award-heading" v-reveal class="heading-sweep">Honors &amp; awards</h2>
          <span class="count-pill">{{ awards.length }}</span>
        </div>
        <ul class="award-grid">
          <li v-for="(award, i) in awards" :key="award.name" v-reveal="i % 4" class="award glass-card glow-border">
            <span class="award__icon"><q-icon :name="awardIcon(award)" size="26px" aria-hidden="true" /></span>
            <div class="award__body">
              <h3 class="award__name">{{ award.name }}</h3>
              <p class="award__meta">{{ award.authority }}</p>
            </div>
            <span v-if="award.year" class="award__year">{{ award.year }}</span>
          </li>
        </ul>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import PageHero from 'components/PageHero.vue'
import CountUp from 'components/CountUp.vue'
import { schools, certifications, awards } from 'src/data/education'

const MAIN_ISSUERS = ['LinkedIn', 'Udemy', 'CutShort']

export default defineComponent({
  name: 'Education',
  components: { PageHero, CountUp },
  setup () {
    const filter = ref('all')
    const countBy = (fn) => certifications.filter(fn).length
    const filters = [
      { key: 'all', label: 'All', count: certifications.length },
      ...MAIN_ISSUERS.map(name => ({ key: name, label: name, count: countBy(c => c.authority === name) })),
      { key: 'other', label: 'Other', count: countBy(c => !MAIN_ISSUERS.includes(c.authority)) }
    ]
    const visibleCerts = computed(() => {
      if (filter.value === 'all') return certifications
      if (filter.value === 'other') return certifications.filter(c => !MAIN_ISSUERS.includes(c.authority))
      return certifications.filter(c => c.authority === filter.value)
    })

    const stats = [
      { value: 8.49, decimals: 2, suffix: '/10', label: 'B.E. GPA', icon: 'school' },
      { value: certifications.length, label: 'certifications', icon: 'workspace_premium' },
      { value: awards.length, label: 'honors & awards', icon: 'emoji_events' }
    ]

    const awardIcon = (award) => {
      if (/security|ctf|capture/i.test(award.name)) return 'security'
      if (/scholarship|topper|quizzer/i.test(award.name)) return 'school'
      if (/hackathon/i.test(award.name)) return 'code'
      return 'emoji_events'
    }

    return { schools, certifications, awards, filter, filters, visibleCerts, stats, awardIcon }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

// ---- Stats ----------------------------------------------------------------
.edu-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.edu-stat {
  padding: 16px;
  text-align: center;
}
.edu-stat__icon {
  color: var(--q-secondary);
}
.edu-stat__value {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.edu-stat__label {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.8;
}

// ---- Schools ----------------------------------------------------------------
.school-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
  gap: 20px;
}
.school {
  padding: 22px;
}
.school__top {
  display: flex;
  gap: 16px;
  align-items: center;
}
.school__logo {
  flex: 0 0 auto;
  width: 76px;
  height: 76px;
  border-radius: 20px;
  display: grid;
  place-items: center;
  background: #fff;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  img {
    width: 60px;
    height: 60px;
    object-fit: contain;
    transition: transform 0.4s $ease;
  }
}
@media (hover: hover) {
  .school:hover .school__logo img {
    transform: scale(1.08) rotate(-4deg);
  }
}
.school__name {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 800;
  line-height: 1.25;
  color: var(--q-accent);
}
.school__degree {
  margin: 4px 0 0;
  font-weight: 700;
  color: var(--q-secondary);
  line-height: 1.4;
}
.school__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 10px;
  li {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 800;
    background: rgba(125, 125, 125, 0.14);
  }
}
.school__score {
  color: var(--q-warning);
}
.school__details {
  li {
    position: relative;
    padding: 6px 0 6px 18px;
    font-weight: 600;
    line-height: 1.5;
    &::before {
      content: '';
      position: absolute;
      left: 2px;
      top: 14px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--q-accent), var(--q-secondary));
    }
  }
}

// ---- Certifications -------------------------------------------------------------
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.filter {
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  color: inherit;
  background: transparent;
  border: 1px solid rgba(125, 125, 125, 0.35);
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s $ease;
  &:hover {
    border-color: var(--q-secondary);
    transform: translate3d(0, -1px, 0);
  }
}
.filter--on {
  color: #fff;
  border-color: transparent;
  background: linear-gradient(90deg, var(--q-secondary), var(--q-accent));
}
.filter__count {
  opacity: 0.7;
  margin-left: 2px;
}
.cert-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr));
  gap: 12px;
}
.cert {
  display: flex;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  transition: transform 0.25s $ease;
  @media (hover: hover) {
    &:hover {
      transform: translate3d(0, -3px, 0);
    }
    &:hover .cert__logo {
      transform: rotate(-6deg) scale(1.08);
    }
  }
}
.cert__logo {
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  object-fit: contain;
  background: #fff;
  padding: 4px;
  transition: transform 0.35s $ease;
}
.cert__body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cert__name {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 800;
  line-height: 1.35;
}
.cert__meta {
  margin: 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--q-secondary);
}
.cert__id {
  margin: 0;
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0.7;
  overflow-wrap: anywhere;
}
.cert__verify {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 4px;
  font-size: 12.5px;
  font-weight: 800;
  color: var(--q-accent);
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
}

// ---- Awards ------------------------------------------------------------------------
.award-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: 14px;
}
.award {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  overflow: hidden;
  // shine that sweeps across on hover (transform only)
  &::after {
    content: '';
    position: absolute;
    inset: 0 auto 0 -60%;
    width: 50%;
    background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.18), transparent);
    transform: translate3d(0, 0, 0) skewX(-15deg);
    transition: transform 0.8s $ease;
    pointer-events: none;
  }
  transition: transform 0.25s $ease;
  @media (hover: hover) {
    &:hover {
      transform: translate3d(0, -3px, 0);
    }
    &:hover::after {
      transform: translate3d(420%, 0, 0) skewX(-15deg);
    }
    &:hover .award__icon {
      animation: wiggle 0.6s ease-in-out;
    }
  }
}
@keyframes wiggle {
  25% { transform: rotate(-12deg) scale(1.1); }
  60% { transform: rotate(8deg) scale(1.1); }
}
.award__icon {
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  color: #fff;
  background: linear-gradient(135deg, #f7b733, #fc4a1a);
  box-shadow: 0 8px 20px rgba(252, 74, 26, 0.3);
}
.award__body {
  flex: 1;
  min-width: 0;
}
.award__name {
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.35;
}
.award__meta {
  margin: 2px 0 0;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--q-secondary);
}
.award__year {
  flex: 0 0 auto;
  align-self: flex-start;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: var(--q-warning);
  background: rgba(255, 30, 86, 0.12);
}

@media (max-width: 600px) {
  .edu-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .edu-stat__value {
    font-size: 1.4rem;
  }
  .school {
    padding: 16px;
  }
}
</style>
