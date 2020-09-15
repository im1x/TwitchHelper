<template lang="pug">
  .status-box
    p(v-bind:class="obsStatus ? 'badge badge-success': 'badge badge-danger'" ) {{ "ObsStatus" | i18n }}

</template>

<script>
  import { mapGetters, mapActions } from "vuex";

  const urlPrefix = 'obs';

  export default {
    computed: {
      ...mapGetters("session", [
        "obsStatus"
      ]),
    },

    methods: {
      ...mapActions("session", [
        "updateObsStatus"
      ])
    },
    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      [`/${urlPrefix}/setStatus`](res) {
        this.updateObsStatus(res);
      },
    },

  };



</script>

<style lang="scss">
</style>
