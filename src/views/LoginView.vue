<script setup lang="ts">
//this file lets an existing user log in with email and password.
//fter a successful login, it sends the user to the page they originally
//tried to open (if any), or to "My Playlists" by default.

import { ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { FirebaseError } from 'firebase/app'
import { useAuthStore } from '../stores/authStore'

const auth = useAuthStore() //shared login state + login/logout functions
const route = useRoute() //current URL info (used to read ?redirect=...)
const router = useRouter() //used to navigate after logging in

//Form fields and page state
const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false) //true while waiting on Firebase; disables the button

//turns a Firebase error code into a friendly message for user.
//for security reasons, doesn't tell user if pw or userid is the incorrect one
function messageFor(e: unknown) {
  const code = e instanceof FirebaseError ? e.code : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.'
    default:
      return 'Login failed. Please try again.'
  }
}

// Runs when the form is submitted.
// 1) Checks the fields aren't empty
// 2) Asks Firebase to log in
// 3) Redirects on success, or shows an error message on failure
async function submit() {
  error.value = ''

  if (!email.value.trim() || !password.value) {
    error.value = 'Email and password are required.'
    return
  }

  loading.value = true
  try {
    await auth.login(email.value.trim(), password.value)

    //If the router sent the user here from a protected page, it adds
    //?redirect=/that/page to the URL. Only allow paths on our own site
    //(must start with "/" but not "//") so it can't redirect elsewhere.
    const redirect = route.query.redirect
    const target =
      typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        ? redirect
        : '/playlists'
    router.push(target)
  } catch (e) {
    error.value = messageFor(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main>
    <h1>Log In</h1>

    <!-- .prevent stops the browser from reloading the page on submit -->
    <form @submit.prevent="submit">
      <label>
        Email
        <input v-model="email" type="email" autocomplete="email" />
      </label>

      <label>
        Password
        <input v-model="password" type="password" autocomplete="current-password" />
      </label>

      <!-- role="alert" makes screen readers announce the error -->
      <p v-if="error" role="alert">{{ error }}</p>

      <!-- Disabled while loading to prevent double submits -->
      <button type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Log In' }}
      </button>
    </form>

    <p>
      Don't have an account?
      <RouterLink :to="{ name: 'register' }">Create one</RouterLink>
    </p>
  </main>
</template>