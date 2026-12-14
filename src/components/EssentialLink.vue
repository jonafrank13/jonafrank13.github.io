<template>
  <q-item
    clickable
    :to="link"
    exact
    active-class="highlight"
    class="q-py-md nav-link"
    @click="vibrate"
  >
    <q-item-section v-if="icon" avatar>
      <q-icon :name="icon" color="warning" class="nav-link__icon" aria-hidden="true" />
    </q-item-section>
    <q-item-section>
      <q-item-label class="text-accent text-bold">{{ title }}</q-item-label>
      <q-item-label :class="$q.dark.isActive ? 'text-white' : 'text-primary'" caption>
        {{ caption }}
      </q-item-label>
    </q-item-section>
  </q-item>
</template>

<script>
import { defineComponent } from 'vue'
import { utils } from 'src/mixins/utils'

export default defineComponent({
  name: 'EssentialLink',

  mixins: [utils],

  props: {
    title: {
      type: String,
      required: true
    },
    caption: {
      type: String,
      default: ''
    },
    link: {
      type: String,
      default: '#'
    },
    icon: {
      type: String,
      default: ''
    }
  }
})
</script>

<style lang="scss" scoped>
.highlight {
  background: rgba($secondary, 0.4);
  pointer-events: none;
}
.nav-link__icon {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.nav-link:hover .nav-link__icon,
.nav-link:focus-visible .nav-link__icon {
  transform: translate3d(4px, 0, 0) scale(1.12);
}
</style>
