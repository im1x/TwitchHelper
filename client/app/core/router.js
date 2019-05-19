'use strict';

import Vue from 'vue';
import Router from 'vue-router';
import Home from '../modules/home';
import Qwe from '../modules/qwe';
import Obs from '../modules/obs';

Vue.use(Router);

export default new Router({
  routes: [
    { path: "/", component: Home },
    { path: "/qwe", component: Qwe },
    { path: "/obs", component: Obs },
    // { path: "/users", component: User, meta: { needRole: "admin" } },
    //{ path: "*", component: NotFound }
  ]
});
