<template lang="pug">
  .container.main.ml-3
    div(v-if='list[0]')
      span {{ "Now" | i18n }}
      img(:class="list[0].type")
      span(v-if="list[0].title && list[0].title.length <= 45") {{ list[0].title }}
      .marquee(v-else style="max-width: 890px")
        span {{ list[0].title }}
      span.ml-3 {{ "Timer" | i18n }} {{ currentTimeLeft }}

    div(v-if='list[1]')
      span {{ "Next" | i18n }}
      img(:class="list[1].type")
      span(v-if="list[1].title && list[1].title.length <= 62") {{ list[1].title }}
      .marquee(v-else style="max-width: 1235px")
        span {{ list[1].title }}

</template>

<script>
  import Service from "../../../core/service";
  import moment from 'moment';

  const urlPrefix = 'queue';

  export default {

    data() {
      return {
        list: [],
        currentTimeLeft: '',
      };
    },

    /**
     * Page methods
     */
    methods: {

      getSchedule() {
        this.$service.rest('getShort', '', 'get')
          .then((res) => {
            this.list = res;
          });
      },

      timeleftTick() {
        const self = this;
        setInterval(function() {
          if (self.list.length > 0) {
            let timeFormat = 'mm:ss';
            const timeleft = moment.utc(moment(self.list[0].timeEnd).diff(moment.utc()));
            if (timeleft.minutes() === 0) {
              timeFormat = 'ss';
            } else if (timeleft.hours() > 0) {
              timeFormat = 'LTS';
            }
            if (moment().isBefore(self.list[0].timeEnd)) {
              self.currentTimeLeft = timeleft.format(timeFormat);
            }
          }
        }, 1000);
      }

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {

      [`/${urlPrefix}/changedShort`](res) {
        this.list = res.data;
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);
      this.getSchedule();
      this.timeleftTick();
    },

  };
</script>

<style lang="scss" scoped>
  .main {
    font-size: 42px;
    font-family: 'Play', sans-serif;
    white-space: nowrap;
    overflow: hidden;
  }

  .marquee {
    /*display: inline-flex;*/
    display: inline-block;
    vertical-align: bottom;
    margin: 0 auto;
    white-space: nowrap;
    overflow: hidden;
    box-sizing: border-box;
    background-image: linear-gradient(90deg, rgba(189,255,158,1) 0%, rgba(0,0,0,0) 5%, rgba(0,0,0,0) 95%, rgba(189,255,158,1) 100%);
  }

  .marquee span {
    z-index: -1;
    position: relative;
    display: inline-block;
    padding-left: 100%;
    /* show the marquee just outside the paragraph */
    will-change: transform;
    animation: marquee 15s linear infinite;
/*    -webkit-animation: marquee 15s linear infinite;
    -moz-animation: marquee 15s linear infinite;
    -o-animation: marquee 15s linear infinite;
    -ms-transition: marquee 15s linear infinite;*/
  }

  @keyframes marquee {
    0% { transform: translate(0, 0); }
    100% { transform: translate(-100%, 0); }
  }


  /* Respect user preferences about animations */

  @media (prefers-reduced-motion: reduce) {
    .marquee {
      white-space: normal
    }
    .marquee span {
      animation-iteration-count: 1;
      animation-duration: 0.01;
      /* instead of animation: none, so an animationend event is
       * still available, if previously attached.
       */
      padding-left: 0;
    }
  }

  %listIcon {
    width: 48px;
    margin: 0 10px;
    padding-bottom: 5px;
  }

  .stream {
    @extend %listIcon;
    content:url("../../../../../server/public/app/images/links/twitch.png");
  }

  .clip {
    @extend %listIcon;
    content:url("../../../../../server/public/app/images/links/twitch-clip.png");
  }

  .youtube {
    @extend %listIcon;
    content:url("../../../../../server/public/app/images/links/youtube.png");
  }

  .videofile {
    @extend %listIcon;
    content:url("../../../../../server/public/app/images/links/video.png");
  }

  .slideshow {
    @extend %listIcon;
    content:url("../../../../../server/public/app/images/links/image.png");
  }

</style>
