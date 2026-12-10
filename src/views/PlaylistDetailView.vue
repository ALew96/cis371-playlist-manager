<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlaylistStore } from '../stores/playlistStore'
import type { Song } from '../types/song'

const route = useRoute()
const router = useRouter()
const playlistStore = usePlaylistStore()

const playlistId = computed(() => String(route.params.id))

const playlist = computed(() =>
  playlistStore.playlists.find((entry) => entry.playlist_id === playlistId.value),
)

const songs = computed(() => playlistStore.getPlaylistSongs(playlistId.value))

const totalDuration = computed(() => songs.value.reduce((total, song) => total + song.duration, 0))

const selectedSong = ref(0)
const songMessage = ref('')
const editError = ref('')

const editing = ref(false)
const editName = ref('')
const editDescription = ref('')
const editPublic = ref(false)

// Temporary songs for testing until the music API is connected
const testSongs: Song[] = [
  {
    song_id: 1,
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    duration: 355,
    preview_url: '',
    cover_url: '',
  },
  {
    song_id: 2,
    title: 'Hotel California',
    artist: 'Eagles',
    duration: 390,
    preview_url: '',
    cover_url: '',
  },
  {
    song_id: 3,
    title: 'Dream On',
    artist: 'Aerosmith',
    duration: 268,
    preview_url: '',
    cover_url: '',
  },
]

function addSong() {
  songMessage.value = ''

  const song = testSongs.find((entry) => entry.song_id === selectedSong.value)

  if (!song) {
    songMessage.value = 'Please select a song.'
    return
  }

  const alreadyAdded = songs.value.some((entry) => entry.song_id === song.song_id)

  if (alreadyAdded) {
    songMessage.value = 'This song is already in your playlist.'
    return
  }

  playlistStore.addSongToPlaylist(playlistId.value, song)

  songMessage.value = `${song.title} was added to your playlist.`
  selectedSong.value = 0
}

function removeSong(song: Song) {
  playlistStore.removeSongFromPlaylist(playlistId.value, song.song_id)

  songMessage.value = `${song.title} was removed from your playlist.`
}

function startEditing() {
  if (!playlist.value) return

  editName.value = playlist.value.name
  editDescription.value = playlist.value.description
  editPublic.value = playlist.value.is_public

  editError.value = ''
  editing.value = true
}

function saveEdit() {
  editError.value = ''

  if (!editName.value.trim()) {
    editError.value = 'Playlist name cannot be empty.'
    return
  }

  if (editName.value.trim().length > 100) {
    editError.value = 'Playlist name cannot exceed 100 characters.'
    return
  }

  if (editDescription.value.trim().length > 500) {
    editError.value = 'Description cannot exceed 500 characters.'
    return
  }

  playlistStore.updatePlaylist(
    playlistId.value,
    editName.value.trim(),
    editDescription.value.trim(),
    editPublic.value,
  )

  editing.value = false
}

function cancelEdit() {
  editing.value = false
  editError.value = ''
}

function deletePlaylist() {
  if (!playlist.value) return

  const confirmed = window.confirm(
    `Are you sure you want to delete "${playlist.value.name}"? This cannot be undone.`,
  )

  if (!confirmed) return

  playlistStore.deletePlaylist(playlistId.value)

  router.push({ name: 'playlists' })
}

function formatDuration(duration: number) {
  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}
</script>

<template>
  <main>
    <RouterLink :to="{ name: 'playlists' }"> Back to My Playlists </RouterLink>

    <div v-if="playlist">
      <div v-if="editing">
        <h1>Edit Playlist</h1>

        <form @submit.prevent="saveEdit">
          <label>
            Playlist Name
            <input v-model="editName" placeholder="Playlist name" maxlength="100" />
          </label>

          <label>
            Description
            <textarea
              v-model="editDescription"
              placeholder="Playlist description"
              maxlength="500"
            ></textarea>
          </label>

          <label>
            <input type="checkbox" v-model="editPublic" />
            Public Playlist
          </label>

          <p v-if="editError" role="alert">
            {{ editError }}
          </p>

          <button type="submit">Save Changes</button>

          <button type="button" @click="cancelEdit">Cancel</button>
        </form>
      </div>

      <div v-else>
        <h1>{{ playlist.name }}</h1>

        <p>{{ playlist.description || 'No description provided.' }}</p>

        <p>{{ playlist.is_public ? 'Public' : 'Private' }}</p>

        <button @click="startEditing">Edit Playlist</button>

        <button @click="deletePlaylist">Delete Playlist</button>
      </div>

      <h2>Add a Song</h2>

      <select v-model="selectedSong" aria-label="Select a song" @change="songMessage = ''">
        <option :value="0">Select a song</option>

        <option v-for="song in testSongs" :key="song.song_id" :value="song.song_id">
          {{ song.title }} - {{ song.artist }}
        </option>
      </select>

      <button @click="addSong" :disabled="!selectedSong">Add Song</button>

      <p v-if="songMessage" role="status">
        {{ songMessage }}
      </p>

      <h2>Songs ({{ songs.length }})</h2>

      <p>Total Duration: {{ formatDuration(totalDuration) }}</p>

      <p v-if="songs.length === 0">No songs added yet.</p>

      <ol>
        <li v-for="(song, index) in songs" :key="song.song_id">
          {{ song.title }} - {{ song.artist }} ({{ formatDuration(song.duration) }})

          <button
            @click="playlistStore.moveSong(playlistId, song.song_id, 'up')"
            :disabled="index === 0"
          >
            Move Up
          </button>

          <button
            @click="playlistStore.moveSong(playlistId, song.song_id, 'down')"
            :disabled="index === songs.length - 1"
          >
            Move Down
          </button>

          <button @click="removeSong(song)">Remove</button>
        </li>
      </ol>
    </div>

    <div v-else>
      <h1>Playlist Not Found</h1>

      <p>This playlist does not exist or is no longer available.</p>
    </div>
  </main>
</template>
