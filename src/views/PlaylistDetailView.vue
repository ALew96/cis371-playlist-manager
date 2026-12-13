
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlaylistStore } from '../stores/playlistStore'
import { usePlayerStore } from '../stores/playerStore'
import type { Song } from '../types/song'

const route = useRoute()
const router = useRouter()
const playlistStore = usePlaylistStore()
const playerStore = usePlayerStore()

const playlistId = computed(() => String(route.params.id))

const playlist = computed(() =>
  playlistStore.playlists.find((entry) => entry.playlist_id === playlistId.value),
)

const songs = computed(() => playlistStore.getPlaylistSongs(playlistId.value))

const totalDuration = computed(() =>
  songs.value.reduce((total, song) => total + song.duration, 0),
)

const songMessage = ref('')
const editError = ref('')

const editing = ref(false)
const editName = ref('')
const editDescription = ref('')
const editPublic = ref(false)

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

async function previewSong(song: Song) {
  songMessage.value = ''

  try {
    await playerStore.togglePlay(song)
  } catch {
    songMessage.value = 'Unable to play this song preview. Please try again.'
  }
}
</script>

<template>
  <main>
    <RouterLink :to="{ name: 'playlists' }">Back to My Playlists</RouterLink>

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

      <h2>Add Songs</h2>

      <p>Search the music catalog to find and add songs to your playlist.</p>

      <RouterLink to="/search">Search for Songs</RouterLink>

      <p v-if="songMessage" role="status">
        {{ songMessage }}
      </p>

      <h2>Songs ({{ songs.length }})</h2>

      <p>Total Duration: {{ formatDuration(totalDuration) }}</p>

      <p v-if="songs.length === 0">No songs added yet.</p>

      <ol>
        <li v-for="(song, index) in songs" :key="song.song_id" class="song-row">
          <img
            v-if="song.cover_url"
            :src="song.cover_url"
            :alt="`${song.title} album artwork`"
            class="song-cover"
          />

          <div class="song-info">
            <strong>{{ song.title }}</strong>

            <p>{{ song.artist }} — {{ formatDuration(song.duration) }}</p>

            <div class="song-actions">
              <button
                :disabled="!song.preview_url"
                @click="previewSong(song)"
              >
                {{
                  !song.preview_url
                    ? 'No Preview'
                    : playerStore.currentTrack?.song_id === song.song_id &&
                        playerStore.isPlaying
                      ? 'Pause'
                      : 'Preview'
                }}
              </button>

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
            </div>
          </div>
        </li>
      </ol>
    </div>

    <div v-else>
      <h1>Playlist Not Found</h1>

      <p>This playlist does not exist or is no longer available.</p>
    </div>
  </main>
</template>

<style scoped>
.song-row {
  margin: 0.75rem 0;
}

.song-cover {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
  vertical-align: middle;
  margin-right: 0.75rem;
}

.song-info {
  display: inline-block;
  vertical-align: middle;
}

.song-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-top: 0.25rem;
}
</style>
