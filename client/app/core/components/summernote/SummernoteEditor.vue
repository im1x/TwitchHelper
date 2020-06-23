<template>
  <textarea></textarea>
</template>

<script>
  import $ from "jquery";
  import './dist/summernote-bs4';
  import './dist/summernote-bs-dark.css';
  import './dist/lang/summernote-ru-RU';

  import './dist/plugin/tam-emoji/css/emoji.css';
  import './dist/plugin/tam-emoji/js/tam-emoji';

  import './dist/plugin/template/summernote-ext-template';

  export default {
    name: 'sumEditor',
    props: {
      model: {
        required: true
      },
      height: {
        type: String,
        default: '280'
      }
    },
    mounted() {
      let config = {
        height: this.height,
        lang: 'ru-RU',
        toolbar: [
          ['undoredo', ['undo', 'redo']],
          ['style', ['style']],
          ['font', ['bold', 'underline', 'strikethrough', 'clear']],
          ['fontname', ['fontname', 'fontsize']],
          ['color', ['color']],
          ['insert', ['link', 'picture', 'video', 'emoji', 'template']],
          ['para', ['ul', 'ol', 'paragraph']],
          ['table', ['table']],
          ['view', ['fullscreen', 'codeview', 'help']],
        ],
        template: {
          path: '../app/tpls',
          list: {
            'twitch': 'Twitch',
            'vk': 'VK',
            'youtube': 'YouTube',
            'instagram': 'Instagram',
            'twitter': 'Twitter',
            'telegram': 'Telegram',
            'facebook': 'Facebook',
          }
        }
      };

      document.emojiSource = '../app/images/tam-emoji';

      let vm = this;
      config.callbacks = {
        onInit: function () {
          $(vm.$el).summernote('code', vm.model);
        },
        onChange: function () {
          vm.$emit('update:model', $(vm.$el).summernote('code'));
        },
      };
      $(this.$el)
        .summernote(config);
    },
    watch: {
      model: function (val) {
        if (val !== $(this.$el).summernote('code')) {
          $(this.$el).summernote('code', val);
        }
      },
    },
  };
</script>

<style scoped>

</style>
