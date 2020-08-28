<template lang="pug">
  .container(v-if='isDataReady')
    marquee-text(:repeat='topLine.repeat' :duration='topDuration' )
      span.top(v-html='topLine.value')

    marquee-text(:repeat='downLine.repeat' :duration='downDuration')
      span.down(v-html='downLine.value')

</template>

<script>
  import Service from "../../../core/service";
  import MarqueeText from 'vue-marquee-text-component';

  const urlPrefix = 'marquee';

  export default {
    components: {
      MarqueeText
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
          setTimeout(this.addListeners, 500);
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
        formatObject.value = _.replace(formatObject.value, new RegExp('(<\/p>)','g'), '<img src="../app/images/for_content/star.png">');
        formatObject.value = _.replace(formatObject.value, new RegExp('(<br[^>]*>)','g'), '');

        return formatObject;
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
            this.calculateSpeed('top');
          }
        } else {
          let isNewSpeed =  (res.data.speed !== this.downLine.speed);

          const oldValue = this.downLine.value;
          this.downLine = this.formattingText(res.data);
          let isNewText =  (oldValue !== this.downLine.value);

          if (isNewSpeed && !isNewText) {
            this.calculateSpeed('down');
          }
        }
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);

      this.updateAllData();
    },
  };
</script>

<style scoped>
  span {
    font-size: 34px;
    color: white;
    font-family: 'Play', sans-serif;
  }
</style>
