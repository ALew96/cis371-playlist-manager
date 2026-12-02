<script setup lang="ts">
import { ref } from 'vue'
import { usePlaylistStore } from '../stores/playlistStore'
import type { Playlist } from '../types/playlist'

const playlistStore = usePlaylistStore()

const name = ref('')
const description = ref('')

const editingId = ref<string | null>(null)
const editName = ref('')
const editDescription = ref('')
const editPublic = ref(false)

function createPlaylist() {
  if (!name.value.trim()) return

  playlistStore.createPlaylist(name.value, description.value)

  name.value = ''
  description.value = ''
}

function startEditing(playlist: Playlist) {
  editingId.value = playlist.playlist_id
  editName.value = playlist.name
  editDescription.value = playlist.description
  editPublic.value = playlist.is_public
}

function saveEdit() {
  if (!editingId.value || !editName.value.trim()) return

  playlistStore.updatePlaylist(
    editingId.value,
    editName.value,
    editDescription.value,
    editPublic.value,
  )

  editingId.value = null
}

function cancelEdit() {
  editingId.value = null
}
</script>

<template>
  <main>
    <h1>My Playlists</h1>

    <form @submit.prevent="createPlaylist">
      <input v-model="name" placeholder="Playlist name" required />

      <input v-model="description" placeholder="Playlist description" />

      <button type="submit">Create Playlist</button>
    </form>

    <h2>Your Playlists</h2>

    <p v-if="playlistStore.playlists.length === 0">No playlists created yet.</p>

    <div v-for="playlist in playlistStore.playlists" :key="playlist.playlist_id">
      <div v-if="editingId === playlist.playlist_id">
        <input v-model="editName" />

        <input v-model="editDescription" />

        <label>
          <input type="checkbox" v-model="editPublic" />
          Public Playlist
        </label>

        <button @click="saveEdit">Save Changes</button>
        <button @click="cancelEdit">Cancel</button>
      </div>

      <div v-else>
        <h3>{{ playlist.name }}</h3>
        <p>{{ playlist.description }}</p>
        <p>{{ playlist.is_public ? 'Public' : 'Private' }}</p>

        <button @click="startEditing(playlist)">Edit Playlist</button>

        <button @click="playlistStore.deletePlaylist(playlist.playlist_id)">Delete Playlist</button>
      </div>
    </div>
  </main>
</template>
