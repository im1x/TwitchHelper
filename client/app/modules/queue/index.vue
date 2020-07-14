<template lang="pug">
  .container-fluid
    h2.title
    .div
      .float-left.w-50

        .form-check.form-check-inline.custom-checkbox.ml-4.mb-2
          input.custom-control-input#autoAdd(type="checkbox" v-model='streamsAutoAddCheckbox' @change='changeStreamsAutoAdd()')
          label.custom-control-label(for="autoAdd") {{ 'AutoAdd' | i18n }}
        .form-group
          span {{ 'DurationEachStream' | i18n }}
          input.form-control.w-auto.d-inline(type="time" step='1' :disabled='streamsAutoAddCheckbox' v-model='streamsAutoAddTime')


        draggable.list-group.w-auto(tag='ul' :list='list' v-bind='dragOptions' :move="onMove" @change='changeList()')
          transition-group(type='transition' :name="!drag ? 'flip-list' : null")
            li.list-group-item(v-for='(element, idx) in preparedList' :key='element._id')
              span {{ idx + 1 }}
              img(:class="element.type")
              span.font-weight-bold  {{ element.title }}
              i.fa.fa-trash.float-right.ml-3.mt-1(@click='removeFromList(idx)')
              .ml-4
                div(v-if="idx != 0") {{ momentLTS(element.timeStart) }} - {{ momentLTS(element.timeEnd) }}
                div(v-else) {{ currentTimeLeft }}



    .float-right.w-50
        ul#sourceTab.nav.nav-tabs(role='tablist')
          li.nav-item
            a#stream-tab.nav-link.active(data-toggle='tab' href='#stream' role='tab' aria-controls='stream' aria-selected='true' @click="prepareTask('stream')")
              img(src="app/images/links/twitch.png")
              |  {{ 'Stream' | i18n }}
          li.nav-item
            a#clip-tab.nav-link(data-toggle='tab' href='#clip' role='tab' aria-controls='clip' aria-selected='false' @click="prepareTask('clip')")
              img(src="app/images/links/twitch-clip.png")
              |  {{ 'Clip' | i18n }}
          li.nav-item
            a#youtube-tab.nav-link(data-toggle='tab' href='#youtube' role='tab' aria-controls='youtube' aria-selected='false' @click="prepareTask('youtube')")
              img(src="app/images/links/youtube.png")
              |  YouTube
          li.nav-item
              a#videofile-tab.nav-link(data-toggle='tab' href='#videofile' role='tab' aria-controls='videofile' aria-selected='false' @click="prepareTask('videofile')")
                i.icon.fa.fa-video
                |  {{ 'VideoFile' | i18n }}
          li.nav-item
              a#slideshow-tab.nav-link(data-toggle='tab' href='#slideshow' role='tab' aria-controls='slideshow' aria-selected='false' @click="prepareTask('slideshow')")
                i.icon.fa.fa-image
                |  {{ 'Slideshow' | i18n }}

        #sourceContent.tab-content
          #stream.tab-pane.fade.show.active(role='tabpanel' aria-labelledby='stream-tab')

            .form-group
              span {{ 'StreamColon' | i18n }}
              vue-simple-suggest(
                v-model="task.stream"
                :list="listAutocomplete"
                display-attribute="display_name"
                value-attribute="display_name"
                :filter-by-query="true"
                mode="input"
                :min-length="2"
                :styles="{vueSimpleSuggest: 'd-inline', inputWrapper: 'form-group d-inline', defaultInput : 'form-control inline-elem'}"
                @focus="getStreamersAutocomplete")
                div(slot="suggestion-item" slot-scope="{ suggestion }")
                  i.icon.fa.fa-check-circle(v-if="suggestion.isOnline" style="color: lawngreen")
                  i.icon.fa.fa-times-circle(v-else style="color: red")
                  |  {{ suggestion.display_name }}

              div
                span {{ 'Quality' | i18n }}
                select.form-control.w-auto.d-inline(v-model='task.videoQuality')
                  option(value='') {{ 'Default' | i18n }}
                  option(value='1080') 1080p
                  option(value='720') 720p
                  option(value='480') 480p

              div
                span {{ 'InsertInPosition' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.position' min=1 max=999 style='width: 60px')
              p
                .custom-control.custom-radio.custom-control-inline
                  input.custom-control-input(type='radio' id='duration' :value='true' v-model='task.duration' @change='changeTimeType()')
                  label.custom-control-label(for='duration')  {{ 'During' | i18n }}
                .custom-control.custom-radio.custom-control-inline
                  input.custom-control-input(type='radio' id='until' :value='false' v-model='task.duration' @change='changeTimeType()')
                  label.custom-control-label(for='until')  {{ 'Until' | i18n }}
                input.form-control.time(type="time" step='1' v-model='task.time')

          #clip.tab-pane.fade(role='tabpanel' aria-labelledby='clip-tab')

            .form-group
              span {{ 'ClipColon' | i18n }}
              input.form-control.inline-elem(v-model='task.clip')

              div
                span {{ 'Quality' | i18n }}
                select.form-control.w-auto.d-inline(v-model='task.videoQuality')
                  option(value='') {{ 'Default' | i18n }}
                  option(value='1080') 1080p
                  option(value='720') 720p
                  option(value='480') 480p

              div
                span {{ 'InsertInPosition' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.position' min=1 max=999 style='width: 60px')

          #youtube.tab-pane.fade(role='tabpanel' aria-labelledby='youtube-tab')
            .form-group
              span YouTube:
              input.form-control.d-inline(v-model='task.url' style='width: 195px')

              div
                span {{ 'InsertInPosition' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.position' min=1 max=999 style='width: 60px')

          #videofile.tab-pane.fade(role='tabpanel' aria-labelledby='videofile-tab')
            .form-group
              span {{ 'Title' | i18n }}
              input.form-control.inline-elem(v-model='task.title')
            .form-group
              span {{ 'UrlPath' | i18n }}
              input.form-control.inline-elem(v-model='task.url')

              div
                span {{ 'InsertInPosition' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.position' min=1 max=999 style='width: 60px')

          #slideshow.tab-pane.fade(role='tabpanel' aria-labelledby='slideshow-tab')
            .form-group
              span {{ 'Title' | i18n }}
              input.form-control.inline-elem(v-model='task.title')
            .form-group
              span {{ 'Path' | i18n }}
              input.form-control.inline-elem(v-model='task.url')
              transition(name="anim")
                i.ml-3.plus-minus-button.icon.fa.fa-plus(v-if='task.url' @click='task.files.push({ value: task.url }); task.url=""')

              transition-group.mt-3(name='anim', tag='ul')
                li(v-for='(file, index) in task.files', :key='file.value' style='word-wrap: break-word')
                  | {{ file.value }}
                  i.ml-3.plus-minus-button.icon.fa.fa-minus(@click='task.files.splice(index, 1)')

              div
                span {{ 'DurationSlide' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.timeslide' min=1 max=999 style='width: 60px')
                span.ml-1 {{ 'Seconds' | i18n }}

              div
                span {{ 'InsertInPosition' | i18n }}
                input.form-control.d-inline(type='number' v-model='task.position' min=1 max=999 style='width: 60px')

          button.btn.btn-success(type="button" @click='addTask') {{ 'Add' | i18n }}

</template>

<script>
  import { mapActions, mapGetters } from "vuex";
  import Service from "../../core/service";
  import draggable from 'vuedraggable'
  import moment from 'moment';
  import VueSimpleSuggest from 'vue-simple-suggest';
  import '../../../scss/vue-simple-suggest.scss';

  const urlPrefix = 'queue';


  export default {

    name: "transition-example-2",
    display: "Transitions",
    order: 7,
    components: {
      draggable,
      VueSimpleSuggest
    },

    data() {
      return {
        list: [],
        listAutocomplete: [],
        drag: false,
        value: '',
        task: {
/*          type: 'stream',
          duration: true,
          time: '00:15:00',
          videoQuality: '',
          position: 1*/
        },
        currentTimeLeft: '',

        streamsAutoAddCheckbox: false,
        streamsAutoAddTime: '',

      };
    },


    /**
     * Computed getters
     */

    computed: {
      preparedList() {
        const tempList = this.list;
        for (let i = 1; i < tempList.length; i++) {
          console.log('--------------------------');
          console.log(i);
          tempList[i].timeStart = moment(tempList[i-1].timeEnd).toISOString();
          console.log(tempList[i].timeStart);
          if (tempList[i].duration) {
            tempList[i].timeEnd = moment(tempList[i].timeStart).add(moment.duration(tempList[i].time)).toISOString();
            console.log(tempList[i].timeEnd);
          } else {
            tempList[i].timeEnd = moment(tempList[i].time, 'LTS').toISOString();
          }
          console.log('--------------------------');
        }
        return tempList;
      },

      draggingInfo() {
        return this.dragging ? "under drag" : "";
      },
      dragOptions() {
        return {
          animation: 200,
          group: "description",
          disabled: false,
          ghostClass: "ghost"
        };
      }
      //mapGetters(urlPrefix, ["count"]),
    },

    /**
     * Page methods
     */
    methods: {
      momentLTS(date) {
        return moment(date).format('LTS');
      },

      changeTimeType() {
        // if (this.task.duration === 'true') {
        if (this.task.duration) {
          this.task.time = '00:15:00'
        } else {
          this.task.time = moment().add(15, 'minutes').format('HH:mm:ss');
        }
      },

      prepareTask(type) {
        switch (type) {
          case 'stream':
            this.task = {
              type: 'stream',
              duration: true,
              time: '00:15:00',
              videoQuality: '',
              position: 1
            };
            break;
          case 'clip':
            this.task = {
              type: 'clip',
              duration: true,
              videoQuality: '',
              position: 1
            };
            break;
          case 'youtube':
            this.task = {
              type: 'youtube',
              duration: true,
              position: 1
            };
            break;
          case 'videofile':
            this.task = {
              type: 'videofile',
              duration: true,
              position: 1
            };
            break;
          case 'slideshow':
            this.task = {
              type: 'slideshow',
              duration: true,
              timeslide: 12,
              position: 1,
              files: []
            };

            break;
        }
        this.type = type;
      },

      onMove({ relatedContext, draggedContext }) {
        return ((draggedContext.index != 0) && (relatedContext.index != 0));
      },

      calculateTimeLeftCycle() {
        setInterval(() => {
          if (this.list.length > 0) {
            this.currentTimeLeft = moment.utc(moment(this.list[0].timeEnd).diff(moment.utc())).format('LTS');
          }
        }, 1000);
      },

      addTask() {
        this.$service.rest("addtask", { task: this.task });
        this.prepareTask(this.task.type);
      },

      removeFromList(id) {
        this.$service.rest("/", { id: id }, 'delete');
      },

      changeList() {
        this.$service.rest("/", { tasks: this.list }, 'put');
      },

      getSchedule() {
        this.$service.rest("/", '', 'get')
          .then((res) => {
            this.list = res;
          });
      },

      getStreamersAutocomplete() {
        this.$service.rest("streamersAutocomplete", '', 'get')
          .then((res) => {
            this.listAutocomplete = res;
          });
      },

      getStreamsAutoAdd() {
        this.$service.rest("streamsAutoAdd", '', 'get')
          .then((res) => {
            this.applyAutoAdd(res);
          });
      },

      changeStreamsAutoAdd() {
        this.$service.rest("changeStreamsAutoAdd",
          { enabled: this.streamsAutoAddCheckbox, duration: this.streamsAutoAddTime });
      },

      applyAutoAdd(res) {
        console.log(`========= res.enabled ${res.enabled}`);
        this.streamsAutoAddCheckbox = res.enabled;
        console.log(`========= res.duration ${res.duration}`);
        this.streamsAutoAddTime = moment.utc(res.duration).format('HH:mm:ss');
        console.log(`========= this.streamsAutoAddTime ${this.streamsAutoAddTime}`);
      },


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
        console.log(res);
        this.list = res.data;
      },
      [`/${urlPrefix}/changedAutoAdd`](res) {
        console.log(res);
        this.applyAutoAdd(res.data);
      },
    },



    created() {
      this.$service = new Service(urlPrefix, this);
      this.getSchedule();
      this.calculateTimeLeftCycle();
      this.getStreamsAutoAdd();
    },

    mounted() {
/*      this.sockets.subscribe(`/${urlPrefix}/changed`, (res) => {
        console.log("Counter changed to " + res.data + (res.user ? " by " + res.user.fullName : ""));
        this.changedValue(res.data);
      });*/
      this.prepareTask('stream');
    }
  };
</script>

<style lang="scss" scoped>

  .nav-tabs li {
    margin: 0 5px 5px 0;
    a, a:hover {
      line-height: 30px;
      color: #fff;
      border-color: #00a8e8;
      background-color: #104357;
    }
    a.active {
      color: #fff;
      border-color: #00a8e8;
      background-color: #00a8e8;
    }
  }

  .tab-content {
    margin-top: 15px;
  }




  .button {
    margin-top: 35px;
  }
  .flip-list-move {
    transition: transform 0.5s;
  }
  .no-move {
    transition: transform 0s;
  }
  .ghost {
    opacity: 0.5;
    background: #c8ebfb;
  }
  .list-group {
    width: max-content;
    min-height: 20px;
    padding: 0 25px 15px 15px;
    overflow-y: auto;
    max-height: 82vh;
  }
  .list-group-item {
    cursor: move;
    background-color: transparent;
    border: 1px solid #00a8e8;
  }
  .list-group-item i {
    cursor: pointer;
  }

  .custom-control-label:before {
    background-color: #104357;
  }
  .custom-radio,
  .custom-checkbox {
    .custom-control-input:checked~.custom-control-label::before {
      background-color: #2fc4fd;
    }
  }

  .time {
    font-size: x-large;
    width: auto;
  }

  .plus-minus-button {
    font-size: 25px;
    vertical-align: middle;
    cursor: pointer;
  }


  %listIcon {
    width: 25px;
    margin-left: 10px;
  }

  .stream {
    @extend %listIcon;
    content:url("../../../../server/public/app/images/links/twitch.png");
  }

  .clip {
    @extend %listIcon;
    content:url("../../../../server/public/app/images/links/twitch-clip.png");
  }

  .youtube {
    @extend %listIcon;
    content:url("../../../../server/public/app/images/links/youtube.png");
  }

  .videofile {
    @extend %listIcon;
    content:url("../../../../server/public/app/images/links/video.png");
  }

  .slideshow {
    @extend %listIcon;
    content:url("../../../../server/public/app/images/links/image.png");
  }

  .anim-enter-active, .anim-leave-active {
    transition: opacity .3s;
  }
  .anim-enter, .anim-leave-to {
    opacity: 0;
  }

</style>
