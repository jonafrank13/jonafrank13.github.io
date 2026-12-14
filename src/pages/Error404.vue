<template>
  <main class="fixed-center text-center">
    <p>
      <img
        src="~assets/sad.svg"
        alt=""
        width="150"
        height="150"
        style="width:30vw;max-width:150px;height:auto;"
      >
    </p>
    <h1 class="text-h6 text-faded q-my-sm">
      Sorry, nothing here...<strong>(404)</strong>
    </h1>
    <q-btn
      color="primary"
      style="width:200px;"
      to="/"
      label="Go back"
      @click="vibrate"
    />
  </main>
</template>

<script>
import { defineComponent } from 'vue'
import { utils } from 'src/mixins/utils'

export default defineComponent({
  name: 'Error404',
  mixins: [utils]
})
</script>
