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
        :alt="`${playerStore.currentTrack.title} cover art`"
        class="cover"
      />

      <div class="track-details">
        <div class="title">{{ playerStore.currentTrack.title }}</div>
        <div class="artist">
          {{ playerStore.currentTrack.artist }}
          <span class="preview-label">30s PREVIEW</span>
        </div>
      </div>
    </div>

    <div class="controls">
      <button
        class="play-button"
        :disabled="!playerStore.currentTrack.preview_url"
        @click="playerStore.togglePlay(playerStore.currentTrack)"
      >
        {{ playerStore.isPlaying ? 'Pause' : 'Play' }}
      </button>

      <button class="close-button" @click="playerStore.stop()">
        Close
      </button>
    </div>
  </div>
</template>

<style scoped>
.preview-bar {
  position: fixed;
  z-index: 100;
  bottom: 0;
  left: 0;
  right: 0;

  min-height: var(--player-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  padding: 10px 30px;

  background: #17263a;
  border-top: 1px solid var(--border);
  box-shadow: 0 -8px 25px rgba(0, 0, 0, 0.2);
}

.track-info {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.cover {
  width: 50px;
  height: 50px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
  background: var(--card-background);
}

.track-details {
  min-width: 0;
}

.title {
  overflow: hidden;
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.artist {
  color: var(--text-secondary);
  font-size: 11px;
}

.preview-label {
  margin-left: 7px;
  color: var(--accent-hover);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.8px;
}

.controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.controls button {
  padding: 8px 17px;
  font-size: 12px;
}

.play-button {
  min-width: 85px;
  background: var(--accent);
  border-color: var(--accent);
  color: white;
}

.play-button:hover:not(:disabled) {
  background: var(--accent-hover);
  color: #101827;
}

.close-button {
  background: transparent;
  color: var(--text-secondary);
}

@media (max-width: 500px) {
  .preview-bar {
    padding: 10px 14px;
  }

  .cover {
    width: 42px;
    height: 42px;
  }

  .controls {
    gap: 5px;
  }

  .controls button {
    padding: 7px 10px;
  }

  .preview-label {
    display: none;
  }
}
</style>
