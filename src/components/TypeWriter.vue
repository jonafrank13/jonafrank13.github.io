<template>
  <span class="typewriter">
    <!-- Screen readers get the whole list once instead of every keystroke -->
    <span class="visually-hidden">{{ texts.join(', ') }}</span>
    <span class="typed-text" aria-hidden="true">{{ displayText }}</span>
    <span class="caret" :class="{ blink: !isTyping }" aria-hidden="true">|</span>
  </span>
</template>

<script>
import { defineComponent, ref, onMounted, onBeforeUnmount } from 'vue'

export default defineComponent({
  name: 'TypeWriter',
  props: {
    text: {
      type: [Array, String],
      required: true
    },
    typeDelay: {
      type: Number,
      default: 70
    },
    eraseDelay: {
      type: Number,
      default: 30
    },
    preTypeDelay: {
      type: Number,
      default: 70
    },
    preEraseDelay: {
      type: Number,
      default: 2000
    },
    repeat: {
      type: Number,
      default: Infinity
    }
  },
  setup (props) {
    const displayText = ref('')
    const isTyping = ref(false)
    let timeoutId = null
    let currentIndex = 0
    let repeatCount = 0

    const texts = Array.isArray(props.text) ? props.text : [props.text]

    function typeText (text, charIndex, callback) {
      if (charIndex <= text.length) {
        isTyping.value = true
        displayText.value = text.substring(0, charIndex)
        timeoutId = setTimeout(() => {
          typeText(text, charIndex + 1, callback)
        }, props.typeDelay)
      } else {
        isTyping.value = false
        timeoutId = setTimeout(callback, props.preEraseDelay)
      }
    }

    function eraseText (text, charIndex, callback) {
      if (charIndex >= 0) {
        isTyping.value = true
        displayText.value = text.substring(0, charIndex)
        timeoutId = setTimeout(() => {
          eraseText(text, charIndex - 1, callback)
        }, props.eraseDelay)
      } else {
        isTyping.value = false
        timeoutId = setTimeout(callback, props.preTypeDelay)
      }
    }

    function next () {
      currentIndex++
      if (currentIndex >= texts.length) repeatCount++
      return props.repeat === Infinity || repeatCount < props.repeat
    }

    function cycle () {
      const text = texts[currentIndex % texts.length]
      typeText(text, 0, () => {
        eraseText(text, text.length, () => {
          if (next()) cycle()
        })
      })
    }

    // Reduced motion: swap whole words on a slow timer instead of typing
    function cycleStatic () {
      displayText.value = texts[currentIndex % texts.length]
      timeoutId = setTimeout(() => {
        if (next()) cycleStatic()
      }, props.preEraseDelay + 1000)
    }

    onMounted(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      timeoutId = setTimeout(reduced ? cycleStatic : cycle, props.preTypeDelay)
    })

    onBeforeUnmount(() => {
      if (timeoutId) clearTimeout(timeoutId)
    })

    return { displayText, isTyping, texts }
  }
})
</script>

<style lang="scss" scoped>
.typewriter {
  display: inline;
}
.typed-text {
  color: var(--q-warning);
  word-break: break-word;
}
.caret {
  color: var(--q-secondary);
  font-weight: 100;
  animation: none;
}
.caret.blink {
  animation: blink 0.7s step-end infinite;
}
@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
</style>
