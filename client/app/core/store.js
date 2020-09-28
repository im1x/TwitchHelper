import Vue from "vue";
import Vuex from "vuex";

import session from "../modules/session/store";
//import devices from "../modules/devices/store";
//import posts from "../modules/posts/store";
//import counter from "../modules/counter/store";
import profile from "../modules/profile/store";
import qwe from "../modules/qwe/store";
//import obs from "../modules/obs/store";
//import marquee from "../modules/marquee/store";

Vue.use(Vuex);

export default new Vuex.Store({
	modules: {
		session,
/*		counter,
		devices,
		posts,*/
		profile,
    qwe,
    /*obs,
    marquee*/
	}
});
