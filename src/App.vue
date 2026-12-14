<template>
  <router-view />
  <custom-cursor
    v-if="showCustomCursor"
    :targets="['img', 'a', 'button', 'i', 'svg']"
    :circle-color="'#5dc855'"
    :circle-color-hover="'#fff'"
    :dot-color="'#ed3833'"
    :dot-color-hover="'#5dc855'"
    :hover-size="1.8"
  />
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

export default defineComponent({
  name: 'App',
  components: {
    // loaded after first paint; it is decorative
    CustomCursor: defineAsyncComponent(() => import(/* webpackChunkName: "cursor" */ 'components/CustomCursor.vue'))
  },
  setup () {
    const $q = useQuasar()
    const showCustomCursor = ref(false)

    onMounted(() => {
      // Desktop with a real mouse, and only if the visitor hasn't asked for less motion
      showCustomCursor.value = $q.platform.is.desktop &&
        window.matchMedia('(pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    })

    return { showCustomCursor }
  }
})
</script>
