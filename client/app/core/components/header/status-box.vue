<template lang="pug">
  .search-box
    p(v-bind:class="obsStatus ? 'badge badge-success': 'badge badge-danger'" ) {{ "ObsStatus" | i18n }}
    i.fa.fa-search
    input(type="search", v-model="text", :placeholder="_('Search3dots')")

</template>

<script>
  import { mapGetters, mapActions } from "vuex";

  export default {
    computed: {
      ...mapGetters("session", [
        "searchText",
        "obsStatus"
      ]),
      text: {
        get() {
          return this.searchText;
        },
        set(value) {
          this.searching(value);
        }
      },
    },

    methods: {
      ...mapActions("session", [
        "searching",
        "updateObsStatus"
      ])
    },

    mounted() {
      this.sockets.subscribe(`/obs/setStatus`, (res) => {
        this.updateObsStatus(res);
      });
    }
  };



</script>

<style lang="scss">
</style>
