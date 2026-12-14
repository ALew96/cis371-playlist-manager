<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
  playlistStore.allPlaylists.find((entry) => entry.playlist_id === playlistId.value),
)
const isOwner = computed(() => playlistStore.isOwner(playlistId.value))
const songs = computed(() => playlistStore.getPlaylistSongs(playlistId.value))
const totalDuration = computed(() =>
  songs.value.reduce((total, song) => total + song.duration, 0),
)

const songMessage = ref('')
const editError = ref('')
const actionError = ref('')
const editing = ref(false)
const editName = ref('')
const editDescription = ref('')
const editPublic = ref(false)

watch([playlistId, isOwner], () => {
  editing.value = false
  editError.value = ''
  actionError.value = ''
  songMessage.value = ''
})

async function removeSong(song: Song) {
  if (!isOwner.value || playlistStore.saving) return

  songMessage.value = ''
  actionError.value = ''

  try {
    await playlistStore.removeSongFromPlaylist(playlistId.value, song.song_id)
    songMessage.value = `${song.title} was removed from your playlist.`
  } catch {
    actionError.value = 'Unable to remove song. Please try again.'
  }
}

async function moveSong(song: Song, direction: 'up' | 'down') {
  if (!isOwner.value || playlistStore.saving) return

  songMessage.value = ''
  actionError.value = ''

  try {
    await playlistStore.moveSong(playlistId.value, song.song_id, direction)
  } catch {
    actionError.value = 'Unable to reorder songs. Please try again.'
  }
}

function startEditing() {
  if (!playlist.value || !isOwner.value) return

  editName.value = playlist.value.name
  editDescription.value = playlist.value.description
  editPublic.value = playlist.value.is_public
  editError.value = ''
  actionError.value = ''
  editing.value = true
}

async function saveEdit() {
  if (!isOwner.value || playlistStore.saving) return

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

  try {
    await playlistStore.updatePlaylist(
      playlistId.value,
      editName.value.trim(),
      editDescription.value.trim(),
      editPublic.value,
    )
    editing.value = false
  } catch {
    editError.value = 'Unable to save playlist changes. Please try again.'
  }
}

function cancelEdit() {
  editing.value = false
  editError.value = ''
}

async function deletePlaylist() {
  if (!playlist.value || !isOwner.value || playlistStore.saving) return

  const confirmed = window.confirm(
    `Are you sure you want to delete "${playlist.value.name}"? This cannot be undone.`,
  )
  if (!confirmed) return

  actionError.value = ''

  try {
    await playlistStore.deletePlaylist(playlistId.value)
    await router.push({ name: 'playlists' })
  } catch {
    actionError.value = 'Unable to delete playlist. Please try again.'
  }
}

function formatDuration(duration: number) {
  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

async function previewSong(song: Song) {
  songMessage.value = ''
  actionError.value = ''

  try {
    await playerStore.togglePlay(song)
  } catch {
    actionError.value = 'Unable to play this song preview. Please try again.'
  }
}
</script>

<template>
  <main class="playlist-detail-page">
    <RouterLink class="back-link" :to="{ name: 'playlists' }">
      <span aria-hidden="true">←</span> Back to Playlists
    </RouterLink>

    <p v-if="playlistStore.loading" class="status-message" role="status">
      Loading playlist...
    </p>

    <section v-else-if="playlistStore.error && !playlist" class="notice notice-error" role="alert">
      <p>{{ playlistStore.error }}</p>
      <button class="button button-secondary" :disabled="playlistStore.saving" @click="playlistStore.loadPlaylists()">
        Reload Playlist
      </button>
    </section>

    <template v-else-if="playlist">
      <p v-if="playlistStore.saving" class="status-message" role="status">Saving changes...</p>

      <section v-if="actionError" class="notice notice-error" role="alert">
        {{ actionError }}
      </section>
      <section v-if="songMessage" class="notice notice-success" role="status">
        {{ songMessage }}
      </section>

      <section v-if="editing && isOwner" class="panel edit-playlist-panel">
        <p class="eyebrow">PLAYLIST SETTINGS</p>
        <h1>Edit Playlist</h1>
        <form class="playlist-form" @submit.prevent="saveEdit">
          <label>
            Playlist Name
            <input v-model="editName" placeholder="Playlist name" maxlength="100" :disabled="playlistStore.saving" />
          </label>

          <label>
            Description
            <textarea v-model="editDescription" placeholder="Playlist description" maxlength="500" rows="3" :disabled="playlistStore.saving" />
          </label>

          <label class="checkbox-label">
            <input v-model="editPublic" type="checkbox" :disabled="playlistStore.saving" />
            <span>Make this playlist public</span>
          </label>

          <p v-if="editError" class="form-error" role="alert">{{ editError }}</p>

          <div class="form-actions">
            <button class="button button-primary" type="submit" :disabled="playlistStore.saving">
              {{ playlistStore.saving ? 'Saving...' : 'Save Changes' }}
            </button>
            <button class="button button-secondary" type="button" :disabled="playlistStore.saving" @click="cancelEdit">
              Cancel
            </button>
          </div>
        </form>
      </section>

      <section v-else class="playlist-hero">
        <div class="playlist-hero-art" aria-hidden="true">
          <span>♫</span>
        </div>

        <div class="playlist-hero-content">
          <p class="eyebrow">PLAYLIST</p>
          <h1>{{ playlist.name }}</h1>
          <p class="playlist-hero-description">
            {{ playlist.description || 'No description provided.' }}
          </p>

          <div class="playlist-hero-meta">
            <span :class="['privacy-pill', playlist.is_public ? 'is-public' : 'is-private']">
              {{ playlist.is_public ? 'Public' : 'Private' }}
            </span>
            <span>{{ songs.length }} songs</span>
            <span>{{ formatDuration(totalDuration) }} total</span>
          </div>

          <div v-if="isOwner" class="form-actions hero-actions">
            <button class="button button-primary" :disabled="playlistStore.saving" @click="startEditing">
              Edit Playlist
            </button>
            <button class="button button-danger" :disabled="playlistStore.saving" @click="deletePlaylist">
              Delete Playlist
            </button>
          </div>
          <p v-else class="shared-note">You're viewing a public playlist shared by another user.</p>
        </div>
      </section>

      <section v-if="isOwner" class="add-songs-banner">
        <div>
          <h2>Add more music</h2>
          <p>Search the catalog and add tracks to this playlist.</p>
        </div>
        <RouterLink class="button button-secondary" to="/search">Search Songs</RouterLink>
      </section>

      <section class="playlist-tracks-section">
        <div class="section-heading section-heading-row">
          <div>
            <p class="eyebrow">YOUR MUSIC, IN ORDER</p>
            <h2>Tracks <span class="count-badge">{{ songs.length }}</span></h2>
          </div>
          <span class="track-total">{{ formatDuration(totalDuration) }} total</span>
        </div>

        <div v-if="songs.length === 0" class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">♫</div>
          <h3>This playlist is waiting for music</h3>
          <p v-if="isOwner">Search for songs and add the first track to your collection.</p>
          <p v-else>This public playlist doesn't have any songs yet.</p>
          <RouterLink v-if="isOwner" class="button button-primary" to="/search">Find Songs</RouterLink>
        </div>

        <ol v-else class="track-list">
          <li v-for="(song, index) in songs" :key="song.song_id" class="track-row">
            <span class="track-number">{{ String(index + 1).padStart(2, '0') }}</span>
            <img v-if="song.cover_url" :src="song.cover_url" :alt="`${song.title} album artwork`" class="track-cover" />
            <div v-else class="track-cover track-cover-placeholder" aria-hidden="true">♫</div>

            <div class="track-info">
              <strong>{{ song.title }}</strong>
              <span>{{ song.artist }}</span>
            </div>

            <span class="track-duration">{{ formatDuration(song.duration) }}</span>

            <div class="track-actions">
              <button class="button button-small button-secondary" :disabled="!song.preview_url" @click="previewSong(song)">
                {{
                  !song.preview_url
                    ? 'No Preview'
                    : playerStore.currentTrack?.song_id === song.song_id && playerStore.isPlaying
                      ? 'Pause'
                      : 'Preview'
                }}
              </button>

              <template v-if="isOwner">
                <button class="button button-small button-quiet" :aria-label="`Move ${song.title} up`" :disabled="index === 0 || playlistStore.saving" @click="moveSong(song, 'up')">
                  ↑
                </button>
                <button class="button button-small button-quiet" :aria-label="`Move ${song.title} down`" :disabled="index === songs.length - 1 || playlistStore.saving" @click="moveSong(song, 'down')">
                  ↓
                </button>
                <button class="button button-small button-quiet remove-button" :disabled="playlistStore.saving" @click="removeSong(song)">
                  Remove
                </button>
              </template>
            </div>
          </li>
        </ol>
      </section>
    </template>

    <section v-else class="empty-state not-found-state">
      <h1>Playlist Not Found</h1>
      <p>This playlist does not exist or is no longer available.</p>
      <RouterLink class="button button-primary" :to="{ name: 'playlists' }">Back to Playlists</RouterLink>
    </section>
  </main>
</template>
