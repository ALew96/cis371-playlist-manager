
<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'
import PreviewPlayerBar from './components/PreviewPlayerBar.vue'
import { useAuthStore } from './stores/authStore'

const auth = useAuthStore() //tells us who (if anyone) is logged in
const router = useRouter()

//Logs the user out, then sends them to the login page
async function handleLogout() {
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header>
    <img alt="Vue logo" class="logo" src="@/assets/logo.svg" width="125" height="125" />

    <div class="wrapper">
      <HelloWorld msg="You did it!" />

      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/search">Search</RouterLink>
        <RouterLink to="/playlists">My Playlists</RouterLink>
        <RouterLink to="/about">About</RouterLink>

        <!-- Shown when logged in -->
        <template v-if="auth.user">
          <span>Hi, {{ auth.user.displayName }}</span>
          <a href="#" @click.prevent="handleLogout">Log Out</a>
        </template>

        <!-- Shown when logged out -->
        <template v-else>
          <RouterLink :to="{ name: 'login' }">Log In</RouterLink>
          <RouterLink :to="{ name: 'register' }">Register</RouterLink>
        </template>
      </nav>
    </div>
  </header>

  <RouterView />
  <PreviewPlayerBar />
</template>

<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
