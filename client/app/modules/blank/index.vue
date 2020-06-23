<template lang="pug">
  .container
    h2.title

</template>

<script>
  import { mapActions, mapGetters } from "vuex";
  import Service from "../../core/service";

  const urlPrefix = 'blank';

  export default {

    components: {

    },

    /**
     * Computed getters
     */
     computed: mapGetters(urlPrefix, [
       "count"
     ]),

    data() {
      return {
        value: '',
      };
    },

    /**
     * Page methods
     */
    methods: {
      /**
       * Actions from store
       */
      ...mapActions(urlPrefix, [
        "increment",
      ]),

      /**
       * Increment counter
       */
      inc() {
        this.increment();
      },
    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      connect: function () {

      },

      [`/${urlPrefix}/changed`](res) {
        console.log("Counter changed to " + res.data + (res.user ? " by " + res.user.fullName : ""));
        this.changedValue(res.data);
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);

      // Get the latest value of counter
      this.getValue();
    },

    mounted() {
/*      this.sockets.subscribe(`/${urlPrefix}/changed`, (res) => {
        console.log("Counter changed to " + res.data + (res.user ? " by " + res.user.fullName : ""));
        this.changedValue(res.data);
      });*/
    }
  };
</script>

<style lang="scss" scoped>
</style>
