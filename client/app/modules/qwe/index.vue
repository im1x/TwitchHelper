<template lang="pug">
	.container
		h2.title {{ "Demo" | i18n }}

		h3 {{ count }}
		button.button.success(@click="inc")
			span.icon
				i.fa.fa-arrow-up
			span {{ "Increment" | i18n }}
		br
		br

</template>

<script>
	import { mapActions, mapGetters } from "vuex";
	import Service from "../../core/service";

  const urlPrefix = 'qwe';

	export default {
		/**
		 * Computed getters
		 */
		 computed: mapGetters(urlPrefix, [
			 "count"
		 ]),

		/**
		 * Page methods
		 */
		methods: {
			/**
			 * Actions from store
			 */
			...mapActions(urlPrefix, [
				"getValue",
				"increment",
				"changedValue"
			]),

			/**
			 * Increment counter
			 */
			inc() {
				this.increment();
			},
		},

		/**
		 * Socket handlers. Every property is an event handler
		 */
    sockets: {
      connect: function () {
        console.log('_____________________socket connected');
      },
      customEmit: function (data) {
        console.log('this method was fired by the socket server. eg: io.emit("customEmit", data)')
      }/*,
      changed(data) {
        console.log('_____________________ EEEEEE_1');
        //this.socketMessage = data
      },*/
    },

		created() {
			this.$service = new Service(urlPrefix, this);

			// Get the latest value of counter
			this.getValue();
		},

    mounted() {
      this.sockets.subscribe(`/${urlPrefix}/changed`, (res) => {
        console.log("Counter changed to " + res.data + (res.user ? " by " + res.user.fullName : ""));
        this.changedValue(res.data);
      });
    }

	};
</script>

<style lang="scss" scoped>
</style>
