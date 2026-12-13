import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)

  //resolves once Firebase has checked whether someone is already logged in
  let markReady!: () => void
  const ready = new Promise<void>((resolve) => (markReady = resolve)) //check for saved login

  //calls when user logs in or out, keeping 'user' up to date
  onAuthStateChanged(auth, (firebaseUser) => {
    user.value = firebaseUser
    markReady()
  })

  async function register(email: string, password: string, username: string) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: username })
    await setDoc(doc(db, 'users', cred.user.uid), {
      username,
      email,
      date_created: serverTimestamp(),
    })
  }

  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password)
  }

  async function logout() {
    await signOut(auth)
  }

  return { user, ready, register, login, logout }
})