<template>
  <q-page class="flex column flex-center content-center front-page q-pa-sm">
    <div class="hero">
      <div class="img-container">
        <div class="img-glow" aria-hidden="true"></div>
        <div class="img-box">
          <img
            class="hero-img"
            src="/JONA-640.webp"
            srcset="/JONA-320.webp 320w, /JONA-640.webp 640w"
            sizes="276px"
            width="640"
            height="640"
            alt="Jona Frank smiling"
            fetchpriority="high"
            decoding="async"
          />
        </div>
      </div>
    </div>
    <p class="text-secondary text-h6 text-bold text-center q-mb-none q-mt-lg txt-shadow intro intro--1">Howdy from</p>
    <h1 class="text-h4 text-center text-bold q-my-none intro intro--2">
      <span class="text-accent" aria-hidden="true">___ </span><span class="gradient-text name">Jona Frank</span><span class="text-accent" aria-hidden="true"> ___</span>
    </h1>
    <p class="text-secondary text-h6 text-bold text-center q-my-sm intro intro--3">I am a
      <type-writer
        :text="roles"
        :repeat="Infinity"
        :pre-type-delay="70"
        :type-delay="70"
        :pre-erase-delay="2000"
        :erase-delay="30"
      />
    </p>
    <p class="tagline text-center q-mb-md intro intro--4" :class="$q.dark.isActive ? 'text-grey-4' : 'text-grey-9'">
      <strong class="text-accent">{{ headline }}</strong> · {{ tagline }}
    </p>
    <div class="intro intro--5"><footer-link /></div>
    <q-page-sticky position="bottom-right" :offset="[15, 15]">
      <q-fab ripple color="secondary" padding="sm" icon="add_link" direction="left" label="More actions" hide-label @click="vibrate();">
        <q-fab-action type="button" padding="sm" color="accent" @click="vibrate();buyMeCoffee();" icon="payments" aria-label="Buy me a coffee">
          <q-tooltip>Buy me coffee</q-tooltip>
        </q-fab-action>
        <q-fab-action v-if="canShare" type="button" padding="sm" color="warning" @click="vibrate();sharePage()" icon="ios_share" aria-label="Share this page">
          <q-tooltip>Share</q-tooltip>
        </q-fab-action>
      </q-fab>
    </q-page-sticky>
    <q-dialog v-model="payModel" persistent aria-labelledby="coffee-title">
      <q-card style="min-width: 350px">
        <q-toolbar>
          <q-avatar :text-color="$q.dark.isActive ? 'white' : 'primary'" icon="emoji_food_beverage" aria-hidden="true" />
          <q-toolbar-title id="coffee-title">Buy me coffee!</q-toolbar-title>
          <q-btn flat round dense icon="close" aria-label="Close" v-close-popup />
        </q-toolbar>
        <q-card-section>
          <p class="text-center text-accent">Click to open the link via an app</p>
          <a title="Click to open the link via an app" :href="upiLink" target="_blank" rel="noopener">
            <img
              class="qr-code"
              width="200"
              height="200"
              alt="UPI payment QR code"
              :src="`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}&color=5dc855&bgcolor=1a2936`"
            />
          </a>
          <a class="text-warning ellipsis q-my-md q-mx-auto" target="_blank" rel="noopener" title="Click to open the link via an app" :style="{ maxWidth: '200px', display: 'block' }" :href="upiLink">{{upiLink}}</a>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <p class="text-center">Scan the QR code to pay via UPI (India Only)</p>
          <q-input rounded outlined v-model="amount" label="Amount" debounce="500" color="accent" mask="#.##" fill-mask="0" reverse-fill-mask prefix="₹">
            <template v-slot:append>
              <q-avatar text-color="white" icon="payment" aria-hidden="true"></q-avatar>
            </template>
          </q-input>
          <q-input class="q-mt-md" label="Note" debounce="500" rounded outlined v-model="note" color="accent">
            <template v-slot:append>
              <q-avatar text-color="white" icon="notes" aria-hidden="true"></q-avatar>
            </template>
          </q-input>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import TypeWriter from 'components/TypeWriter.vue'
import FooterLink from 'components/FooterLink.vue'
import { utils } from 'src/mixins/utils'
import { roles, headline, tagline } from 'src/data/profile'

export default defineComponent({
  name: 'PageIndex',

  components: {
    TypeWriter,
    FooterLink
  },

  mixins: [utils],

  setup () {
    const canShare = !!window.navigator.share
    const payModel = ref(false)
    const amount = ref('50.00')
    const note = ref('Enjoy your Coffee!')

    const upiLink = computed(() => {
      return `upi://pay?pa=jona.mailbox@okhdfcbank&pn=jona%20frank&am=${amount.value}&tn=${note.value}&cu=INR`
    })

    function sharePage () {
      navigator.share({
        title: 'Jona Frank',
        text: 'Check out my portfolio',
        url: 'https://jonafrank13.github.io/'
      })
        .then(() => console.log('Successful share'))
        .catch((error) => console.log('Error sharing', error))
    }

    function buyMeCoffee () {
      payModel.value = true
    }

    return {
      roles,
      headline,
      tagline,
      canShare,
      payModel,
      amount,
      note,
      upiLink,
      sharePage,
      buyMeCoffee
    }
  }
})
</script>

<style lang="scss" scoped>
.front-page {
  position: relative;
  overflow: hidden;
}
.hero {
  padding: 32px;
}
.img-container {
  height: 200px;
  width: 200px;
  position: relative;
  border: 5px solid white;
  border-radius: 15%;
  margin: auto;
  isolation: isolate;
  animation: mould 5s linear infinite;
}
// Rainbow glow: a blurred conic gradient that is rasterised once and then only
// rotated (a compositor-only animation), instead of animating background-position
// on two blurred layers, which repainted them every frame.
.img-glow {
  position: absolute;
  inset: -12px;
  z-index: -1;
  border-radius: 30%;
  background: conic-gradient(#fb0094, #0000ff, #00ff00, #ffff00, #ff0000, #fb0094);
  filter: blur(40px);
  opacity: 0.85;
  will-change: transform;
  animation: spin 12s linear infinite;
}
.img-box {
  height: 200px;
  width: 200px;
  position: relative;
  overflow: hidden;
  border-radius: 20%;
  border: 5px solid white;
  background-color: #eff1ea;
  transform: rotate(45deg);
  animation: mould 5s linear infinite;
  box-shadow: -5px 5px 50px 0px rgba(0, 0, 0, 0.8);
}
.hero-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: rotate(-45deg) scale(1.38) translate3d(8px, 5px, 0);
}
.qr-code {
  display: block;
  margin: 0 auto;
  max-width: 200px;
  border-radius: 8px;
}
.tagline {
  max-width: 560px;
  font-size: 15px;
  line-height: 1.5;
}

// .intro / .intro--N (staggered entrance) live in css/app.scss

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes mould {
  0% { border-radius: 0; }
  25% { border-radius: 10%; }
  50% { border-radius: 20%; }
  75% { border-radius: 10%; }
  100% { border-radius: 0; }
}
</style>
