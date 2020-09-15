<template lang="pug">
  aside.nav-panel(:class="{ mini: minimized }")
    .menu
      .title {{ "General" | i18n }}
      ul
        router-link(tag="li", to="/")
          a(:title="_('Queue')")
            span.icon
              i.fa.fa-stream
            span.label {{ "Queue" | i18n }}

        router-link(tag="li", to="/recommendations")
          a(:title="_('Recommendations')")
            span.icon
              i.fa.fa-list-alt
            span.label {{ "Recommendations" | i18n }}

        router-link(tag="li", to="/marquee")
          a(:title="_('MarqueeText')")
            span.icon
              i.fa.fa-arrow-left
            span.label {{ "MarqueeText" | i18n }}

        router-link(tag="li", to="/streamers")
          a(:title="_('Streamers')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "Streamers" | i18n }}

        router-link(tag="li", to="/streamerscheck")
          a(:title="_('StreamersForCheck')")
            span.icon
              i.fa.fa-list
            span.label {{ "StreamersForCheck" | i18n }}

        router-link(tag="li", to="/obs")
          a(:title="_('ObsControl')")
            span.icon
              i.fa.fa-cogs
            span.label {{ "ObsControl" | i18n }}

      //.title {{ "Profile" | i18n }}
      //ul
        li
          a(href="/logout", :title="_('Logout')")
            span.icon
              i.fa.fa-sign-out-alt
            span.label {{ "Logout" | i18n }}

    //.footer

</template>

<script>

  export default {
    props: [
      "minimized"
    ]
  };

</script>

<style lang="scss">
</style>
