<script setup lang="ts">
import { ref } from 'vue'
import { usePlaylistStore } from '../stores/playlistStore'
import type { Playlist } from '../types/playlist'
import type { Song } from '../types/song'

const playlistStore = usePlaylistStore()

const name = ref('')
const description = ref('')

const editingId = ref<string | null>(null)
const editName = ref('')
const editDescription = ref('')
const editPublic = ref(false)

const selectedSongs = ref<Record<string, number>>({})

// Temporary songs for testing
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

function addSong(playlistId: string) {
  const songId = selectedSongs.value[playlistId]

  const song = testSongs.find((song) => song.song_id === songId)

  if (!song) return

  playlistStore.addSongToPlaylist(playlistId, song)

  selectedSongs.value[playlistId] = 0
}

function formatDuration(duration: number) {
  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60

  return `${minutes}:${seconds.toString().padStart(2, '0')}`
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

        <h4>Add a Song</h4>

        <select v-model="selectedSongs[playlist.playlist_id]">
          <option :value="0">Select a song</option>

          <option v-for="song in testSongs" :key="song.song_id" :value="song.song_id">
            {{ song.title }} - {{ song.artist }}
          </option>
        </select>

        <button
          @click="addSong(playlist.playlist_id)"
          :disabled="!selectedSongs[playlist.playlist_id]"
        >
          Add Song
        </button>

        <h4>Songs ({{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }})</h4>

        <p v-if="playlistStore.getPlaylistSongs(playlist.playlist_id).length === 0">
          No songs added yet.
        </p>

        <ol>
          <li
            v-for="(song, index) in playlistStore.getPlaylistSongs(playlist.playlist_id)"
            :key="song.song_id"
          >
            {{ song.title }} - {{ song.artist }} ({{ formatDuration(song.duration) }})

            <button
              @click="playlistStore.moveSong(playlist.playlist_id, song.song_id, 'up')"
              :disabled="index === 0"
            >
              Move Up
            </button>

            <button
              @click="playlistStore.moveSong(playlist.playlist_id, song.song_id, 'down')"
              :disabled="index === playlistStore.getPlaylistSongs(playlist.playlist_id).length - 1"
            >
              Move Down
            </button>

            <button
              @click="playlistStore.removeSongFromPlaylist(playlist.playlist_id, song.song_id)"
            >
              Remove
            </button>
          </li>
        </ol>
      </div>
    </div>
  </main>
</template>
