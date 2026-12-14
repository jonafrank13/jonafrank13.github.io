<template>
  <q-page class="contact-page">
    <page-hero
      eyebrow="Say hello"
      title="Let's talk"
      subtitle="Call, email or WhatsApp me, or find me on the networks below."
    >
      <p class="status" :class="$q.dark.isActive ? 'text-grey-4' : 'text-grey-8'">
        <span class="status__dot" aria-hidden="true"></span>
        It's <strong>{{ localTime }}</strong> in Chennai right now
        <span class="status__tz">(IST, UTC+5:30)</span>
      </p>
    </page-hero>

    <div class="page-wrap">
      <ul class="channel-grid">
        <li v-for="(c, i) in channels" :key="c.label" v-reveal="i">
          <div class="channel glass-card glow-border lift" :class="`channel--${c.key}`">
            <span class="channel__icon" aria-hidden="true">
              <img :src="c.icon" alt="" width="48" height="48" />
            </span>
            <h2 class="channel__label">{{ c.label }}</h2>
            <p class="channel__value">{{ c.value }}</p>
            <div class="channel__actions">
              <a :href="c.href" :target="c.external ? '_blank' : null" :rel="c.external ? 'noopener' : null" class="channel__primary" :aria-label="c.ariaLabel">
                {{ c.action }} <q-icon name="open_in_new" size="15px" aria-hidden="true" />
              </a>
              <button
                v-if="c.copy"
                type="button"
                class="channel__copy"
                :aria-label="`Copy ${c.label.toLowerCase()}: ${c.copy}`"
                @click="copy(c)"
              >
                <q-icon :name="copied === c.key ? 'verified' : 'notes'" size="15px" aria-hidden="true" />
                {{ copied === c.key ? 'Copied!' : 'Copy' }}
              </button>
            </div>
          </div>
        </li>
      </ul>
      <p class="visually-hidden" aria-live="polite">{{ copied ? 'Copied to clipboard' : '' }}</p>

      <section class="socials glass-card" aria-labelledby="social-title">
        <h2 id="social-title" class="socials__title">Find me online</h2>
        <footer-link />
      </section>

      <section aria-labelledby="map-title">
        <div class="section-head">
          <h2 id="map-title" v-reveal class="heading-sweep">Location</h2>
          <span class="count-pill"><q-icon name="place" size="14px" aria-hidden="true" class="q-mr-xs" />Chennai, Tamil Nadu, India</span>
        </div>
        <div v-reveal class="map-card glass-card">
          <iframe
            title="Map of Chennai, Tamil Nadu, where Jona is based"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d248756.11675362405!2d80.06892549968006!3d13.047487786186098!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5265ea4f7d3361%3A0x6e61a70b6863d433!2sChennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1586931981610!5m2!1sen!2sin"
            width="600"
            height="450"
            class="map"
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            allowfullscreen
          ></iframe>
        </div>
      </section>
    </div>
  </q-page>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'
import FooterLink from 'components/FooterLink.vue'
import PageHero from 'components/PageHero.vue'

export default defineComponent({
  name: 'Contact',
  components: { FooterLink, PageHero },
  setup () {
    const channels = [
      {
        key: 'phone',
        label: 'Mobile',
        value: '+91 94455 44689',
        action: 'Call',
        ariaLabel: 'Call Jona on +91 94455 44689',
        href: 'tel:+91-9445544689',
        icon: '/icons/call-96.webp',
        copy: '+91 94455 44689'
      },
      {
        key: 'mail',
        label: 'E-Mail',
        value: 'jona.mailbox@gmail.com',
        action: 'Send an email',
        ariaLabel: 'Send an email to Jona at jona.mailbox@gmail.com',
        href: 'mailto:jona.mailbox@gmail.com?subject=Hello Jona&body=Your website took me here!%0D%0DI would like to...',
        icon: '/icons/mail-96.webp',
        copy: 'jona.mailbox@gmail.com'
      },
      {
        key: 'whatsapp',
        label: 'Whatsapp',
        value: 'Chat with me on WhatsApp',
        action: 'Open WhatsApp',
        ariaLabel: 'Open WhatsApp to message Jona (opens in a new tab)',
        href: 'https://api.whatsapp.com/send?phone=919445544689&text=Hello%20Jona',
        icon: '/icons/whatsapp-96.webp',
        external: true
      }
    ]

    // Copy to clipboard (user-initiated, so no permission prompt)
    const copied = ref('')
    let copiedTimer = 0
    async function copy (c) {
      try {
        await navigator.clipboard.writeText(c.copy)
        copied.value = c.key
        clearTimeout(copiedTimer)
        copiedTimer = setTimeout(() => { copied.value = '' }, 1800)
      } catch (e) {
        window.location.href = c.href
      }
    }

    // Jona's local time, refreshed every 30 seconds
    const fmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' })
    const localTime = ref(fmt.format(new Date()))
    let clock = 0
    onMounted(() => {
      clock = setInterval(() => { localTime.value = fmt.format(new Date()) }, 30000)
    })
    onBeforeUnmount(() => {
      clearInterval(clock)
      clearTimeout(copiedTimer)
    })

    return { channels, copied, copy, localTime }
  }
})
</script>

<style lang="scss" scoped>
$ease: cubic-bezier(0.22, 1, 0.36, 1);

.status {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin: 0;
  padding: 6px 14px;
  border-radius: 999px;
  font-weight: 700;
  background: rgba(125, 125, 125, 0.12);
}
.status__tz {
  opacity: 0.7;
  font-size: 0.85em;
}
.status__dot {
  position: relative;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #22c55e;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: #22c55e;
    animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
  }
}
@keyframes ping {
  75%, 100% { transform: scale(2.6); opacity: 0; }
}

.channel-grid {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  gap: 18px;
}
.channel-grid > li {
  display: flex;
}
.channel {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 26px 20px 22px;
  border-radius: 22px;
}
.channel__icon {
  display: grid;
  place-items: center;
  width: 72px;
  height: 72px;
  border-radius: 22px;
  margin-bottom: 12px;
  background: rgba(125, 125, 125, 0.12);
  animation: bob 3.2s ease-in-out infinite;
  img {
    width: 40px;
    height: 40px;
    transition: transform 0.35s $ease;
  }
}
.channel--mail .channel__icon { animation-delay: 0.4s; }
.channel--whatsapp .channel__icon { animation-delay: 0.8s; }
@keyframes bob {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -6px, 0); }
}
@media (hover: hover) {
  .channel:hover .channel__icon img {
    transform: scale(1.15) rotate(-8deg);
  }
}
.channel__label {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--q-accent);
}
.channel__value {
  margin: 4px 0 16px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
.channel__actions {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.channel__primary,
.channel__copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  font: inherit;
  font-size: 13.5px;
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.2s $ease, background-color 0.2s ease;
  &:hover {
    transform: translate3d(0, -2px, 0);
  }
}
.channel__primary {
  color: #fff;
  background: linear-gradient(90deg, var(--q-secondary), var(--q-accent));
  border: 0;
}
.channel__copy {
  color: inherit;
  background: transparent;
  border: 1px solid rgba(125, 125, 125, 0.45);
}

.socials {
  margin-top: 22px;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.socials__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--q-accent);
}

.map-card {
  overflow: hidden;
  border-radius: 22px;
  padding: 6px;
}
.map {
  display: block;
  width: 100%;
  height: 420px;
  border: 0;
  border-radius: 18px;
}
@media (max-width: 600px) {
  .map {
    height: 320px;
  }
}
</style>
