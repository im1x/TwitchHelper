<template lang="pug">
  .container
    h2.title

    .float-left.w-50
      .form-check.form-check-inline.custom-checkbox.mx-5.mb-4
        input.custom-control-input#autoRecom(type="checkbox" v-model='autoRecommendations' @change='changeAutoRecommendations()')
        label.custom-control-label.mr-5(for="autoRecom") {{ 'AutoRecommendations' | i18n }}
      button.btn.btn-success.ml-5(:disabled='!isChanged' type="button" @click='save') {{ 'Save' | i18n }}

      draggable.list-group.w-auto(tag='ul' :list='list' v-bind='dragOptions' @change='isChanged=true')
        transition-group(type='transition' :name="!drag ? 'flip-list' : null")
          li.list-group-item(v-for='(element, idx) in list' :key='element.stream' @click='setCurrent(idx)')
            span {{ idx + 1 }}
            span.font-weight-bold.mr-2  {{ element.stream }}
            span(v-for='fileName in element.icons')
              img(:src='getfullIconPath(fileName)' style='width: 20px')
            i.fa.fa-trash.float-right.ml-3.mt-1(@click.stop='list.splice(idx, 1);isChanged=true')
            .ml-4
              span {{ element.title }}

    .float-right.w-50.pl-3
      .mt-1
        .btn-group
          button.btn.btn-success.dropdown-toggle(type='button', data-toggle='dropdown', aria-haspopup='true', aria-expanded='false')
            | {{ 'Icons' | i18n }}
          .dropdown-menu
            span(v-for='fileName in iconsList')
              img(:src='getfullIconPath(fileName)' @click='current.icons.push(fileName)')

        button.btn.btn-danger.mr-3(:disabled="!current.icons.length" type="button" @click='current.icons=[]')
          i.icon.fa.fa-trash

        span(v-for='fileName in current.icons')
          img(:src='getfullIconPath(fileName)' style='width: 38px')

      .mt-2
        span {{ 'StreamColon' | i18n }}
          vue-simple-suggest(
            v-model="current.stream"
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

      .form-group.mt-2
        span {{ 'Description' | i18n }}
        textarea.form-control.inline-elem(v-model="current.title" style="vertical-align: top")

        button.btn.btn-success.ml-2(:disabled='titleProcessing || !current.stream' type="button"  @click='getTitle()')
          span.spinner-border.spinner-border-sm(v-if='titleProcessing')
          i(v-else).icon.fa.fa-download

      div(v-if='isEditRecommendation')
        button.btn.btn-success(type="button" @click='addOrUpdate') {{ 'Save' | i18n }}
        button.btn.btn-info.ml-2(type="button" @click='cleanCurrent()') {{ 'Cancel' | i18n }}
      div(v-else)
        .form-group.mt-2
          span {{ 'InsertInPosition' | i18n }}
          input.form-control.d-inline(type='number' v-model='position' min=0 max=999 style='width: 60px')

        button.btn.btn-success(type="button" @click='addOrUpdate') {{ 'Add' | i18n }}


</template>

<script>
  import Service from "../../core/service";
  import draggable from 'vuedraggable'
  import VueSimpleSuggest from 'vue-simple-suggest';
  import '../../../scss/vue-simple-suggest.scss';
  import toastr from '../../core/toastr';

  const urlPrefix = 'recommendations';

  export default {

    components: {
      draggable,
      VueSimpleSuggest
    },

    data() {
      return {
        dragOptions: {
          animation: 200,
          group: "description",
          disabled: false,
          ghostClass: "ghost"
        },
        list: [],
        current: { icons:[] },
        position: 0,
        iconsList: [],
        listAutocomplete: [],
        drag: false,
        isChanged: false,
        titleProcessing: false,
        autoRecommendations: false,
      };
    },

    computed: {
      getIndexForEdit() {
        return this.list.findIndex(
          elem => elem.stream.localeCompare(this.current.stream, 'en', { sensitivity: 'accent' }) === 0
        );
      },

      isEditRecommendation() {
        return this.getIndexForEdit >= 0;
      }

    },

    /**
     * Page methods
     */
    methods: {
      getfullIconPath(fileName) {
        return `../app/images/recommendations/${fileName}.png`;
      },

      getIcons() {
        this.$service.rest('icons', '', 'get')
          .then((res) => {
            this.iconsList = res;
          });
      },

      getStreamersAutocomplete() {
        this.$service.rest('streamersAutocomplete', '', 'get')
          .then((res) => {
            this.listAutocomplete = res;
          });
      },

      getRecommendations() {
        this.$service.rest('/','', 'get')
          .then((res) => {
            this.list = res;
          });
      },

      getTitle() {
        this.titleProcessing = true;
        this.$service.rest('title',{ streamer: this.current.stream }, 'get')
          .then((res) => {
            this.current.title = res.title;
            this.titleProcessing = false;
          });
      },

      addOrUpdate() {
        if (this.isEditRecommendation) {
          this.list[this.getIndexForEdit]._id = this.current._id;
          this.list[this.getIndexForEdit].icons = Array.from(this.current.icons);
          this.list[this.getIndexForEdit].stream = this.current.stream;
          if (this.current.title) {
            this.list[this.getIndexForEdit].title = this.current.title.replace(/(\r\n|\n|\r)/gm, "");
          } else {
            this.list[this.getIndexForEdit].title = this.current.title;
          }
        } else {
          if (this.position === 0) {
            this.list.push(this.current);
          } else {
            this.list.splice(this.position - 1, 0, this.current);
          }
        }
        this.cleanCurrent();
        this.isChanged = true;
      },

      cleanCurrent() {
        this.current = { icons:[], stream: '' };
        this.position = 0;
      },
      setCurrent(id) {
        this.current._id = this.list[id]._id;
        this.current.icons = Array.from(this.list[id].icons);
        this.current.stream = this.list[id].stream;
        this.current.title = this.list[id].title;
      },

      save() {
        this.$service.rest('/', { recommendations: this.list }, 'put');
        this.isChanged = false;
      },

      getAutoRecommendations() {
        this.$service.rest('autoRecommendations', '', 'get')
          .then((res) => {
            this.applyAutoRecommendations(res.enabled);
          });
      },

      applyAutoRecommendations(enabled) {
        this.autoRecommendations = enabled;
      },

      changeAutoRecommendations() {
        this.$service.rest('changeAutoRecommendations',{ enabled: this.autoRecommendations });
      },

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      [`/${urlPrefix}/changed`](res) {
        this.list = res.data;
        toastr.success(this._("DataUpdatedSuccess"));
      },

      [`/${urlPrefix}/changedAutoRecommendations`](res) {
        this.applyAutoRecommendations(res.data);
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);
      this.getRecommendations();
      this.getIcons();
      this.getStreamersAutocomplete();
      this.getAutoRecommendations();
    },

  };
</script>

<style lang="scss" scoped>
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

  .dropdown-menu {
    overflow: auto;
    height: 258px;
    min-width: 202px;
  }

  .custom-control-label:before {
    background-color: transparent;
    border: 2px solid #00a8e8;
  }
  .custom-checkbox .custom-control-input:checked~.custom-control-label::before{
    background-color: #2fc4fd;
  }

</style>
