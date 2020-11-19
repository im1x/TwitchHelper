"use strict";

require("es6-promise/auto");

import Vue from 'vue';
import App from "./core/App";
import store from './core/store';

import axios from "axios";
axios.defaults.headers.post["Content-Type"] = "application/json";

import Filters from "./core/filters";
import VueI18Next from "./core/i18next.js";
import VueSocketIO from 'vue-socket.io';

import 'bootstrap';

import XEUtils from 'xe-utils'
import VXETable from 'vxe-table';
import EnLocat from 'vxe-table/lib/locale/lang/en.min';
import VXETablePluginElement from 'vxe-table-plugin-element';

Vue.use(Filters);

Vue.use(VXETable, {
  i18n: (key, args) => XEUtils.template(XEUtils.get(EnLocat, key), args, { tmplRE: /\{([.\w[\]\s]+)\}/g })
})
VXETable.use(VXETablePluginElement);

Vue.use(new VueSocketIO({
  debug: false,
  connection: `http://${window.location.host}`,
  vuex: {
    store,
    //actionPrefix: 'SOCKET_',
    //mutationPrefix: 'SOCKET_',
  }
}));

Vue.use(VueI18Next, (i18next) => {
  let router = require("./core/router").default; // Load only after i18next initialized

  new Vue({
    el: "#app",
    components: {
      App
    },
    router,
    store,
    render: h => h("app")
  });
});
