<template>
  <q-page class="projects-page">
    <page-hero
      eyebrow="Things I've built"
      title="Projects"
      subtitle="Side projects, experiments and client work from outside the day job: party games, a Wear OS watch face, toddler games, PWAs, Vue apps, a SQL playground and an eye-gesture interface."
    >
      <p class="pre-ai-note">
        <q-icon name="code" size="18px" aria-hidden="true" />
        The new projects were built with AI (Claude). Everything else is a pre-AI build, hand-written without AI coding assistants.
      </p>
    </page-hero>

    <div class="page-wrap">
      <template v-for="group in featuredGroups" :key="group.title">
      <div class="section-head">
        <h2 v-reveal class="heading-sweep">{{ group.title }}</h2>
      </div>
      <ul class="featured-grid" :class="{ 'featured-grid--new': group.isNew }">
        <li v-for="(project, i) in group.items" :key="project.name" v-reveal="i">
          <article v-tilt="4" class="project project--featured glass-card glow-border lift" :class="{ 'project--new': project.isNew }">
            <div class="project__media">
              <img
                :src="`/${project.img}-600.webp`"
                :srcset="`/${project.img}-300.webp 300w, /${project.img}-600.webp 600w`"
                sizes="(max-width: 700px) 100vw, 540px"
                width="600"
                height="322"
                :alt="`Screenshot of ${project.name}`"
                :style="project.imgPos ? { objectPosition: project.imgPos } : null"
                :fetchpriority="group.isNew ? 'high' : 'auto'"
                decoding="async"
              />
              <span class="project__date">{{ project.date }}</span>
            </div>
            <div class="project__body">
              <div class="project__tags">
                <span class="project__badge" :class="{ 'project__badge--new': project.isNew }">{{ project.isNew ? 'New' : 'Recent' }}</span>
                <span v-if="project.aiBuilt" class="project__ai"><q-icon name="smart_toy" size="12px" aria-hidden="true" />Built with AI</span>
                <span v-else class="project__preai">Pre-AI build</span>
              </div>
              <h3 class="project__name">
                <a :href="project.link" target="_blank" rel="noopener" class="project__link">
                  {{ project.name }}<span class="visually-hidden"> (opens in a new tab)</span>
                </a>
              </h3>
              <p class="project__desc">{{ project.desc }}</p>
              <span class="project__cta" aria-hidden="true">View project <q-icon name="open_in_new" size="16px" /></span>
            </div>
          </article>
        </li>
      </ul>
      </template>

      <div class="section-head">
        <h2 v-reveal class="heading-sweep">More projects</h2>
        <span class="count-pill">{{ rest.length + 1 }}</span>
      </div>
      <ul class="project-grid">
        <li v-for="(project, i) in rest" :key="project.name" v-reveal="i % 3">
          <article v-tilt class="project glass-card glow-border lift">
            <div class="project__media">
              <img
                :src="`/${project.img}-600.webp`"
                :srcset="`/${project.img}-300.webp 300w, /${project.img}-600.webp 600w`"
                sizes="(max-width: 700px) 100vw, 340px"
                width="300"
                height="161"
                :alt="`Screenshot of ${project.name}`"
                loading="lazy"
                decoding="async"
              />
              <span class="project__date">{{ project.date }}</span>
            </div>
            <div class="project__body">
              <span v-if="project.aiBuilt" class="project__ai"><q-icon name="smart_toy" size="12px" aria-hidden="true" />Built with AI</span>
              <span v-else class="project__preai">Pre-AI build</span>
              <h3 class="project__name">
                <a :href="project.link" target="_blank" rel="noopener" class="project__link">
                  {{ project.name }}<span class="visually-hidden"> (opens in a new tab)</span>
                </a>
              </h3>
              <p class="project__desc">{{ project.desc }}</p>
              <span class="project__cta" aria-hidden="true">View project <q-icon name="open_in_new" size="16px" /></span>
            </div>
          </article>
        </li>
        <li v-reveal="rest.length % 3">
          <article class="project project--cta glass-card glow-border lift">
            <div class="cta__orb" aria-hidden="true"><img :src="`/${github.img}-300.webp`" alt="" width="300" height="161" loading="lazy" decoding="async" /></div>
            <div class="project__body">
              <span class="project__date project__date--inline">{{ github.date }}</span>
              <h3 class="project__name">
                <a :href="github.link" target="_blank" rel="noopener" class="project__link">
                  {{ github.name }}<span class="visually-hidden"> (opens in a new tab)</span>
                </a>
              </h3>
              <p class="project__desc">{{ github.desc }}</p>
              <span class="project__cta" aria-hidden="true">Browse GitHub <q-icon name="open_in_new" size="16px" /></span>
            </div>
          </article>
        </li>
      </ul>
    </div>
  </q-page>
</template>

<script>
import { defineComponent } from 'vue'
import PageHero from 'components/PageHero.vue'
import { projects, github } from 'src/data/projects'

export default defineComponent({
  name: 'Projects',
  components: { PageHero },
  setup () {
    const featuredGroups = [
      { title: 'New', isNew: true, items: projects.filter(p => p.isNew) },
      { title: 'Featured', isNew: false, items: projects.filter(p => p.featured && !p.isNew) }
    ].filter(g => g.items.length)
    const rest = projects.filter(p => !p.featured && !p.isNew)
    return { featuredGroups, rest, github }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

.featured-grid,
.project-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 22px;
}
.featured-grid {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr));
}
.project-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
}
.featured-grid > li,
.project-grid > li {
  display: flex;
}

.project {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 20px;
}
// the whole card is one link target (the title link stretches over it)
.project__link {
  color: inherit;
  text-decoration: none;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: 20px;
  }
  &:focus-visible {
    outline: none;
    &::after {
      outline: 2px solid var(--q-secondary);
      outline-offset: 3px;
    }
  }
}

.project__media {
  position: relative;
  aspect-ratio: 300 / 161;
  overflow: hidden;
  border-radius: 20px 20px 0 0;
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s $ease;
  }
  // soft shade so the date pill stays readable on any screenshot
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 55%, rgba(0, 0, 0, 0.45));
    z-index: 1;
    pointer-events: none;
  }
  // glare that follows the tilt (moved with transform only; clipped by the media box)
  &::after {
    content: '';
    position: absolute;
    inset: -50%;
    background: radial-gradient(circle at center, rgba(255, 255, 255, 0.28), transparent 42%);
    transform: translate3d(var(--tilt-gx, 0), var(--tilt-gy, 0), 0);
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
    z-index: 1;
  }
}
.tilt--active .project__media::after {
  opacity: 1;
}
@media (hover: hover) {
  .project:hover .project__media img {
    transform: scale(1.07);
  }
  .project:hover .project__cta {
    gap: 10px;
    color: var(--q-accent);
  }
}
.project__date {
  position: absolute;
  left: 12px;
  bottom: 12px;
  z-index: 1;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  color: #fff;
  background: rgba(0, 0, 0, 0.55);
}
.project__date--inline {
  position: static;
  align-self: flex-start;
  color: var(--q-secondary);
  background: rgba(34, 133, 246, 0.12);
}

.project__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px 18px;
}
.project__name {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.3;
  color: var(--q-accent);
}
.project__desc {
  margin: 0;
  flex: 1;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.55;
  opacity: 0.85;
}
.project__cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 800;
  color: var(--q-secondary);
  transition: gap 0.25s $ease, color 0.25s ease;
}

// Featured: image beside the text on wide screens
.project--featured {
  @media (min-width: 900px) {
    flex-direction: row;
    .project__media {
      flex: 0 0 58%;
      aspect-ratio: auto;
      min-height: 240px;
      border-radius: 20px 0 0 20px;
    }
    .project__body {
      padding: 22px;
      justify-content: center;
    }
    .project__name {
      font-size: 1.45rem;
    }
  }
}
.project__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.project__preai {
  align-self: flex-start;
  padding: 1px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--chip-grey);
  border: 1px solid currentColor;
}
.project__ai {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--q-secondary);
  border: 1px solid currentColor;
}
.project__badge--new {
  background: linear-gradient(90deg, var(--q-accent), var(--q-warning));
}
// New projects: a soft animated halo so they stand out from the rest
.project--new {
  box-shadow: 0 0 0 2px rgba(34, 133, 246, 0.55), 0 18px 48px -18px rgba(34, 133, 246, 0.65);
}
.featured-grid--new {
  margin-bottom: 8px;
}
.pre-ai-note {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 14px 0 0;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  border: 1px solid rgba(125, 125, 125, 0.35);
}
.project__badge {
  align-self: flex-start;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fff;
  background: linear-gradient(90deg, var(--q-warning), var(--q-secondary));
}

// GitHub call-to-action card
.project--cta {
  overflow: hidden;
  justify-content: flex-end;
  min-height: 300px;
}
.cta__orb {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 20px;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0.18;
    transform: scale(1.3);
    transition: transform 0.8s $ease, opacity 0.4s ease;
  }
}
@media (hover: hover) {
  .project--cta:hover .cta__orb img {
    transform: scale(1.4) rotate(-2deg);
    opacity: 0.28;
  }
}
.project--cta .project__body {
  position: relative;
}
</style>
