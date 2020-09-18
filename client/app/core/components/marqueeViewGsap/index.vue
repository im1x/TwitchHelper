<template lang="pug">
  .container(v-if='isDataReady')
    .container2
      .wrapper
        p(ref="fline" v-html='topLine.value')
    .container2
      .wrapper
        p
          | This is a much longer short sentence to illustrate that they are moving at the same "rate".
    button(@click="runMarquee()") Start


</template>

<script>
import Service from "../../../core/service";
import { gsap, TweenMax, Linear } from "gsap";

const urlPrefix = 'marquee';

export default {
  components: {
  },

  data: function () {
    return {
      topLine: {},
      downLine: {},
      topDuration: 9999999999,
      downDuration: 9999999999,
      lastTopWidth: 0,
      lastDownWidth: 0,
    };
  },

  computed: {
    isDataReady: function () {
      return this.topLine.value && this.downLine.value;
    },
  },

  methods: {
    updateAllData() {
      this.$service.rest("/", '', 'get')
        .then((res) => {
          this.topLine = this.formattingText(_.find(res, { '_id': 'top'}));
          this.downLine = this.formattingText(_.find(res, { '_id': 'down'}));
        }).then(()=> {

        //this.addListeners();
        //setTimeout(this.addListeners, 500);
        setTimeout(this.runMarquee, 1000);
      });
    },

    addListeners() {
      // Select the node that will be observed for mutations
      const topLine = document.getElementsByClassName('top')[0];
      const downLine = document.getElementsByClassName('down')[0];

      if (this.lastTopWidth === 0 && this.lastDownWidth === 0) {
        this.lastTopWidth = document.getElementsByClassName('top')[0].getBoundingClientRect().width;
        this.lastDownWidth = document.getElementsByClassName('down')[0].getBoundingClientRect().width;
        this.calculateSpeed('top');
        this.calculateSpeed('down');
      }

      // Options for the observer (which mutations to observe)
      const config = { attributes: false, childList: true, subtree: false };

      const vm = this;
      // Callback function to execute when mutations are observed
      const callback = function(mutationsList, observer) {
        for(var mutation of mutationsList) {
          if (mutation.type == 'childList' && mutation.addedNodes.length > 0) {
            const className = mutation.target.className;
            const width = mutation.target.offsetWidth;
            if (className === 'top') {
              vm.lastTopWidth = width;
            } else if (className === 'down') {
              vm.lastDownWidth = width;
            }
            vm.calculateSpeed(className);
          }
        }
      };

      // Create an observer instance linked to the callback function
      let topObserver = new MutationObserver(callback);
      let downObserver = new MutationObserver(callback);

      // Start observing the target node for configured mutations
      topObserver.observe(topLine, config);
      downObserver.observe(downLine, config);

      // Later, you can stop observing
      //observer.disconnect();
    },

    calculateSpeed(line) {
      console.log('------------calculate----------');
      if (line === 'top') {
        this.topDuration = this.lastTopWidth / this.topLine.speed;
      } else if (line === 'down') {
        this.downDuration = this.lastDownWidth / this.downLine.speed;
      }
    },

    formattingText(currentLine) {
      let formatObject = {};
      formatObject.repeat = currentLine.repeat;
      formatObject.speed = currentLine.speed;
      formatObject.value = currentLine.value;

      formatObject.value = _.replace(formatObject.value, new RegExp('<p><br></p>','g'), '');
      formatObject.value = _.replace(formatObject.value, new RegExp('(<p[^>]*>)','g'), '');
      formatObject.value = _.replace(formatObject.value, new RegExp('(<\/p>)','g'), '<img src="../app/images/for_content/separator.png">');
      formatObject.value = _.replace(formatObject.value, new RegExp('(<br[^>]*>)','g'), '');

      return formatObject;
    },

    runMarquee() {
      // Rate = Distance over Time r=d/t
      // If we want to define the rate, and
      // the distance is determined,
      // time will have to be variable

      // We want to define the rate, and we can
      // define that statically
      const r = 150;
      const adjustJank = 0; // Set this to 0 to see the jank I'm talking about ... this just adds to the distance animated to smooth out the seam

      // Set up for what appears to be an seamless stream of text
      //$('.container p').each( function(){
      const obj = this.$refs.fline;
      console.log(obj);
      const d = obj.clientWidth;
      console.log(d);
      //obj.clone().appendTo( obj.parent() );
      obj.parentNode.appendChild(obj.cloneNode(true));
      //obj.parent().parent().width( d );
      obj.parentNode.parentNode.style.width = d+'px';

      // r = d/t
      // r*t = d
      // t = d/r

      const t = d/r;

      //$('button').click( function(){
      gsap.ticker.lagSmoothing(30, 17);

      gsap.to(
        obj.parentNode,
        t,  // our calculated time
        {
          x: "-"+(d+adjustJank),
          ease: Linear.easeNone,
          repeat: -1,
        }
      );

      //});

      //});
    }
  },

  /**
   * Socket handlers. Every property is an event handler
   */
  sockets: {
    [`/${urlPrefix}/changed`](res) {
      console.log('-------------');
      console.log(res.data);
      if (res.data._id === 'top') {
        let isNewSpeed =  (res.data.speed !== this.topLine.speed);

        const oldValue = this.topLine.value;
        this.topLine = this.formattingText(res.data);
        let isNewText =  (oldValue !== this.topLine.value);

        if (isNewSpeed && !isNewText) {
          //this.calculateSpeed('top');
        }
      } else {
        let isNewSpeed =  (res.data.speed !== this.downLine.speed);

        const oldValue = this.downLine.value;
        this.downLine = this.formattingText(res.data);
        let isNewText =  (oldValue !== this.downLine.value);

        if (isNewSpeed && !isNewText) {
          //this.calculateSpeed('down');
        }
      }
    },
  },

  created() {
    this.$service = new Service(urlPrefix, this);

    this.updateAllData();
  },

  mounted() {
    //this.runMarquee();
  }

};
</script>

<style scoped>
.container2 {
  white-space: nowrap;
  margin: 1em;
  overflow: hidden;
  background: #CCC;
}
.container2 p {
  margin: 0;
  padding: 0;
  display: inline-block;
  font-size: 200%;
}
</style>
