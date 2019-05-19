import Vue from "vue";

import Service from "../../../core/service";

let service = new Service("obs", this);

/*export const increment = function ({ commit }) {
	service.emit("increment").then((newValue) => {
		commit("CHANGED_VALUE", newValue);
	});
};*/

export const connectObs = function ({ commit }) {
    service.rest('connectObs');
};

export const disconnectObs = function ({ commit }) {
  service.rest('disconnectObs');
};
