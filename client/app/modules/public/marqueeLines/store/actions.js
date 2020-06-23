import Vue from "vue";

import Service from "../../../core/service";

let service = new Service("marqueelines", this);

export const increment = function ({ commit }) {
	service.emit("increment").then((newValue) => {
		commit("CHANGED_VALUE", newValue);
	});
};
