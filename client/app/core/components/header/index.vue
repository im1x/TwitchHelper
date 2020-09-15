<template lang="pug">
	section.page-header

		logo.left

		.menu-toggle.left(@click="toggleSidebar()")
			i.fa.fa-bars

		status-box.left

		user-box.right

</template>

<script>
	import Logo from "./logo";
	import StatusBox from "./status-box";
	import UserBox from "./user-box";

	export default {
		components: {
			Logo,
			StatusBox,
			UserBox
		},

		props: [
			"toggleSidebar"
		]

	};

</script>

<style lang="scss">
</style>
