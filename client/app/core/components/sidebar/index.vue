<template lang="pug">
  aside.nav-panel(:class="{ mini: minimized }")
    .menu
      .title {{ "General" | i18n }}
      ul
        router-link(tag="li", to="/")
          a(:title="_('Home')")
            span.icon
              i.fa.fa-home
            span.label {{ "Home" | i18n }}

        router-link(tag="li", to="/obs")
          a(:title="_('ObsControl')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "ObsControl" | i18n }}

        router-link(tag="li", to="/queue")
          a(:title="_('Queue')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "Queue" | i18n }}

        router-link(tag="li", to="/recommendations")
          a(:title="_('Recommendations')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "Recommendations" | i18n }}

        router-link(tag="li", to="/marquee")
          a(:title="_('MarqueeText')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "MarqueeText" | i18n }}

        router-link(tag="li", to="/streamerscheck")
          a(:title="_('StreamersForCheck')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "StreamersForCheck" | i18n }}

        router-link(tag="li", to="/streamers")
          a(:title="_('Streamers')")
            span.icon
              i.fa.fa-tasks
            span.label {{ "Streamers" | i18n }}

        router-link(tag="li", to="/devices")
          a(:title="_('Devices')")
            span.icon
              i.fa.fa-tablet
            span.label {{ "Devices" | i18n }}

        router-link(tag="li", to="/posts")
          a(:title="_('Posts')")
            span.icon
              i.fa.fa-comments
            span.label {{ "Posts" | i18n }}

      .title {{ "Profile" | i18n }}
      ul
        li
          a(href="/logout", :title="_('Logout')")
            span.icon
              i.fa.fa-sign-out
            span.label {{ "Logout" | i18n }}

    .footer
      .social
        a(href="", target="_blank")
          i.fa.fa-facebook
        a(href="https://twitter.com/Icebobcsi", target="_blank")
          i.fa.fa-twitter
        a(href="https://github.com/icebob/vue-express-mongo-boilerplate", target="_blank")
          i.fa.fa-github
      .copyright &copy; Copyright, 2016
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
