<template lang="pug">
  .container

    button.button.success(@click="connect")
      span {{ "ConnectObs" | i18n }}
    br
    button.button.success(@click="disconnect")
      span {{ "DisconnectObs" | i18n }}

</template>

<script>
  import Service from '../../core/service';

  const urlPrefix = 'obs';

  export default {
    /**
     * Page methods
     */
    methods: {
      /**
       * Connect to Obs
       */
      connect() {
        this.$service.rest('connectObs');
      },

      /**
       * Disconnect to Obs
       */
      disconnect() {
        this.$service.rest('disconnectObs');
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);
    },

  };
</script>

<style lang="scss" scoped>
</style>
