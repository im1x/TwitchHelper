<template lang="pug">
  .container
    h2.title

    .input-group.mb-5.form-group(style='display: -webkit-inline-box')
      input.form-control(type="text" v-model='valueStreamers' @keyup.enter="addStreamersForCheck" :placeholder="_('SeparateNamesWithSpaces')")
      .input-group-append
        button.btn.btn-success(:disabled='saveProcessing' type="button"  @click='addStreamersForCheck')
          div(v-if='saveProcessing')
            span(class="spinner-border spinner-border-sm" role="status" aria-hidden="true")
            span  {{ 'Processing' | i18n }}
          span(v-else) {{ 'Add' | i18n }}

    .form-group
      input.form-control.inline-elem.mr-5(v-model="tableFilters.nickname" @keyup.enter="getStreamersForCheck" @input="afterCleanFilter" type="search" :placeholder="_('Search3dots')")

      .float-right
        button.btn.btn-success.mr-4(:disabled="!selectedStreamersId" type="button" @click="approveStreamers(null)")
          i.icon.fa.fa-check
          |  {{ 'Approve' | i18n }}
        button.btn.btn-danger(:disabled="!selectedStreamersId" type="button" @click="deleteStreamers(null)")
          i.icon.fa.fa-trash
          |  {{ 'Delete' | i18n }}

    vxe-table(
      show-overflow
      ref="xTable1"
      :data="tableData"
      :context-menu="{body: {options: bodyMenus}}"
      @context-menu-click="contextMenuClickEvent"
      @filter-change="filterChange"
      @sort-change="sortChange"
      @checkbox-change="selectChange"
      @checkbox-all="selectChange")

      vxe-table-column(type="checkbox" width="30")

      vxe-table-column(field="profile_image_url" width="60")
        template(v-slot="{ row }")
          img(:src="row.profile_image_url" style="width: 50px; padding: 12px 0")

      vxe-table-column(field="display_name" :title="_('Nickname')")
        template(v-slot="{ row }")
          a(:href="`https://www.twitch.tv/${row.display_name}`" target="_blank") {{ row.display_name }}

      vxe-table-column(field="followers_count" :title="_('Followers')" remote-sort=true formatter="formatNumberGroup" sortable)

      vxe-table-column(field="view_count" :title="_('Views')" remote-sort=true formatter="formatNumberGroup" sortable)

      vxe-table-column(field="broadcaster_type" :title="_('BroadcasterType')"
        :filters="[{label: _('Partner'), value: 'partner'}, {label: _('Affiliate'), value: 'affiliate'}, {label: _('Nothing'), value: ''}]")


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
  import VXETable from 'vxe-table';
  import XEUtils from 'xe-utils';

  const urlPrefix = 'streamerscheck';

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

        tableData: [],
        tablePage: {
          currentPage: 1,
          pageSize: 10,
          totalResult: 0,
          sort: '',
        },
        tableFilters: {
          nickname: '',
          broadcasterType: [],
        },
        selectedStreamersId: '',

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
              code: 'approve',
              name: this._("Approve"),
              prefixIcon: 'fa fa-check',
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
          case 'approve':
            if (row) {
              this.approveStreamers(row._id);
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
        this.getStreamersForCheck();
      },

      filterChange ({ values }) {
        this.tableFilters.broadcasterType = values;
        this.getStreamersForCheck();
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
        this.getStreamersForCheck();
      },

      selectChange( {selection } ) {
        if (!_.isEmpty(selection)) {
          this.selectedStreamersId = selection.map(a => a._id);
        } else {
          this.selectedStreamersId = '';
        }
      },

      addStreamersForCheck() {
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

      getStreamersForCheck() {
        this.$service.rest("/", this.createQuery, 'get')
          .then((res) => {
            this.tableData = res.streamers;
            this.tablePage.totalResult = res.itemsCount;
          });
      },

      approveStreamers(id) {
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
          this.$service.rest("approve", query)
            .then((res) => {
              this.tableData = res.streamers;
              this.tablePage.totalResult = res.itemsCount;
            });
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

      afterCleanFilter() {
        if (!this.tableFilters.nickname) {
          this.getStreamersForCheck();
        }
      },

    },

    /**
     * Socket handlers. Every property is an event handler
     */
    sockets: {
      [`/${urlPrefix}/apprem`](res) {
        const currentIds = this.tableData.map(a => a._id);
        const diffIds = _.intersection(currentIds, res.data.streamers);

        if (diffIds.length) {
          this.getStreamersForCheck();
          this.saveProcessing = false;
          toastr.success(this._("DataUpdatedSuccess"));
        } else {
          this.tablePage.totalResult = res.data.itemsCount;
        }
      },

      [`/${urlPrefix}/added`](res) {
        if ((Math.ceil(this.tablePage.totalResult / this.tablePage.pageSize) === this.tablePage.currentPage)
        || (this.tablePage.totalResult === 0)) {
          this.getStreamersForCheck();
        } else {
          this.tablePage.totalResult = res.data.itemsCount;
        }
        this.saveProcessing = false;
        toastr.success(this._("DataUpdatedSuccess"));
      },

    },

    computed: {

      createQuery() {
        let query = {};

        let filters = {};
        if (this.tableFilters.nickname) {
          filters.display_name = { $regex: `.*${this.tableFilters.nickname}.*`, $options: 'i' };
        }
        if (!_.isEmpty(this.tableFilters.broadcasterType)) {
          filters.broadcaster_type = { $in: this.tableFilters.broadcasterType }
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

      this.getStreamersForCheck();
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

/*  .reverse-table {
    .vxe-body--row {
      .vxe-body--column {
        &:first-child {
          background-color: #f8f8f9;
        }
      }
    }
  }*/

</style>
