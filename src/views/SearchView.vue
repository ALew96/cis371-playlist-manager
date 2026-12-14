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

const selectedPlaylists = ref<Record<number, string>>({})
const addedFeedback = ref<Record<number, string>>({})
const addingSongId = ref<number | null>(null)

let debounceTimer: number | undefined
let skipNextSearch = false

watch(
  () => authStore.user?.uid,
  () => {
    selectedPlaylists.value = {}
    addedFeedback.value = {}
    addError.value = ''
  },
)

watch([searchQuery, activeTab], () => {
  // Prevent a general search from replacing artist or album tracks.
  if (skipNextSearch) {
    skipNextSearch = false
    return
  }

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
  window.clearTimeout(debounceTimer)
  isLoading.value = true
  errorMessage.value = ''

  try {
    trackResults.value = await getArtistTopTracks(artist.id)
    subHeader.value = `Top Tracks by ${artist.name}`

    skipNextSearch = true
    activeTab.value = 'tracks'
  } catch {
    errorMessage.value = "Could not load this artist's tracks. Please try again."
  } finally {
    isLoading.value = false
  }
}

async function openAlbumTracks(album: AlbumResult) {
  window.clearTimeout(debounceTimer)
  isLoading.value = true
  errorMessage.value = ''

  try {
    trackResults.value = await getAlbumTracks(album.id, album.cover_medium)
    subHeader.value = `Album: ${album.title} — ${album.artist}`

    skipNextSearch = true
    activeTab.value = 'tracks'
  } catch {
    errorMessage.value = 'Could not load this album’s tracks. Please try again.'
  } finally {
    isLoading.value = false
  }
}

async function handleAddSong(song: Song) {
  addError.value = ''

  if (!authStore.user || playlistStore.saving || playlistStore.loading) return

  const selectedId = selectedPlaylists.value[song.song_id]
  const playlistId = playlistStore.playlists.some(
    (playlist) => playlist.playlist_id === selectedId,
  )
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
      addError.value =
        playlistStore.error || 'Unable to add this song. Please try again.'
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
    <header class="page-heading">
      <p class="eyebrow">FIND YOUR NEXT FAVORITE</p>
      <h1>Search Music</h1>
      <p class="page-description">Explore songs, artists, and albums, then add tracks to your playlists.</p>
    </header>

    <section class="search-controls panel">
      <label class="search-field">
        <span class="visually-hidden">Search songs, artists, or albums</span>
        <span class="search-symbol" aria-hidden="true">⌕</span>
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search songs, artists, or albums..."
          class="search-input"
        />
      </label>

      <div class="tabs" role="tablist" aria-label="Search category">
        <button
          role="tab"
          :aria-selected="activeTab === 'tracks'"
          :class="{ active: activeTab === 'tracks' }"
          @click="activeTab = 'tracks'"
        >
          Songs
        </button>
        <button
          role="tab"
          :aria-selected="activeTab === 'artists'"
          :class="{ active: activeTab === 'artists' }"
          @click="activeTab = 'artists'"
        >
          Artists
        </button>
        <button
          role="tab"
          :aria-selected="activeTab === 'albums'"
          :class="{ active: activeTab === 'albums' }"
          @click="activeTab = 'albums'"
        >
          Albums
        </button>
      </div>
    </section>

    <p v-if="isLoading" class="status-message" role="status">Searching the music catalog...</p>
    <section v-if="errorMessage" class="notice notice-error" role="alert">{{ errorMessage }}</section>
    <section v-if="addError" class="notice notice-error" role="alert">{{ addError }}</section>

    <p v-if="authStore.user && playlistStore.error && !addError" class="notice notice-error" role="alert">
      {{ playlistStore.error }}
    </p>

    <div v-if="subHeader" class="results-heading">
      <h2>{{ subHeader }}</h2>
      <button class="button button-quiet" @click="subHeader = ''; activeTab = 'artists';">
        Back to Artists
      </button>
    </div>

    <section v-if="activeTab === 'tracks' && trackResults.length" class="results-section">
      <div class="section-heading">
        <h2>{{ subHeader ? 'Tracks' : 'Song Results' }}</h2>
        <span class="result-count">{{ trackResults.length }} found</span>
      </div>

      <div class="results-list">
        <article v-for="song in trackResults" :key="song.song_id" class="result-row">
          <img :src="song.cover_url" :alt="`${song.title} cover`" class="thumb" />

          <div class="meta">
            <div class="song-title">{{ song.title }}</div>
            <div class="song-sub">{{ song.artist }} <span aria-hidden="true">•</span> {{ formatDuration(song.duration) }}</div>
          </div>

          <div class="actions">
            <button
              class="button button-small button-secondary"
              :disabled="!song.preview_url"
              @click="playerStore.togglePlay(song)"
            >
              {{
                !song.preview_url
                  ? 'No Preview'
                  : playerStore.currentTrack?.song_id === song.song_id && playerStore.isPlaying
                    ? 'Pause'
                    : 'Preview'
              }}
            </button>

            <span v-if="!authStore.user" class="hint">
              <RouterLink :to="{ name: 'login', query: { redirect: '/search' } }">Log in</RouterLink>
              to add songs
            </span>

            <span v-else-if="playlistStore.loading" class="hint">Loading playlists...</span>

            <template v-else-if="playlistStore.playlists.length">
              <select
                v-model="selectedPlaylists[song.song_id]"
                class="playlist-select"
                :disabled="playlistStore.saving"
                :aria-label="`Choose a playlist for ${song.title}`"
                @change="addedFeedback[song.song_id] = ''"
              >
                <option disabled value="">Select playlist</option>
                <option v-for="pl in playlistStore.playlists" :key="pl.playlist_id" :value="pl.playlist_id">
                  {{ pl.name }}
                </option>
              </select>

              <button
                class="button button-small button-primary"
                :disabled="playlistStore.saving || playlistStore.loading || addingSongId === song.song_id"
                @click="handleAddSong(song)"
              >
                {{
                  addingSongId === song.song_id
                    ? 'Adding...'
                    : addedFeedback[song.song_id] || '+ Add'
                }}
              </button>
            </template>

            <span v-else class="hint">
              <RouterLink :to="{ name: 'playlists' }">Create a playlist</RouterLink>
              first
            </span>
          </div>
        </article>
      </div>
    </section>

    <section v-if="activeTab === 'artists' && artistResults.length" class="results-section">
      <div class="section-heading">
        <h2>Artists</h2>
        <span class="result-count">{{ artistResults.length }} found</span>
      </div>
      <div class="browse-grid">
        <button
          v-for="artist in artistResults"
          :key="artist.id"
          class="browse-card"
          @click="openArtistTracks(artist)"
        >
          <img :src="artist.picture_medium" :alt="`${artist.name} portrait`" class="browse-image artist-image" />
          <span class="browse-card-title">{{ artist.name }}</span>
          <span class="browse-card-subtitle">View Top Tracks <span aria-hidden="true">→</span></span>
        </button>
      </div>
    </section>

    <section v-if="activeTab === 'albums' && albumResults.length" class="results-section">
      <div class="section-heading">
        <h2>Albums</h2>
        <span class="result-count">{{ albumResults.length }} found</span>
      </div>
      <div class="browse-grid">
        <button
          v-for="album in albumResults"
          :key="album.id"
          class="browse-card"
          @click="openAlbumTracks(album)"
        >
          <img :src="album.cover_medium" :alt="`${album.title} cover`" class="browse-image" />
          <span class="browse-card-title">{{ album.title }}</span>
          <span class="browse-card-subtitle">{{ album.artist }}</span>
        </button>
      </div>
    </section>

    <section
      v-if="!isLoading && !errorMessage && searchQuery.trim() &&
        ((activeTab === 'tracks' && !trackResults.length) ||
         (activeTab === 'artists' && !artistResults.length) ||
         (activeTab === 'albums' && !albumResults.length))"
      class="empty-state compact-empty"
      role="status"
    >
      <h3>No results found</h3>
      <p>Try another search term or switch to a different category.</p>
    </section>

    <section v-if="!searchQuery.trim()" class="search-prompt">
      <div class="empty-state-icon" aria-hidden="true">⌕</div>
      <h2>What do you want to listen to?</h2>
      <p>Search for a song, artist, or album to get started.</p>
    </section>
  </main>
</template>
