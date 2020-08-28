<template lang="pug">
  .container
    transition-group(name="list-complete" tag="div")
      div.list-complete-item(v-for='element in list' :key='element.stream')
        span(v-for='fileName in element.icons')
          img(:src='getfullIconPath(fileName)')
        span.stream {{ element.stream }}
        span.title  - {{ element.title }}
</template>

<script>
  import Service from "../../../core/service";

  const urlPrefix = 'recommendations';

  export default {
    data() {
      return {
        list: [],
      };
    },

    /**
     * Page methods
     */
    methods: {

      getfullIconPath(fileName) {
        return `../app/images/recommendations/${fileName}.png`;
      },

      getRecommendations() {
        this.$service.rest('/','', 'get')
          .then((res) => {
            this.list = res;
          });
      },

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      [`/${urlPrefix}/changed`](res) {
        this.list = res.data;
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);
      this.getRecommendations();
    },

  };
</script>

<style lang="scss" scoped>
  img {
    width: 38px;
    vertical-align: top;
  }

  %baseText {
    font-size: 24px;
    color: white;
    font-family: 'Play', sans-serif;
  }
  .stream {
    @extend %baseText;
    font-weight: bold;
  }
  .title {
    @extend %baseText;
  }


  .list-complete-item {
    transition: all 1s;
    border-bottom: 1px dotted;
  }
  .list-complete-enter, .list-complete-leave-to {
    transform: translateX(40px);
    opacity: 0;
  }
  .list-complete-leave-active {
    position: absolute;
  }

</style>
