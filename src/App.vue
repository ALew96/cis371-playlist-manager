<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'
import AppSidebar from './components/AppSideBar.vue'
import PreviewPlayerBar from './components/PreviewPlayerBar.vue'

const route = useRoute()

const pageTitle = computed(() => {
  switch (route.name) {
    case 'home':
      return 'Home'
    case 'search':
      return 'Discover Music'
    case 'playlists':
      return 'My Playlists'
    case 'playlist-detail':
      return 'Playlist Details'
    case 'about':
      return 'About Muse'
    case 'login':
      return 'Welcome Back'
    case 'register':
      return 'Create Your Account'
    default:
      return 'Muse'
  }
})
</script>

<template>
  <div class="app-shell">
    <AppSidebar />

    <div class="app-main">
      <header class="topbar">
        <span class="topbar-title">{{ pageTitle }}</span>
        <span class="topbar-status">Your music. Your collection.</span>
      </header>

      <RouterView />
    </div>
  </div>

  <PreviewPlayerBar />
</template>
