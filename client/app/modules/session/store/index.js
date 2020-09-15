import { ADD_MESSAGE, ADD_NOTIFICATION, SET_USER, OBS_STATUS } from './types';

const state = {
	user: null,
	notifications: [
		{ id: 1, text: "Something happened!", time: 1, user: null }
	],
	messages: [],
  obsStatus: false
};

const mutations = {
	[ADD_MESSAGE] (state, item) {
		state.messages.splice(0);
		state.messages.push(item);
	},

	[ADD_NOTIFICATION] (state, item) {
		state.notifications.splice(0);
		state.notifications.push(item);
	},

	[SET_USER] (state, user) {
		state.user = user;
	},

  [OBS_STATUS] (state, status) {
	  state.obsStatus = status;
  }

};

import * as getters from "./getters";
import * as actions from "./actions";

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations
};
