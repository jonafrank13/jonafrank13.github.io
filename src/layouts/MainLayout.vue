<template>
  <q-layout view="lHh Lpr lFf" :class="$q.dark.isActive ? 'bg-background' : ''">
    <a class="skip-link" href="#main-content" @click.prevent="focusMain">Skip to content</a>
    <div ref="progressBar" class="scroll-progress" aria-hidden="true"></div>

    <q-drawer
      v-model="leftDrawerOpen"
      :width="280"
      :breakpoint="500"
      :class="$q.dark.isActive ? 'flex row bg-primary' : 'flex row'"
    >
      <div class="drawer-scroll">
        <q-item-label
          header
          class="text-grey-8 q-pb-none drawer-header"
          :class="$q.dark.isActive ? 'bg-primary' : 'bg-white'"
        >
          <img
            class="menu-img"
            src="/jona-200.webp"
            width="100"
            height="100"
            alt="Portrait of Jona Frank"
            decoding="async"
          />
          <div class="text-center text-bold text-secondary q-mt-md full-width text-h5">Jona Frank S</div>
          <div class="text-center full-width text-caption text-bold text-accent q-mt-xs">{{ headline }}</div>
          <div class="text-center full-width" :class="$q.dark.isActive ? 'text-white' : 'text-primary'" style="font-size: 12px">Perpetual Philomath <br> Perennially Sanguine</div>
          <div class="text-center full-width q-py-xs">
            <type-writer
              :text="roles"
              :repeat="Infinity"
              :pre-type-delay="70"
              :type-delay="70"
              :pre-erase-delay="2000"
              :erase-delay="30"
            />
          </div>
        </q-item-label>
        <nav aria-label="Main">
          <q-list>
            <EssentialLink
              v-for="link in essentialLinks"
              :key="link.title"
              v-bind="link"
            />
          </q-list>
        </nav>
        <q-list>
          <q-item>
            <q-toggle
              :model-value="$q.dark.isActive"
              checked-icon="nights_stay"
              color="black"
              keep-color
              class="text-accent toggle-btn"
              unchecked-icon="wb_sunny"
              :label="$q.dark.isActive ? 'Dark Mode' : 'Light Mode'"
              @update:model-value="handlePallet"
            />
          </q-item>
          <q-item>
            <q-btn
              outline
              class="full-width"
              color="warning"
              @click="$q.fullscreen.toggle()"
              :icon="$q.fullscreen.isActive ? 'fullscreen_exit' : 'fullscreen'"
              :label="$q.fullscreen.isActive ? 'Exit Fullscreen' : 'Go Fullscreen'"
            />
          </q-item>
        </q-list>
      </div>
      <div class="full-width flex column justify-end">
        <footer-link />
        <!-- DO NOT REMOVE THIS LINE -->
        <div style="border-top: 0.5px solid white" class="text-center text-caption text-weight-thin">Made by - <a class="text-warning" href="https://jonafrank13.github.io/">Jona Frank</a> - Dec 2026</div>
        <!-- DO NOT REMOVE THIS LINE -->
      </div>
    </q-drawer>

    <q-page-container class="relative-position">
      <q-btn
        flat
        dense
        round
        icon="menu"
        color="secondary"
        :aria-label="leftDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'"
        :aria-expanded="leftDrawerOpen ? 'true' : 'false'"
        class="fixed-top-left animated infinite slow txt-shadow menu-btn"
        :class="menuClicked ? '' : 'heartBeat'"
        size="lg"
        @click="handleMenuClick"
      />
      <div id="main-content" ref="mainEl" tabindex="-1" class="main-content">
        <router-view v-slot="{ Component, route }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </div>
      <transition
        name="transitions"
        enter-active-class="animated slideInUp"
        leave-active-class="animated slideOutDown"
        mode="out-in"
      >
        <q-page-sticky v-if="showScrollTop" position="bottom-right" :offset="[15, 15]">
          <q-btn fab-mini icon="keyboard_arrow_up" aria-label="Back to top" @click="scrollToTop" color="warning" />
        </q-page-sticky>
      </transition>
      <q-page-sticky v-if="isSpeechAvailable" position="bottom-left" :offset="[15, 15]">
        <q-btn
          fab-mini
          ripple
          icon="mic"
          class="animated infinite slow"
          :class="speaking ? 'heartBeat' : ''"
          aria-label="Navigate by voice"
          @click="speech();vibrate();"
          color="accent"
        >
          <q-tooltip class="bg-secondary">Speak!</q-tooltip>
        </q-btn>
      </q-page-sticky>
      <q-dialog v-model="speaking" aria-labelledby="voice-dialog-title">
        <q-card>
          <q-card-section class="text-center text-bold text-italic text-accent">
            <h2 id="voice-dialog-title" class="text-h5 q-my-sm" aria-live="polite">{{ currentCommand || 'Listening…' }}</h2>
          </q-card-section>
          <SineWave />
          <q-card-section class="text-center text-bold text-italic text-secondary">
            <p>Try saying a section name, like experience or about...</p>
            <p>or try saying github...</p>
            <p>or try saying set to dark/light mode...</p>
          </q-card-section>
        </q-card>
      </q-dialog>
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, nextTick, onMounted, onBeforeUnmount, getCurrentInstance } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import TypeWriter from 'components/TypeWriter.vue'
import { utils } from 'src/mixins/utils'
import FooterLink from 'components/FooterLink.vue'
import EssentialLink from 'components/EssentialLink.vue'
import { roles, headline } from 'src/data/profile'

const SPEECH_TIMEOUT = 2500
const SCROLL_TOP_THRESHOLD = 200

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default defineComponent({
  name: 'MainLayout',

  components: {
    EssentialLink,
    FooterLink,
    TypeWriter,
    // only needed once the voice dialog opens
    SineWave: defineAsyncComponent(() => import(/* webpackChunkName: "sine-wave" */ 'components/SineWave.vue'))
  },

  mixins: [utils],

  setup () {
    const $q = useQuasar()
    const router = useRouter()
    const instance = getCurrentInstance()

    const leftDrawerOpen = ref(false)
    const menuClicked = ref(false)
    const isSpeechAvailable = ref(false)
    const speaking = ref(false)
    const currentCommand = ref('')
    const showScrollTop = ref(false)
    const progressBar = ref(null)
    const mainEl = ref(null)

    const essentialLinks = [
      { title: 'Home', caption: 'Home Page', icon: 'home', link: '/' },
      { title: 'About', caption: 'Who is this guy?', icon: 'face', link: '/about' },
      { title: 'Skills', caption: 'My skillset', icon: 'build', link: '/skills' },
      { title: 'Experience', caption: 'Summary of my work experience', icon: 'work', link: '/experience' },
      { title: 'Projects', caption: 'Some cool side projects I have worked on', icon: 'assignment', link: '/projects' },
      { title: 'Education', caption: 'My education & Certification details', icon: 'school', link: '/education' },
      { title: 'About You', caption: "Let's see what i know", icon: 'blur_on', link: '/you' },
      { title: 'Contact Details', caption: 'My contact details', icon: 'contact_phone', link: '/contact' }
    ]

    function setDark (value) {
      const apply = () => {
        $q.dark.set(value)
        localStorage.setItem('dark', $q.dark.isActive)
      }
      // Cross-fade the theme change where the View Transitions API exists
      if (document.startViewTransition && !prefersReducedMotion()) {
        document.startViewTransition(async () => {
          apply()
          await nextTick()
        })
      } else {
        apply()
      }
    }

    function handlePallet () {
      setDark(!$q.dark.isActive)
    }

    // --- scroll: progress bar + back-to-top, at most one update per frame ---
    let scrollFrame = 0
    function updateScroll () {
      scrollFrame = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const y = window.scrollY
      if (progressBar.value) {
        progressBar.value.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
      }
      const show = y > SCROLL_TOP_THRESHOLD
      if (show !== showScrollTop.value) showScrollTop.value = show
    }
    function onScroll () {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll)
    }

    function scrollToTop () {
      instance.proxy.vibrate()
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    }

    function focusMain () {
      if (mainEl.value) mainEl.value.focus()
    }

    function handleMenuClick () {
      instance.proxy.vibrate()
      leftDrawerOpen.value = !leftDrawerOpen.value
      menuClicked.value = true
    }

    // --- voice navigation ---
    let recognition = null

    function setupRecognition () {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognition = new SpeechRecognition()
      recognition.interimResults = true

      // Listeners are added once; they used to be re-added on every mic press,
      // which ran each command several times.
      recognition.addEventListener('speechend', () => {
        setTimeout(() => { speaking.value = false }, SPEECH_TIMEOUT)
      })

      recognition.addEventListener('result', event => {
        const text = Array.from(event.results).map(result => result[0]).map(result => result.transcript).join('')
        currentCommand.value = text
      })

      recognition.addEventListener('error', event => {
        console.error('Speech recognition error detected: ' + event.error)
        speaking.value = false
        isSpeechAvailable.value = false
        $q.notify({
          type: 'negative',
          message: 'Sorry, permission to record voice was denied :('
        })
      })

      recognition.addEventListener('end', () => {
        setTimeout(() => {
          const parseText = currentCommand.value
          parseText && parseCommand(parseText)
          currentCommand.value = ''
        }, SPEECH_TIMEOUT)
      })
    }

    function speech () {
      if (!recognition) setupRecognition()
      recognition.lang = window.navigator.language
      speaking.value = true
      try {
        recognition.start()
      } catch (e) {
        // already listening
      }
    }

    function parseCommand (command) {
      const commandMapper = {
        home: ['home'],
        about: ['about'],
        skills: ['skills', 'know', 'what'],
        experience: ['experience', 'profession', 'work'],
        projects: ['projects', 'free', 'hobby', 'show'],
        education: ['education', 'school', 'college', 'certificates', 'certificate'],
        contact: ['contact', 'stay', 'connect', 'location'],
        you: ['you', 'me', 'f***', 'sucks', 'idiot', 'stupid', 'dumb'],
        linkedIn: ['linkedin'],
        facebook: ['facebook'],
        twitter: ['twitter'],
        instagram: ['instagram'],
        github: ['github'],
        darkMode: ['dark'],
        lightMode: ['light'],
        fullScreenMode: ['full', 'screen'],
        smallScreenMode: ['small', 'revert', 'resize']
      }

      const pathMapper = {
        home: '/',
        about: '/about',
        skills: '/skills',
        experience: '/experience',
        projects: '/projects',
        education: '/education',
        you: '/you',
        contact: '/contact'
      }

      const linkMapper = {
        // was misspelled "lindedIn", so saying "linkedin" never worked
        linkedIn: 'https://www.linkedin.com/in/jonafrank13',
        facebook: 'https://www.facebook.com/jonafrank139',
        twitter: 'https://x.com/knarfjona',
        instagram: 'https://www.instagram.com/jonafrank139/',
        github: 'https://github.com/jonafrank13'
      }

      let recognizedCommand = ''
      Object.entries(commandMapper).forEach(([key, commandKeyArray]) => {
        if (commandKeyArray.some(v => command.toLowerCase().includes(v)) && !recognizedCommand) {
          recognizedCommand = key
        }
      })

      if (recognizedCommand) {
        if (pathMapper[recognizedCommand]) {
          router.push(pathMapper[recognizedCommand]).catch(err => {
            console.warn(err)
          })
        } else if (linkMapper[recognizedCommand]) {
          location.href = linkMapper[recognizedCommand]
        } else if (recognizedCommand === 'darkMode') {
          setDark(true)
        } else if (recognizedCommand === 'lightMode') {
          setDark(false)
        } else if (recognizedCommand === 'fullScreenMode') {
          $q.fullscreen.request().then(() => {
            console.info('fullscreen enabled')
          }).catch(err => {
            console.warn('error going fullscreen', err)
          })
        } else if (recognizedCommand === 'smallScreenMode') {
          $q.fullscreen.exit().then(() => {
            console.info('fullscreen disabled')
          }).catch(err => {
            console.warn('error exiting fullscreen', err)
          })
        }
      } else {
        $q.notify({
          type: 'warning',
          message: "Sorry, I couldn't understand your command"
        })
      }
    }

    onMounted(() => {
      if (localStorage.getItem('dark') === null) {
        localStorage.setItem('dark', true)
      }
      $q.dark.set(localStorage.getItem('dark') === 'true')
      // the pre-boot background from index.html is no longer needed
      document.documentElement.style.background = ''
      document.documentElement.style.colorScheme = ''
      isSpeechAvailable.value = !!(window.SpeechRecognition || window.webkitSpeechRecognition)
      window.addEventListener('scroll', onScroll, { passive: true })
      updateScroll()
    })

    onBeforeUnmount(() => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(scrollFrame)
    })

    return {
      leftDrawerOpen,
      menuClicked,
      isSpeechAvailable,
      speaking,
      currentCommand,
      showScrollTop,
      progressBar,
      mainEl,
      roles,
      headline,
      essentialLinks,
      handlePallet,
      handleMenuClick,
      scrollToTop,
      focusMain,
      speech
    }
  }
})
</script>

<style lang="scss" scoped>
.drawer-scroll {
  flex: 1 1 auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
.drawer-header {
  position: sticky;
  top: 0;
  z-index: 9;
}
.menu-img {
  display: block;
  height: 100px;
  width: 100px;
  margin: 20px auto 0;
  object-fit: cover;
  border-radius: 50%;
  border: 2px solid white;
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  &:hover {
    transform: rotate(-6deg) scale(1.05);
  }
}
.menu-btn {
  z-index: 10;
  padding-left: inherit;
}
.main-content {
  display: block;
  &:focus {
    outline: none;
  }
}
.toggle-btn {
  :deep(.q-toggle__inner) {
    position: relative;
    left: -12px;
  }
  :deep(.q-toggle__label) {
    font-weight: bold;
  }
}
</style>
