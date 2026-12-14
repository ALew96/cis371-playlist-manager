<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePlaylistStore } from '../stores/playlistStore'

const playlistStore = usePlaylistStore()

const name = ref('')
const description = ref('')
const formError = ref('')

const searchQuery = ref('')
const privacyFilter = ref('all')
const sortBy = ref('newest')

const filteredPlaylists = computed(() => {
  let playlists = [...playlistStore.playlists]

  const query = searchQuery.value.trim().toLowerCase()

  if (query) {
    playlists = playlists.filter(
      (playlist) =>
        playlist.name.toLowerCase().includes(query) ||
        playlist.description.toLowerCase().includes(query),
    )
  }

  if (privacyFilter.value === 'public') {
    playlists = playlists.filter((playlist) => playlist.is_public)
  }

  if (privacyFilter.value === 'private') {
    playlists = playlists.filter((playlist) => !playlist.is_public)
  }

  switch (sortBy.value) {
    case 'name-asc':
      playlists.sort((a, b) => a.name.localeCompare(b.name))
      break

    case 'name-desc':
      playlists.sort((a, b) => b.name.localeCompare(a.name))
      break

    case 'oldest':
      playlists.sort(
        (a, b) => new Date(a.date_created).getTime() - new Date(b.date_created).getTime(),
      )
      break

    default:
      playlists.sort(
        (a, b) => new Date(b.date_created).getTime() - new Date(a.date_created).getTime(),
      )
  }

  return playlists
})

async function createPlaylist() {
  formError.value = ''

  if (!name.value.trim()) {
    formError.value = 'Playlist name cannot be empty.'
    return
  }

  if (name.value.trim().length > 100) {
    formError.value = 'Playlist name cannot exceed 100 characters.'
    return
  }

  if (description.value.trim().length > 500) {
    formError.value = 'Description cannot exceed 500 characters.'
    return
  }

  try {
    await playlistStore.createPlaylist(name.value.trim(), description.value.trim())

    name.value = ''
    description.value = ''
  } catch {
    formError.value = 'Unable to create playlist. Please try again.'
  }
}

function getTotalDuration(playlistId: string) {
  const songs = playlistStore.getPlaylistSongs(playlistId)

  const duration = songs.reduce((total, song) => total + song.duration, 0)

  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}

function resetFilters() {
  searchQuery.value = ''
  privacyFilter.value = 'all'
  sortBy.value = 'newest'
}
</script>

<template>
  <main>
    <h1>My Playlists</h1>

    <p v-if="playlistStore.loading" role="status">Loading playlists...</p>

    <div v-if="playlistStore.error" role="alert">
      <p>{{ playlistStore.error }}</p>

      <button
        :disabled="playlistStore.loading || playlistStore.saving"
        @click="playlistStore.loadPlaylists()"
      >
        Reload Playlists
      </button>
    </div>

    <h2>Create a Playlist</h2>

    <form @submit.prevent="createPlaylist">
      <label>
        Playlist Name
        <input
          v-model="name"
          placeholder="Playlist name"
          maxlength="100"
          :disabled="playlistStore.saving"
        />
      </label>

      <label>
        Description
        <textarea
          v-model="description"
          placeholder="Playlist description"
          maxlength="500"
          :disabled="playlistStore.saving"
        ></textarea>
      </label>

      <p v-if="formError" role="alert">
        {{ formError }}
      </p>

      <button type="submit" :disabled="playlistStore.loading || playlistStore.saving">
        {{ playlistStore.saving ? 'Saving...' : 'Create Playlist' }}
      </button>
    </form>

    <h2>Your Playlists ({{ playlistStore.playlists.length }})</h2>

    <div v-if="playlistStore.playlists.length > 0">
      <label>
        Search
        <input v-model="searchQuery" placeholder="Search playlists" />
      </label>

      <label>
        Privacy
        <select v-model="privacyFilter">
          <option value="all">All Playlists</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
      </label>

      <label>
        Sort By
        <select v-model="sortBy">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
        </select>
      </label>

      <button @click="resetFilters">Reset Filters</button>

      <p>
        Showing {{ filteredPlaylists.length }} of {{ playlistStore.playlists.length }} playlists
      </p>
    </div>

    <template v-if="!playlistStore.loading && !playlistStore.error">
      <p v-if="playlistStore.playlists.length === 0">No playlists created yet.</p>

      <p v-else-if="filteredPlaylists.length === 0" role="status">
        No playlists match your search or filters.
      </p>
    </template>

    <div v-for="playlist in filteredPlaylists" :key="playlist.playlist_id">
      <h3>
        <RouterLink
          :to="{
            name: 'playlist-detail',
            params: { id: playlist.playlist_id },
          }"
        >
          {{ playlist.name }}
        </RouterLink>
      </h3>

      <p>
        {{ playlist.description || 'No description provided.' }}
      </p>

      <p>
        {{ playlist.is_public ? 'Public' : 'Private' }}
      </p>

      <p>
        Songs:
        {{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }}
      </p>

      <p>
        Total Duration:
        {{ getTotalDuration(playlist.playlist_id) }}
      </p>

      <p>Created: {{ formatDate(playlist.date_created) }}</p>

      <RouterLink
        :to="{
          name: 'playlist-detail',
          params: { id: playlist.playlist_id },
        }"
      >
        View Playlist
      </RouterLink>

      <hr />
    </div>

    <h2>Public Playlists ({{ playlistStore.publicPlaylists.length }})</h2>

    <p>Discover playlists shared by other users.</p>

    <p
      v-if="
        !playlistStore.loading && !playlistStore.error && playlistStore.publicPlaylists.length === 0
      "
    >
      No public playlists available yet.
    </p>

    <div v-for="playlist in playlistStore.publicPlaylists" :key="playlist.playlist_id">
      <h3>
        <RouterLink
          :to="{
            name: 'playlist-detail',
            params: { id: playlist.playlist_id },
          }"
        >
          {{ playlist.name }}
        </RouterLink>
      </h3>

      <p>
        {{ playlist.description || 'No description provided.' }}
      </p>

      <p>Public</p>

      <p>
        Songs:
        {{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }}
      </p>

      <p>
        Total Duration:
        {{ getTotalDuration(playlist.playlist_id) }}
      </p>

      <p>Created: {{ formatDate(playlist.date_created) }}</p>

      <RouterLink
        :to="{
          name: 'playlist-detail',
          params: { id: playlist.playlist_id },
        }"
      >
        View Playlist
      </RouterLink>

      <hr />
    </div>
  </main>
</template>
