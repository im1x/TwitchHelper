<template lang="pug">
  .container
    h2.title {

    h3 {{ count }}
    button.button.success(@click="inc")
      span.icon
        i.fa.fa-arrow-up
      span {{ "Increment" | i18n }}
    br
    br
    p(style="white-space: pre-line;") {{ message }}
    br
    textarea(v-model="message" placeholder="введите несколько строчек")

    textarea(v-model='txt', rows='2', :duration="30")
      span aaaaaaaaaaaaaaa bbbbbbbbb cccccccccc
    marquee-text(:repeat="2")
      span(v-html='editor1')
    //button.button.success(@click="settext")

    //ckeditor(:editor="editor" v-model="editorData" :config="editorConfig")

    SummernoteEditor.form-group(:model.sync="editor1")
    span {{ editor1 }}

</template>

<script>
  import { mapActions, mapGetters } from "vuex";
  import Service from "../../core/service";
  import MarqueeText from 'vue-marquee-text-component';

  import SummernoteEditor from '../../core/components/summernote/SummernoteEditor';

  const urlPrefix = 'qwe';

  export default {

    components: {
      MarqueeText,
      SummernoteEditor,
    },

    /**
     * Computed getters
     */
     computed: mapGetters(urlPrefix, [
       "count"
     ]),

    data() {
      return {
        message: 'aaaaaaaaaaaaaaaabbbbbbbbbccccccccccc',
        txt: '111111111122222222333333333',
        editor1: '',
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
        "getValue",
        "increment",
        "changedValue"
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
        console.log('_____________________socket connected');
      },
      customEmit: function (data) {
        console.log('this method was fired by the socket server. eg: io.emit("customEmit", data)')
      },/*,
      changed(data) {
        console.log('_____________________ EEEEEE_1');
        //this.socketMessage = data
      },*/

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
