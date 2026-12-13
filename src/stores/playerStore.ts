import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Song } from '@/types/song'
import { getFreshTrack } from '@/services/deezerService'

export const usePlayerStore = defineStore('player', () => {
  const currentTrack = ref<Song | null>(null)
  const isPlaying = ref(false)
  const audio = new Audio()

  audio.addEventListener('ended', () => {
    isPlaying.value = false
  })

  async function togglePlay(song: Song) {
    if (!song.preview_url) return

    // Toggle play/pause if clicking the active song
    if (currentTrack.value?.song_id === song.song_id) {
      if (isPlaying.value) {
        audio.pause()
        isPlaying.value = false
      } else {
        await audio.play()
        isPlaying.value = true
      }
      return
    }

    // Play a new song
    audio.pause()
    currentTrack.value = song
    audio.src = song.preview_url

    try {
      await audio.play()
      isPlaying.value = true
    } catch {
      // Deezer preview tokens expire over time; fetch a fresh URL and retry once
      try {
        const refreshed = await getFreshTrack(song.song_id)
        if (refreshed.preview_url) {
          currentTrack.value = refreshed
          audio.src = refreshed.preview_url
          await audio.play()
          isPlaying.value = true
        }
      } catch {
        isPlaying.value = false
      }
    }
  }

  function stop() {
    audio.pause()
    audio.currentTime = 0
    isPlaying.value = false
    currentTrack.value = null
  }

  return { currentTrack, isPlaying, togglePlay, stop }
})
