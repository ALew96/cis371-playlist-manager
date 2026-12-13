<script setup lang="ts">
import { usePlayerStore } from '@/stores/playerStore'

const playerStore = usePlayerStore()
</script>

<template>
  <div v-if="playerStore.currentTrack" class="preview-bar">
    <div class="track-info">
      <img
        v-if="playerStore.currentTrack.cover_url"
        :src="playerStore.currentTrack.cover_url"
        alt="Cover art"
        class="cover"
      />
      <div>
        <div class="title">{{ playerStore.currentTrack.title }}</div>
        <div class="artist">{{ playerStore.currentTrack.artist }} (30s Preview)</div>
      </div>
    </div>

    <div class="controls">
      <button @click="playerStore.togglePlay(playerStore.currentTrack)">
        {{ playerStore.isPlaying ? 'Pause' : 'Play' }}
      </button>
      <button @click="playerStore.stop()">Close</button>
    </div>
  </div>
</template>

<style scoped>
.preview-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #181818;
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  border-top: 1px solid #333;
  z-index: 100;
}

.track-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.cover {
  width: 48px;
  height: 48px;
  border-radius: 4px;
  object-fit: cover;
}

.title {
  font-weight: 600;
}

.artist {
  font-size: 0.85rem;
  color: #b3b3b3;
}

.controls {
  display: flex;
  gap: 0.5rem;
}

button {
  padding: 0.4rem 0.9rem;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-weight: 600;
}
</style>
