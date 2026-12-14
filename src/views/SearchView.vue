<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Song } from '@/types/song'
import {
  searchTracks,
  searchArtists,
  searchAlbums,
  getArtistTopTracks,
  getAlbumTracks,
  type ArtistResult,
  type AlbumResult,
} from '@/services/deezerService'
import { usePlayerStore } from '@/stores/playerStore'
import { usePlaylistStore } from '@/stores/playlistStore'
import { useAuthStore } from '@/stores/authStore'

const playerStore = usePlayerStore()
const playlistStore = usePlaylistStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const activeTab = ref<'tracks' | 'artists' | 'albums'>('tracks')
const isLoading = ref(false)
const errorMessage = ref('')
const addError = ref('')

const trackResults = ref<Song[]>([])
const artistResults = ref<ArtistResult[]>([])
const albumResults = ref<AlbumResult[]>([])
const subHeader = ref('')

// Track selected playlist per song row for "Add to Playlist"
const selectedPlaylists = ref<Record<number, string>>({})
const addedFeedback = ref<Record<number, string>>({})
const addingSongId = ref<number | null>(null)

let debounceTimer: number | undefined

watch(
  () => authStore.user?.uid,
  () => {
    selectedPlaylists.value = {}
    addedFeedback.value = {}
    addError.value = ''
  },
)

watch([searchQuery, activeTab], () => {
  window.clearTimeout(debounceTimer)
  subHeader.value = ''

  if (!searchQuery.value.trim()) {
    trackResults.value = []
    artistResults.value = []
    albumResults.value = []
    return
  }

  debounceTimer = window.setTimeout(() => {
    runSearch()
  }, 350)
})

async function runSearch() {
  isLoading.value = true
  errorMessage.value = ''

  try {
    if (activeTab.value === 'tracks') {
      trackResults.value = await searchTracks(searchQuery.value)
    } else if (activeTab.value === 'artists') {
      artistResults.value = await searchArtists(searchQuery.value)
    } else {
      albumResults.value = await searchAlbums(searchQuery.value)
    }
  } catch {
    errorMessage.value = 'Could not fetch music catalog right now. Please try again.'
  } finally {
    isLoading.value = false
  }
}

async function openArtistTracks(artist: ArtistResult) {
  isLoading.value = true

  try {
    trackResults.value = await getArtistTopTracks(artist.id)
    subHeader.value = `Top Tracks by ${artist.name}`
    activeTab.value = 'tracks'
  } finally {
    isLoading.value = false
  }
}

async function openAlbumTracks(album: AlbumResult) {
  isLoading.value = true

  try {
    trackResults.value = await getAlbumTracks(album.id, album.cover_medium)
    subHeader.value = `Album: ${album.title} — ${album.artist}`
    activeTab.value = 'tracks'
  } finally {
    isLoading.value = false
  }
}

async function handleAddSong(song: Song) {
  addError.value = ''

  if (!authStore.user || playlistStore.saving || playlistStore.loading) {
    return
  }

  const selectedId = selectedPlaylists.value[song.song_id]

  const playlistId = playlistStore.playlists.some((playlist) => playlist.playlist_id === selectedId)
    ? selectedId
    : playlistStore.playlists[0]?.playlist_id

  if (!playlistId) return

  addingSongId.value = song.song_id

  const userId = authStore.user.uid

  try {
    const added = await playlistStore.addSongToPlaylist(playlistId, song)

    if (authStore.user?.uid !== userId) return

    addedFeedback.value[song.song_id] = added ? 'Added!' : 'Already Added'

    window.setTimeout(() => {
      if (authStore.user?.uid === userId) {
        addedFeedback.value[song.song_id] = ''
      }
    }, 1500)
  } catch {
    if (authStore.user?.uid === userId) {
      addError.value = playlistStore.error || 'Unable to add this song. Please try again.'
    }
  } finally {
    addingSongId.value = null
  }
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60

  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>

<template>
  <main class="search-page">
    <h1>Search Music</h1>

    <div class="search-controls">
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Search songs, artists, or albums..."
        class="search-input"
      />

      <div class="tabs">
        <button :class="{ active: activeTab === 'tracks' }" @click="activeTab = 'tracks'">
          Songs
        </button>

        <button :class="{ active: activeTab === 'artists' }" @click="activeTab = 'artists'">
          Artists
        </button>

        <button :class="{ active: activeTab === 'albums' }" @click="activeTab = 'albums'">
          Albums
        </button>
      </div>
    </div>

    <p v-if="isLoading">Searching...</p>

    <p v-if="errorMessage" class="error" role="alert">
      {{ errorMessage }}
    </p>

    <p v-if="addError" class="error" role="alert">
      {{ addError }}
    </p>

    <p v-if="authStore.user && playlistStore.error && !addError" class="error" role="alert">
      {{ playlistStore.error }}
    </p>

    <h2 v-if="subHeader">{{ subHeader }}</h2>

    <!-- Songs List -->
    <div v-if="activeTab === 'tracks' && trackResults.length" class="results-list">
      <div v-for="song in trackResults" :key="song.song_id" class="result-row">
        <img :src="song.cover_url" alt="" class="thumb" />

        <div class="meta">
          <div class="song-title">{{ song.title }}</div>

          <div class="song-sub">{{ song.artist }} • {{ formatDuration(song.duration) }}</div>
        </div>

        <div class="actions">
          <button :disabled="!song.preview_url" @click="playerStore.togglePlay(song)">
            {{
              !song.preview_url
                ? 'No Preview'
                : playerStore.currentTrack?.song_id === song.song_id && playerStore.isPlaying
                  ? 'Pause'
                  : 'Preview'
            }}
          </button>

          <span v-if="!authStore.user" class="hint">
            <RouterLink :to="{ name: 'login', query: { redirect: '/search' } }">
              Log in
            </RouterLink>
            to add songs
          </span>

          <span v-else-if="playlistStore.loading" class="hint"> Loading playlists... </span>

          <template v-else-if="playlistStore.playlists.length">
            <select
              v-model="selectedPlaylists[song.song_id]"
              :disabled="playlistStore.saving"
              @change="addedFeedback[song.song_id] = ''"
            >
              <option disabled value="">Select a playlist</option>

              <option
                v-for="pl in playlistStore.playlists"
                :key="pl.playlist_id"
                :value="pl.playlist_id"
              >
                {{ pl.name }}
              </option>
            </select>

            <button
              :disabled="playlistStore.saving || playlistStore.loading"
              @click="handleAddSong(song)"
            >
              {{
                addingSongId === song.song_id ? 'Adding...' : addedFeedback[song.song_id] || '+ Add'
              }}
            </button>
          </template>

          <span v-else class="hint">
            <RouterLink :to="{ name: 'playlists' }"> Create a playlist </RouterLink>
            first to add songs
          </span>
        </div>
      </div>
    </div>

    <!-- Artists Grid -->
    <div v-if="activeTab === 'artists' && artistResults.length" class="grid">
      <div
        v-for="artist in artistResults"
        :key="artist.id"
        class="card"
        @click="openArtistTracks(artist)"
      >
        <img :src="artist.picture_medium" alt="" class="card-img" />
        <div class="card-title">{{ artist.name }}</div>
        <small>View Top Tracks</small>
      </div>
    </div>

    <!-- Albums Grid -->
    <div v-if="activeTab === 'albums' && albumResults.length" class="grid">
      <div
        v-for="album in albumResults"
        :key="album.id"
        class="card"
        @click="openAlbumTracks(album)"
      >
        <img :src="album.cover_medium" alt="" class="card-img" />
        <div class="card-title">{{ album.title }}</div>
        <small>{{ album.artist }}</small>
      </div>
    </div>
  </main>
</template>

<style scoped>
.search-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 1.5rem 1rem 6rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem;
  font-size: 1rem;
  margin-bottom: 0.75rem;
}

.tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.tabs button.active {
  font-weight: bold;
  text-decoration: underline;
}

.result-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.6rem 0;
  border-bottom: 1px solid #2c2c2c;
}

.thumb {
  width: 50px;
  height: 50px;
  border-radius: 4px;
}

.meta {
  flex: 1;
}

.song-title {
  font-weight: 600;
}

.song-sub,
.hint {
  font-size: 0.85rem;
  opacity: 0.8;
}

.actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 1rem;
}

.card {
  cursor: pointer;
  text-align: center;
  padding: 0.75rem;
  border: 1px solid #333;
  border-radius: 8px;
}

.card-img {
  width: 100%;
  border-radius: 6px;
}

.error {
  color: #ff6b6b;
}
</style>
