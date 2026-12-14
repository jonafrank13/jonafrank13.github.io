<template>
  <q-page class="flex column content-center justify-center abt-page q-py-md q-px-xl">
    <div class="content text-center" :class="$q.dark.isActive ? 'bg-primary' : ''">
      <h1 class="text-h4 full-width text-accent text-bold q-mt-sm q-mb-lg">About Jona</h1>
      <p class="text-left about-text">
        Jona Frank is a <i>fun-loving, jovial, technically sound, highly ambitious, overtly organized and very friendly</i> person.
        He thrives on cutting-edge technology and never stops learning (hence the "perpetual philomath" he calls himself).
        <span v-if="is_personal">He loves <i>food (cooking included), travel, adventure, painting, sketching, poetry, reading and serving people.</i></span>
        He is often described as the <i>textbook definition of a geek / techie</i>: a <i>voracious reader</i> who reads everything that crosses his desk,
        with a <i>penchant for digging deep into how anything and everything works.</i> In his free time you'll find him learning something
        avant-garde, tinkering with his Raspberry Pi / Arduino, dreaming up new pet projects, painting<span v-if="is_personal">, sketching, writing poetry, driving around town, or cooking delicious food and baking cakes and desserts</span><span v-else> or sketching</span>;
        that is, on top of his full-time jobs as a geek and the <i>ordained sys-admin for his family and friends</i>.
        <span v-if="is_personal">He is also a <i>trained jazz dancer and loves playing badminton.</i> Above all, he loves <i>making people happy and being the reason for their smile (as his friends describe him).</i></span>
      </p>

      <transition name="swap" mode="out-in">
        <div v-if="is_personal" key="personal" class="q-mt-sm text-left">
          <h2 v-reveal class="text-h6 text-accent q-mt-md q-mb-sm heading-sweep">His favorite quotes</h2>
          <ul class="quote-list" :class="$q.dark.isActive ? 'text-white' : 'text-primary'">
            <li v-for="(quote, i) in quotes" :key="quote" v-reveal="i"><i>{{ quote }}</i></li>
          </ul>
          <div class="marquee q-my-lg text-bold" tabindex="0" aria-label="Motto: Travel, Eat, Serve, Learn, Laugh, Love, Lose Control, Have Fun, Smartly and Wisely">
            <div class="marquee__track" aria-hidden="true">
              <span class="text-h5 marquee__item">{{ motto }}</span>
              <span class="text-h5 marquee__item">{{ motto }}</span>
            </div>
          </div>
        </div>

        <div v-else key="professional" class="text-left">
          <section class="now-card q-mt-lg" aria-labelledby="now-title">
            <h2 id="now-title" class="text-h6 text-accent q-my-none">Career at a glance</h2>
            <p class="q-mt-sm q-mb-md" :class="$q.dark.isActive ? 'text-white' : 'text-primary'">
              {{ summary }}
            </p>
            <ul class="highlight-chips">
              <li v-for="(h, i) in highlights" :key="h.text" v-reveal="i" class="chip">
                <q-icon :name="h.icon" size="18px" aria-hidden="true" class="q-mr-xs" />{{ h.text }}
              </li>
            </ul>
            <p class="figures-note">Figures as of {{ figuresAsOf }}.</p>
            <router-link to="/experience" class="text-secondary text-bold more-link">See the full story on the Experience page →</router-link>
          </section>

          <h2 v-reveal class="text-h6 text-accent q-mt-lg q-mb-sm heading-sweep">A summary of his technical acumen &amp; experience (in his own words)</h2>
          <ul class="tech-list" :class="$q.dark.isActive ? 'text-white' : 'text-primary'">
            <li v-for="(point, i) in acumen" :key="i" v-reveal="i">{{ point }}</li>
          </ul>
        </div>
      </transition>
    </div>
    <div class="q-my-md full-width flex justify-center items-center">
      <span class="text-warning q-mr-sm" aria-hidden="true">Professional</span>
      <q-toggle
        class="text-warning"
        :dark="$q.dark.isActive"
        color="secondary"
        size="lg"
        label="Personal"
        aria-label="Show the personal side of Jona"
        @update:model-value="vibrate"
        v-model="is_personal"
      />
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref } from 'vue'
import { utils } from 'src/mixins/utils'
import { summary, careerHighlights as highlights } from 'src/data/profile'
import { figuresAsOf } from 'src/data/experience'

export default defineComponent({
  name: 'About',

  mixins: [utils],

  setup () {
    const is_personal = ref(false)

    const quotes = [
      'Talent without tenacity is like a seed without water.',
      'You are always one decision away from a completely different life.',
      'You must learn from the mistakes of others. You will never live long enough to make them all yourself.',
      'Jack of all trades, master of none, though oftentimes better than master of one.'
    ]

    const motto = 'Travel 🛫 Eat 🍜 Serve 🙏🏻 Learn 📚 Laugh 😆 Love 🥰 Lose Control 🤪 Have Fun 🥳 Smartly 🤓 & Wisely 😎 ·'

    const acumen = [
      'Highly trained, with deep expertise in all things JavaScript, Node, frontend, middleware, frontend architecture and web development (foraying into micro-frontend architectures, IoT and chatbots with Dialogflow).',
      'Well versed in application architecture, design and full-stack development, with primary focus and expertise in JavaScript (Node) stacks and a secondary focus on Java and Python stacks.',
      'Architected and delivered multiple highly available, resilient, fault-tolerant products and applications using load balancers, caches (Redis), CDNs (Cloudflare), queues (SQS, Kafka, RabbitMQ), databases (Postgres, Firebase, MongoDB) and microservices.',
      'Developed, architected and shipped a couple of apps whose microservice backends / middleware scale elastically, built on service orchestration and service choreography.',
      'Worked with both microservice and monolithic (enterprise) architectures, with basic knowledge of scaling systems vertically and horizontally; built products on cloud-native architectures, n-tier web applications, batch systems, message / event-driven systems, IAM, OAuth 2.0 solutions and more.',
      'Set up high-velocity runways for applications with a continuous-delivery model and SOPs, using project-management models such as Agile, Scrum, XP and Waterfall.',
      'Deployed solutions to the cloud with AWS products such as EC2, VPC, SQS and load balancers.',
      'Working with startups let me wear multiple hats and gain experience in Product Management and Software Architect roles too. Personally, I prefer frontend architecture and development, because I can see my work on screen, and I have polished my skills to deliver pixel-perfect UI and UX for users.',
      'Expert in problem solving, workaround development, communication and presentation.',
      'Fully self-sufficient: I can ship an application from scratch as an individual contributor (IC) or lead a team to the same goal; my career path has given me this dual proficiency.',
      'A proven record in people management, with excellent feedback from the people I have worked with and led; a strong proponent of servant leadership and tribe leadership.',
      'Exploring and working with Web 3.0 technology: DApps, DeFi, Solidity, decentralized databases, IPFS, IPNS, smart contracts and more.',
      'Career goals: in the short term, a technical product manager / engineering manager role (owning products and features); in the long term, CTO.'
    ]

    return { is_personal, quotes, motto, highlights, acumen, summary, figuresAsOf }
  }
})
</script>

<style lang="scss" scoped>
.content {
  border: 1px solid;
  border-radius: 10px;
  padding: 25px;
  color: var(--q-warning);
  font-weight: bold;
  font-size: 14px;
  max-width: 980px;
  margin: 0 auto;
  i {
    color: var(--q-secondary);
    font-size: 15px;
  }
}
.about-text {
  line-height: 1.75;
}
.tech-list,
.quote-list {
  margin-top: 0;
  padding-left: 18px;
  li {
    margin: 8px 0;
    line-height: 1.6;
  }
}
.quote-list {
  list-style: '◉  ';
}
.now-card {
  border: 1px solid rgba(125, 125, 125, 0.35);
  border-radius: 12px;
  padding: 16px 18px;
}
.highlight-chips {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba($secondary, 0.5);
  background: rgba($secondary, 0.12);
  color: var(--chip-blue);
  font-size: 13px;
  font-weight: 700;
}
.figures-note {
  margin: 10px 0 6px;
  font-size: 0.8rem;
  font-style: italic;
  color: var(--chip-grey);
}
.more-link {
  text-decoration: none;
  display: inline-block;
  transition: transform 0.2s ease;
  &:hover,
  &:focus-visible {
    transform: translate3d(4px, 0, 0);
  }
}

// Replaces the deprecated <marquee>: a transform-only loop that pauses on
// hover/focus and stays still for "reduce motion" (handled globally).
.marquee {
  overflow: hidden;
  border-radius: 8px;
  &:hover .marquee__track,
  &:focus .marquee__track {
    animation-play-state: paused;
  }
}
.marquee__track {
  display: flex;
  width: max-content;
  animation: marquee 22s linear infinite;
}
.marquee__item {
  padding-right: 2rem;
  white-space: nowrap;
}
@keyframes marquee {
  to { transform: translate3d(-50%, 0, 0); }
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.swap-enter-from,
.swap-leave-to {
  opacity: 0;
  transform: translate3d(0, 10px, 0);
}
</style>
