<template lang="pug">
  .status-box
    p(v-bind:class="obsStatus ? 'badge badge-success': 'badge badge-danger'" ) {{ "ObsStatus" | i18n }}

</template>

<script>
  import Service from '../../service';

  const urlPrefix = 'obs';

  export default {
    data() {
      return {
        obsStatus: false,
      }
    },

    /**
     * Page methods
     */
    methods: {

      /**
       * Get obs connection status
       */
      getStatus() {
        this.$service.rest("connectionStatus")
          .then((res) => {
            this.obsStatus = res.connectionStatus;
          });
      },
    },
    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      [`/${urlPrefix}/setStatus`](res) {
        this.obsStatus = res;
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);

      this.getStatus();
    },

  };



</script>

<style lang="scss">
</style>
