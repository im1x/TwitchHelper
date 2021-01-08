<template lang="pug">
  .container-fluid
    h2.title

    .input-group.mb-5.form-group(style='display: -webkit-inline-box')
      input.form-control(type="text" v-model='valueStreamers' @keyup.enter="addStreamers" :placeholder="_('SeparateNamesWithSpaces')")
      .input-group-append
        button.btn.btn-success(:disabled='saveProcessing' type="button"  @click='addStreamers')
          div(v-if='saveProcessing')
            span(class="spinner-border spinner-border-sm" role="status" aria-hidden="true")
            span  {{ 'Processing' | i18n }}
          span(v-else) {{ 'Add' | i18n }}

    .form-group
      input.form-control.inline-elem.mr-5(v-model="tableFilters.nickname" @keyup.enter="getStreamers" @input="afterCleanFilter" type="search" :placeholder="_('Search3dots')")

      .float-right
        .form-check.form-check-inline.custom-checkbox.mr-4
          input.custom-control-input#checkRefresh(type="checkbox" v-model="autoRefresh")
          label.custom-control-label(for="checkRefresh") {{ 'AutoRefresh' | i18n }}

        button.btn.btn-success.mr-4(:disabled="!selectedStreamersId" type="button" @click="refreshStreamers(null)")
          i.icon.fa.fa-sync-alt
          |  {{ 'Refresh' | i18n }}
        button.btn.btn-danger(:disabled="!selectedStreamersId" type="button" @click="deleteStreamers(null)")
          i.icon.fa.fa-trash
          |  {{ 'Delete' | i18n }}

    vxe-table(
      show-overflow
      max-height="500px"
      ref="xTable1"
      :data="tableData"
      :menu-config="{body: {options: bodyMenus}}"
      :edit-config="{trigger: 'dblclick', mode: 'cell'}"
      :sort-config="{remote: true}"
      @menu-click="contextMenuClickEvent"
      @filter-change="filterChange"
      @sort-change="sortChange"
      @checkbox-change="selectChange"
      @checkbox-all="selectChange")

      vxe-table-column(type="checkbox" width="30")

      vxe-table-column(type="expand" width="25")
        template(v-slot:content="{ row, rowIndex }")
          .form-group.description
            label(@dblclick="edit.description=true") {{ 'Description' | i18n }}
              span(v-if="!edit.description")  {{row.descr}}
              textarea.form-control.inline-elem(v-else v-model="row.descr" @blur="edit.description=false")

            label(@dblclick="edit.notes=true") {{ 'Notes' | i18n }}
              span(v-if="!edit.notes") {{row.notes}}
              textarea.form-control.inline-elem(v-else v-model="row.notes" @blur="edit.notes=false")

            label(@dblclick="edit.links=true") {{ 'Links' | i18n }}
              a(v-if="!edit.links" v-for="item of row.links.split(/\\n/)" :href="item" target="_blank") {{item}}
              textarea.form-control.inline-elem(v-if="edit.links" v-model="row.links" @blur="edit.links=false")
          .row-content
            .column.form-group
              label(@dblclick="edit.quality=true") {{ 'Quality' | i18n }}
                span(v-if="!edit.quality") {{row.ratings.quality}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                   v-model="row.ratings.quality" @blur="edit.quality=false" @keyup.enter="edit.quality=false")

              label(@dblclick="edit.stability=true") {{ 'Stability' | i18n }}
                span(v-if="!edit.stability") {{row.ratings.stability}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                  v-model="row.ratings.stability" @blur="edit.stability=false" @keyup.enter="edit.stability=false")

              label(@dblclick="edit.charisma=true") {{ 'Charisma' | i18n }}
                span(v-if="!edit.charisma") {{row.ratings.charisma}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                  v-model="row.ratings.charisma" @blur="edit.charisma=false" @keyup.enter="edit.charisma=false")

            .column.form-group
              label(@dblclick="edit.originality=true") {{ 'Originality' | i18n }}
                span(v-if="!edit.originality") {{row.ratings.originality}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                  v-model="row.ratings.originality" @blur="edit.originality=false" @keyup.enter="edit.originality=false")

              label(@dblclick="edit.safety=true") {{ 'Safety' | i18n }}
                span(v-if="!edit.safety") {{row.ratings.safety}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                  v-model="row.ratings.safety" @blur="edit.safety=false" @keyup.enter="edit.safety=false")

              label(@dblclick="edit.karma=true") {{ 'Karma' | i18n }}
                span(v-if="!edit.karma") {{row.ratings.karma}}
                input.form-control.inline-elem(v-else type='number' min='0' max='10' step="0.1"
                  v-model="row.ratings.karma" @blur="edit.karma=false" @keyup.enter="edit.karma=false")

            .column
              span.readonly-span {{ 'StaticScore' | i18n }}{{row.static_score}}
              span.readonly-span {{ 'CurrentScore' | i18n }}{{row.score}}
              span.readonly-span {{ 'LastShow' | i18n }}{{dateLocal(row.last_show)}}

      vxe-table-column(field="isOnline" :title="_('Status')" width="68" :filters="[{label: _('Online'), value: true}, {label: _('Offline'), value: false}]")
        template(v-slot="{ row }")
          img(:src="row.profile_image_url" style="height: 50px; display: block;" :class="{ online: row.isOnline }")

      vxe-table-column(field="display_name" :title="_('Nickname')" min-width="120")
        template(v-slot="{ row }")
          a(:href="`https://www.twitch.tv/${row.display_name}`" target="_blank") {{ row.display_name }}

      vxe-table-column(field="sex" :title="_('Sex')" width="97"
        :edit-render="{name: 'ElSelect', options: [{ label: _('Man'), value: 'm' }, { label: _('Woman'), value: 'w' }]}"
        :filters="[{label: _('Man'), value: 'm'}, {label: _('Woman'), value: 'w'}]")
        template(v-slot="{ row }")
          i.icon.fa.fa-mars.man(v-if="row.sex === 'm'")
          i.icon.fa.fa-venus.woman(v-else)

      vxe-table-column(field="allowRecommend" :title="_('RecommendationsDot')" width="65" :cell-render="{name: 'ElSwitch'}")

      vxe-table-column(field="allowQueue" :title="_('QueueDot')" width="65" :cell-render="{name: 'ElSwitch'}")

      vxe-table-column(field="allowMonitoring" :title="_('MonitoringDot')" width="65" :cell-render="{name: 'ElSwitch'}")

      vxe-table-column(field="tags" :title="_('Tags')" min-width="115"
        :edit-render="{name: 'ElSelect', options: tagsList, props: {clearable: true, multiple: true, placeholder: _('Choose') }}"
        :filters="[{data: []}]" :filter-render="{name: 'ElSelect', options: tagsList, props: {multiple: true, placeholder: _('Choose') }}")

      vxe-table-column(field="last_stream" :title="_('Stream')" min-width="90" :formatter="formatDateAgo")

      vxe-table-column(field="followers_count" :title="_('Followers')" min-width="75" formatter="formatNumberGroup" sortable)

      vxe-table-column(field="view_count" :title="_('Views')" min-width="70" formatter="formatNumberGroup" sortable)

      vxe-table-column(field="broadcaster_type" :title="_('BroadcasterType')" width="88"
        :filters="[{label: _('Partner'), value: 'partner'}, {label: _('Affiliate'), value: 'affiliate'}, {label: _('Nothing'), value: ''}]")

      vxe-table-column(:title="_('Save')" width="62")
        template(v-slot="{ row }")
          button.button.outline(@click="saveRow(row)")
            i.icon.fa.fa-save

    vxe-pager(
      :current-page="tablePage.currentPage"
      :page-size="tablePage.pageSize"
      :total="tablePage.totalResult"
      :layouts="['PrevPage', 'JumpNumber', 'NextPage', 'FullJump', 'Sizes', 'Total']"
      @page-change="handlePageChange")

</template>

<script>
  import Service from "../../core/service";
  import toastr from "../../core/toastr";

  import '../../../scss/vxe-table.scss';

  import moment from 'moment';

  import Vue from 'vue';
  import {
    Select,
    Switch,
    Option,
    OptionGroup

  } from 'element-ui';
  import VXETable from 'vxe-table';
  import XEUtils from 'xe-utils';

  Vue.component(Select.name, Select);
  Vue.component(Switch.name, Switch);
  Vue.component(Option.name, Option);
  Vue.component(OptionGroup.name, OptionGroup);

  const urlPrefix = 'streamers';

  // text formats
  VXETable.formats.mixin({
    formatNumberGroup ({ cellValue }) {
      return XEUtils.commafy(cellValue, { spaceNumber: 3, separator: ' ' })
    },
  });

  export default {

    data() {
      return {
        valueStreamers: '',
        saveProcessing: false,
        autoRefresh: true,

        tableData: [],
        tablePage: {
          currentPage: 1,
          pageSize: 10,
          totalResult: 0,
          sort: '',
        },
        tableFilters: {
          nickname: '',
          broadcaster_type: [],
          sex: [],
          tags: [],
          isOnline: [],
        },
        selectedStreamersId: '',
        tagsList: [],
        edit: {
          quality: false,
          stability: false,
          charisma: false,
          originality: false,
          safety: false,
          karma: false,
          description: false,
          notes: false,
          links: false,
        },

        bodyMenus: [
          [
            {
              code: 'socialblade',
              name: 'Social Blade',
            },
            {
              code: 'twitchtracker',
              name: 'TwitchTracker',
            },
            {
              code: 'sullygnome',
              name: 'SullyGnome',
            },
          ],
          [
            {
              code: 'refresh',
              name: this._("Refresh"),
              prefixIcon: 'fa fa-sync-alt',
            },
            {
              code: 'delete',
              name: this._('Delete'),
              prefixIcon: 'fa fa-trash',
            },
          ],
        ],
      };
    },

    /**
     * Page methods
     */
    methods: {
      contextMenuClickEvent ({ menu, row }) {
        switch (menu.code) {
          case 'socialblade':
            if (row) {
              window.open(`https://socialblade.com/twitch/user/${row.display_name}`, '_blank');
            }
            break;
          case 'twitchtracker':
            if (row) {
              window.open(`https://twitchtracker.com/${row.display_name}`, '_blank');
            }
            break;
          case 'sullygnome':
            if (row) {
              window.open(`https://sullygnome.com/channel/${row.display_name}`, '_blank');
            }
            break;
          case 'refresh':
            if (row) {
              this.refreshStreamers(row._id);
            }
            break;
          case 'delete':
            if (row) {
              this.deleteStreamers(row._id);
            }
            break;
        }
      },

      handlePageChange ({ currentPage, pageSize }) {
        this.tablePage.currentPage = currentPage;
        this.tablePage.pageSize = pageSize;
        this.getStreamers();
      },

      filterChange ({ property, values, datas }) {
        if (property != 'tags'){
          this.tableFilters[property] = values;
        } else {
          this.tableFilters[property] = datas[0];
        }
        this.getStreamers();
      },

      sortChange({ property, order }) {
        if (order) {
          let sortMethod = 1;
          if (order === 'desc') {
            sortMethod = -1;
          }
          this.tablePage.sort = `{"${property}": ${sortMethod}}`;
        } else {
          this.tablePage.sort = '';
        }
        this.getStreamers();
      },

      selectChange( {selection } ) {
        if (!_.isEmpty(selection)) {
          this.selectedStreamersId = selection.map(a => a._id);
        } else {
          this.selectedStreamersId = '';
        }
      },

      formatDateAgo({ cellValue }) {
        if (!cellValue) return "?";
        return moment(cellValue).fromNow();
      },

      dateLocal(date) {
        if (!date) return "?";
        return moment(date).local().format('HH:mm, DD.MM.YYYY');
      },

      addStreamers() {
        let query = this.createQuery;
        const formattedStreamers = this.valueStreamers.trim().replace(/\s\s+/g, ' ');
        query.streamers = _.split(formattedStreamers, ' ');
        if (formattedStreamers) {
          this.saveProcessing = true;
          this.$service.rest("/", query)
            .then((res) => {
              this.valueStreamers = '';
            });
        }
      },

      getStreamers() {
        this.$service.rest("/", this.createQuery, 'get')
          .then((res) => {
            this.tableData = res.streamers;
            this.tablePage.totalResult = res.itemsCount;
          });
      },

      refreshStreamers(id) {
        let ids = [];
        if (id) {
          ids.push(id);
        } else {
          ids = this.selectedStreamersId;
        }

        if (!_.isEmpty(ids)) {
          this.selectedStreamersId = '';
          let query = this.createQuery;
          query.streamers = ids;
          this.$service.rest("refresh", query);
        }
      },

      deleteStreamers(id) {
        let ids = [];
        if (id) {
          ids.push(id);
        } else {
          ids = this.selectedStreamersId;
        }

        if (!_.isEmpty(ids)) {
          this.selectedStreamersId = '';
          let query = this.createQuery;
          query.streamers = ids;
          this.$service.rest("/", query, "delete");
        }
      },

      getTags() {
        this.$service.rest("tags")
          .then((res) => {
            this.tagsList = res;
          });
      },

      afterCleanFilter() {
        if (!this.tableFilters.nickname) {
          this.getStreamers();
        }
      },


      saveRow(row) {
        this.$service.rest("/", {streamer: row}, "put");
        this.edit = _.mapValues(this.edit, () => false);
      }

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {

      [`/${urlPrefix}/updrem`](res) {
        const currentIds = this.tableData.map(a => a._id);
        const diffIds = _.intersection(currentIds, res.data.streamers);

        if (diffIds.length) {
          this.getStreamers();
          this.saveProcessing = false;
          toastr.success(this._("DataUpdatedSuccess"));
        } else {
          this.tablePage.totalResult = res.data.itemsCount;
        }
      },

      [`/${urlPrefix}/added`](res) {
        if ((Math.ceil(this.tablePage.totalResult / this.tablePage.pageSize) === this.tablePage.currentPage)
        || (this.tablePage.totalResult === 0)) {
          this.getStreamers();
        } else {
          this.tablePage.totalResult = res.data.itemsCount;
        }
        this.saveProcessing = false;
        toastr.success(this._("DataUpdatedSuccess"));
      },

      [`/${urlPrefix}/refreshAllStreamersStatus`](res) {
        if (this.autoRefresh) {
          this.getStreamers();
        }
      },


    },

    computed: {

      createQuery() {
        let query = {};

        let filters = {};
        if (this.tableFilters.nickname) {
          filters.display_name = { $regex: `.*${this.tableFilters.nickname}.*`, $options: 'i' };
        }
        if (!_.isEmpty(this.tableFilters.broadcaster_type)) {
          filters.broadcaster_type = { $in: this.tableFilters.broadcaster_type }
        }
        if (!_.isEmpty(this.tableFilters.sex)) {
          filters.sex = { $in: this.tableFilters.sex }
        }
        if (!_.isEmpty(this.tableFilters.tags)) {
          filters.tags = { $in: this.tableFilters.tags }
        }
        if (!_.isEmpty(this.tableFilters.isOnline)) {
          filters.isOnline = { $in: this.tableFilters.isOnline }
        }

        query.limit = this.tablePage.pageSize;
        query.offset = (this.tablePage.currentPage-1) * this.tablePage.pageSize;

        if (!_.isEmpty(filters)) {
          query.filter = filters;
        }

        if (!_.isEmpty(this.tablePage.sort)) {
          query.sort = this.tablePage.sort;
        }

        return query;
      },

    },

    created() {
      this.$service = new Service(urlPrefix, this);

      this.getStreamers();
      this.getTags();
    },

  };
</script>

<style lang="scss" scoped>
  a {
    color:inherit;
  }

  .form-group {
    flex-wrap: nowrap;
  }

  .man {
    color: #3bbeea;
    font-size: 35px;
  }

  .woman {
    color: #ff7fba;
    font-size: 35px;
  }

  .online {
    border-left: solid #00e606 4px;
    padding-left: 3px;
  }

  %formatter {
    display: block;
    margin-left: 15px;
    line-height: 2.6;
  }

  .column {
    float: left;
    width: 33.33%;
    label {
      @extend %formatter;
    }
  }

  /* Clear floats after the columns */
  .row-content:after {
    content: "";
    display: table;
    clear: both;
  }

  .readonly-span {
    @extend %formatter;
    margin-bottom: 5px;
  }

  .description {
    label {
      display: flex;
      margin: 0 15px 20px 15px;
      white-space: pre-wrap;
      a {
        margin-right: 10px;
        margin-bottom: 5px;
      }
      textarea {
        width: -webkit-fill-available !important;
        height: 94px;
        vertical-align: top;
      }
    }
  }

  .custom-control-label:before {
    background-color: transparent;
    border-radius: 2px;
    border: 2px solid #00a8e8;
  }
  .custom-checkbox .custom-control-input:checked~.custom-control-label::before{
    background-color: #2fc4fd;
  }

  .outline {
    width: 52px;
    padding: 6px 0px;
  }

</style>
