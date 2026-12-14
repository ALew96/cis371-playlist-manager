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
        (playlist.description || '').toLowerCase().includes(query),
    )
  }

  if (privacyFilter.value === 'public') {
    playlists = playlists.filter((playlist) => playlist.is_public)
  } else if (privacyFilter.value === 'private') {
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
        (a, b) =>
          new Date(a.date_created).getTime() - new Date(b.date_created).getTime(),
      )
      break
    default:
      playlists.sort(
        (a, b) =>
          new Date(b.date_created).getTime() - new Date(a.date_created).getTime(),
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
  const duration = playlistStore
    .getPlaylistSongs(playlistId)
    .reduce((total, song) => total + song.duration, 0)

  const minutes = Math.floor(duration / 60)
  const seconds = duration % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function formatDate(date: string) {
  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString()
}

function resetFilters() {
  searchQuery.value = ''
  privacyFilter.value = 'all'
  sortBy.value = 'newest'
}
</script>

<template>
  <main class="playlists-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">YOUR COLLECTION</p>
        <h1>Playlists</h1>
        <p class="page-description">
          Build collections around the music you love and discover playlists shared by others.
        </p>
      </div>
    </header>

    <p v-if="playlistStore.loading" class="status-message" role="status">
      Loading playlists...
    </p>

    <section v-if="playlistStore.error" class="notice notice-error" role="alert">
      <p>{{ playlistStore.error }}</p>
      <button
        class="button button-secondary"
        :disabled="playlistStore.loading || playlistStore.saving"
        @click="playlistStore.loadPlaylists()"
      >
        Reload Playlists
      </button>
    </section>

    <section class="panel create-playlist-panel">
      <div class="section-heading">
        <div>
          <p class="eyebrow">START A COLLECTION</p>
          <h2>Create a Playlist</h2>
          <p class="section-description">Give your playlist a name and a short description.</p>
        </div>
      </div>

      <form class="playlist-form" @submit.prevent="createPlaylist">
        <label>
          Playlist Name
          <input
            v-model="name"
            placeholder="e.g. Late Night Favorites"
            maxlength="100"
            :disabled="playlistStore.saving"
          />
        </label>

        <label>
          Description
          <textarea
            v-model="description"
            placeholder="What kind of music belongs in this playlist?"
            maxlength="500"
            rows="3"
            :disabled="playlistStore.saving"
          />
        </label>

        <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>

        <div class="form-footer">
          <span class="field-hint">Names can be up to 100 characters.</span>
          <button
            class="button button-primary"
            type="submit"
            :disabled="playlistStore.loading || playlistStore.saving"
          >
            {{ playlistStore.saving ? 'Saving...' : 'Create Playlist' }}
          </button>
        </div>
      </form>
    </section>

    <section class="playlist-section">
      <div class="section-heading section-heading-row">
        <div>
          <p class="eyebrow">MADE BY YOU</p>
          <h2>Your Playlists <span class="count-badge">{{ playlistStore.playlists.length }}</span></h2>
        </div>
      </div>

      <div v-if="playlistStore.playlists.length > 0" class="filter-panel">
        <label class="filter-search">
          Search playlists
          <input v-model="searchQuery" type="search" placeholder="Find a playlist..." />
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

        <button class="button button-quiet filter-reset" @click="resetFilters">
          Reset
        </button>

        <p class="filter-count">
          Showing {{ filteredPlaylists.length }} of {{ playlistStore.playlists.length }}
        </p>
      </div>

      <div
        v-if="!playlistStore.loading && !playlistStore.error && playlistStore.playlists.length === 0"
        class="empty-state"
      >
        <div class="empty-state-icon" aria-hidden="true">♫</div>
        <h3>Your collection starts here</h3>
        <p>You haven't created a playlist yet. Create one above to get started.</p>
      </div>

      <div
        v-else-if="!playlistStore.loading && filteredPlaylists.length === 0"
        class="empty-state compact-empty"
        role="status"
      >
        <h3>No matching playlists</h3>
        <p>Try another search or adjust your filters.</p>
        <button class="button button-secondary" @click="resetFilters">Clear Filters</button>
      </div>

      <div v-else class="playlist-grid">
        <article
          v-for="playlist in filteredPlaylists"
          :key="playlist.playlist_id"
          class="playlist-card"
        >
          <RouterLink
            class="playlist-artwork"
            :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
            :aria-label="`Open ${playlist.name}`"
          >
            <span class="artwork-note" aria-hidden="true">♫</span>
            <span class="artwork-count">
              {{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }} TRACKS
            </span>
          </RouterLink>

          <div class="playlist-card-body">
            <div class="playlist-card-title-row">
              <h3>
                <RouterLink
                  :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
                >
                  {{ playlist.name }}
                </RouterLink>
              </h3>
              <span :class="['privacy-pill', playlist.is_public ? 'is-public' : 'is-private']">
                {{ playlist.is_public ? 'Public' : 'Private' }}
              </span>
            </div>

            <p class="playlist-description">
              {{ playlist.description || 'No description provided.' }}
            </p>

            <div class="playlist-card-meta">
              <span>{{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }} songs</span>
              <span>{{ getTotalDuration(playlist.playlist_id) }}</span>
            </div>

            <div class="playlist-card-footer">
              <span>Created {{ formatDate(playlist.date_created) }}</span>
              <RouterLink
                class="text-link"
                :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
              >
                View Playlist <span aria-hidden="true">→</span>
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </section>

    <section class="playlist-section public-section">
      <div class="section-heading">
        <p class="eyebrow">COMMUNITY</p>
        <h2>Public Playlists <span class="count-badge">{{ playlistStore.publicPlaylists.length }}</span></h2>
        <p class="section-description">Discover playlists shared by other users.</p>
      </div>

      <div
        v-if="!playlistStore.loading && !playlistStore.error && playlistStore.publicPlaylists.length === 0"
        class="empty-state compact-empty"
      >
        <h3>No public playlists yet</h3>
        <p>When other users share playlists, you'll find them here.</p>
      </div>

      <div v-else class="playlist-grid">
        <article
          v-for="playlist in playlistStore.publicPlaylists"
          :key="playlist.playlist_id"
          class="playlist-card public-playlist-card"
        >
          <RouterLink
            class="playlist-artwork community-artwork"
            :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
            :aria-label="`Open ${playlist.name}`"
          >
            <span class="artwork-note" aria-hidden="true">♫</span>
            <span class="artwork-count">
              {{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }} TRACKS
            </span>
          </RouterLink>

          <div class="playlist-card-body">
            <div class="playlist-card-title-row">
              <h3>
                <RouterLink
                  :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
                >
                  {{ playlist.name }}
                </RouterLink>
              </h3>
              <span class="privacy-pill is-public">Public</span>
            </div>

            <p class="playlist-description">
              {{ playlist.description || 'No description provided.' }}
            </p>

            <div class="playlist-card-meta">
              <span>{{ playlistStore.getPlaylistSongs(playlist.playlist_id).length }} songs</span>
              <span>{{ getTotalDuration(playlist.playlist_id) }}</span>
            </div>

            <div class="playlist-card-footer">
              <span>Created {{ formatDate(playlist.date_created) }}</span>
              <RouterLink
                class="text-link"
                :to="{ name: 'playlist-detail', params: { id: playlist.playlist_id } }"
              >
                Explore <span aria-hidden="true">→</span>
              </RouterLink>
            </div>
          </div>
        </article>
      </div>
    </section>
  </main>
</template>
