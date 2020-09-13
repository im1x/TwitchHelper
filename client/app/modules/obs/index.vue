<template lang="pug">
  .container

    button.button.success(@click="connect")
      span {{ "ConnectObs" | i18n }}
    br
    button.button.success(@click="disconnect")
      span {{ "DisconnectObs" | i18n }}

</template>

<script>
  import { mapActions, mapGetters } from "vuex";

  const urlPrefix = 'obs';

  export default {
    /**
     * Computed getters
     */
     computed: mapGetters(urlPrefix, [
       //"count"
     ]),

    /**
     * Page methods
     */
    methods: {
      /**
       * Actions from store
       */
      ...mapActions(urlPrefix, [
        "connectObs",
        "disconnectObs",
      ]),

      /**
       * Connect to Obs
       */
      connect() {
        this.connectObs();
      },
      /**
       * Disconnect to Obs
       */
      disconnect() {
        this.disconnectObs();
      },
    },

    created() {
    },

  };
</script>

<style lang="scss" scoped>
</style>
