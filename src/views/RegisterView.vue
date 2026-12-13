<script setup lang="ts">
//this file lets a new user create an account
//On success, Firebase logs them in automatically, a profile document is
//saved to Firestore at users/{uid} (see authStore.register), and the user
//is sent to "My Playlists"

import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { FirebaseError } from 'firebase/app'
import { useAuthStore } from '../stores/authStore'

const auth = useAuthStore() //shared login state + register function
const router = useRouter() //used to navigate after registering

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('') //message shown to the user when something goes wrong
const loading = ref(false) //true while waiting on Firebase; disables the button

//turns a Firebase error code into a friendly message
function messageFor(e: unknown) {
  const code = e instanceof FirebaseError ? e.code : ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.'
    default:
      return 'Registration failed. Please try again.'
  }
}

//Runs when the form is submitted
// 1) Validates the fields on our side first (quick feedback, no network call)
// 2) Asks Firebase to create the account and saves the user profile
// 3) Redirects on success, or shows an error message on failure
async function submit() {
  error.value = ''
  const name = username.value.trim()

  //Client-side checks. Firebase also enforces the 6-character password
  //minimum, but checking here gives the user a faster, clearer message
  if (name.length < 3 || name.length > 30) {
    error.value = 'Username must be between 3 and 30 characters.'
    return
  }
  if (!email.value.trim()) {
    error.value = 'Email is required.'
    return
  }
  if (password.value.length < 6) {
    error.value = 'Password must be at least 6 characters.'
    return
  }
  if (password.value !== confirmPassword.value) {
    error.value = 'Passwords do not match.'
    return
  }

  loading.value = true
  try {
    await auth.register(email.value.trim(), password.value, name)
    router.push('/playlists')
  } catch (e) {
    error.value = messageFor(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main>
    <h1>Create Account</h1>

    <!-- .prevent stops the browser from reloading the page on submit -->
    <form @submit.prevent="submit">
      <label>
        Username
        <input v-model="username" autocomplete="username" maxlength="30" />
      </label>

      <label>
        Email
        <input v-model="email" type="email" autocomplete="email" />
      </label>

      <label>
        Password
        <input v-model="password" type="password" autocomplete="new-password" />
      </label>

      <label>
        Confirm Password
        <input v-model="confirmPassword" type="password" autocomplete="new-password" />
      </label>

      <!-- role="alert" makes screen readers announce the error -->
      <p v-if="error" role="alert">{{ error }}</p>

      <!-- Disabled while loading to prevent double submits -->
      <button type="submit" :disabled="loading">
        {{ loading ? 'Creating account...' : 'Create Account' }}
      </button>
    </form>

    <p>
      Already have an account?
      <RouterLink :to="{ name: 'login' }">Log in</RouterLink>
    </p>
  </main>
</template>