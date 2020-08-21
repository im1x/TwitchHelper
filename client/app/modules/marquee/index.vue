<template lang="pug">
  .container
    h2.title {{ 'MarqueeText' | i18n }}
    MarqueeView
    fieldset
      legend {{ 'TextTop' | i18n }}
      .form-group.block-padding
        p {{ 'Speed' | i18n }}
          input.form-control.inline-elem(type='number' min='0' max='750' v-model='topEditor.speed')
          span(style='margin-left: 40px') {{ 'Repeat' | i18n }}
          input.form-control.inline-elem(type='number' min='0' max='15' v-model='topEditor.repeat')
          button(:disabled='topEditorProcessing' class="btn btn-success" type="button" style='margin-left: 40px')
            div(v-if='topEditorProcessing')
              span(class="spinner-border spinner-border-sm" role="status" aria-hidden="true")
              span  {{ 'Processing' | i18n }}
            span(v-else @click='createUpdate(true)') {{ 'Apply' | i18n }}
        SummernoteEditor.form-group(:model.sync="topEditor.value")

      fieldset
      legend {{ 'TextDown' | i18n }}
      .form-group.block-padding
        p {{ 'Speed' | i18n }}
          input.form-control.inline-elem(type='number' min='0' max='750' v-model='downEditor.speed')
          span(style='margin-left: 40px') {{ 'Repeat' | i18n }}
          input.form-control.inline-elem(type='number' min='0' max='15' v-model='downEditor.repeat')
          button(:disabled='downEditorProcessing' class="btn btn-success" type="button" style='margin-left: 40px')
            div(v-if='downEditorProcessing')
              span(class="spinner-border spinner-border-sm" role="status" aria-hidden="true")
              span  {{ 'Processing' | i18n }}
            span(v-else @click='createUpdate(false)') {{ 'Apply' | i18n }}
        SummernoteEditor.form-group(:model.sync="downEditor.value")

</template>

<script>
  import Service from "../../core/service";
  import toastr from "../../core/toastr";

  import SummernoteEditor from '../../core/components/summernote/SummernoteEditor';
  import MarqueeView from "../../core/components/marqueeView";

  const urlPrefix = 'marquee';

  export default {

    components: {
      SummernoteEditor,
      MarqueeView
    },

    data: function () {
      return {
        topEditorProcessing: false,
        topEditor: {},
        downEditorProcessing: false,
        downEditor: {},
      };
    },

    /**
     * Page methods
     */
    methods: {

      /**
       * Create or update data in db
       */
      createUpdate(isTop) {
        if (isTop) {
          this.topEditorProcessing = true;
          this.createOrUpdate(this.topEditor);
        } else {
          this.downEditorProcessing = true;
          this.createOrUpdate(this.downEditor);
        }
      },

      createOrUpdate(model) {
        this.$service.rest("/", model).then((data) => {
        }).catch((err) => {
          toastr.error(err.message);
        });
      },

      updateAllData() {
        this.$service.rest("/", '', 'get')
          .then((res) => {
            this.topEditor = _.find(res, { '_id': 'top'});
            this.downEditor = _.find(res, { '_id': 'down'});
          });
      },

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {

      [`/${urlPrefix}/changed`](res) {
        if (res.data._id === 'top') {
          this.topEditor.repeat = res.data.repeat;
          this.topEditor.speed = res.data.speed;
          this.topEditor.value = res.data.value;
          this.topEditorProcessing = false;
        } else {
          this.downEditor.repeat = res.data.repeat;
          this.downEditor.speed = res.data.speed;
          this.downEditor.value = res.data.value;
          this.downEditorProcessing = false;
        }
        toastr.success(this._("DataUpdatedSuccess"));
      },
    },

    created() {
      this.$service = new Service(urlPrefix, this);

      this.updateAllData();
    },
  };
</script>

<style lang="scss" scoped>
</style>
