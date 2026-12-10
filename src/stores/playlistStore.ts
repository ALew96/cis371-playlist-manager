import { defineStore } from 'pinia'
import type { Playlist, PlaylistSong } from '../types/playlist'
import type { Song } from '../types/song'

export const usePlaylistStore = defineStore('playlist', {
  state: () => ({
    playlists: [] as Playlist[],
    songs: [] as Song[],
    playlistSongs: [] as PlaylistSong[],
  }),

  getters: {
    getPlaylistSongs: (state) => {
      return (playlistId: string) => {
        return state.playlistSongs
          .filter((song) => song.playlist_id === playlistId)
          .sort((a, b) => a.position - b.position)
          .map((entry) => state.songs.find((song) => song.song_id === entry.song_id))
          .filter((song): song is Song => song !== undefined)
      }
    },
  },

  actions: {
    createPlaylist(name: string, description: string) {
      const newPlaylist: Playlist = {
        playlist_id: crypto.randomUUID(),
        user_id: 'test-user',
        name: name,
        description: description,
        is_public: false,
        date_created: new Date().toISOString(),
      }

      this.playlists.push(newPlaylist)
    },

    deletePlaylist(playlistId: string) {
      this.playlists = this.playlists.filter((playlist) => playlist.playlist_id !== playlistId)

      this.playlistSongs = this.playlistSongs.filter((song) => song.playlist_id !== playlistId)
    },

    updatePlaylist(playlistId: string, name: string, description: string, isPublic: boolean) {
      const playlist = this.playlists.find((playlist) => playlist.playlist_id === playlistId)

      if (playlist) {
        playlist.name = name
        playlist.description = description
        playlist.is_public = isPublic
      }
    },

    addSongToPlaylist(playlistId: string, song: Song) {
      const playlist = this.playlists.find((playlist) => playlist.playlist_id === playlistId)

      if (!playlist) {
        return
      }

      const alreadyAdded = this.playlistSongs.some(
        (entry) => entry.playlist_id === playlistId && entry.song_id === song.song_id,
      )

      if (alreadyAdded) {
        return
      }

      const existingSong = this.songs.find((entry) => entry.song_id === song.song_id)

      if (!existingSong) {
        this.songs.push(song)
      }

      const currentSongs = this.playlistSongs.filter((entry) => entry.playlist_id === playlistId)

      const newPlaylistSong: PlaylistSong = {
        playlist_id: playlistId,
        song_id: song.song_id,
        position: Math.max(0, ...currentSongs.map((entry) => entry.position)) + 1,
        date_added: new Date().toISOString(),
      }

      this.playlistSongs.push(newPlaylistSong)
    },

    removeSongFromPlaylist(playlistId: string, songId: number) {
      this.playlistSongs = this.playlistSongs.filter(
        (entry) => !(entry.playlist_id === playlistId && entry.song_id === songId),
      )
    },

    moveSong(playlistId: string, songId: number, direction: 'up' | 'down') {
      const currentSongs = this.playlistSongs
        .filter((entry) => entry.playlist_id === playlistId)
        .sort((a, b) => a.position - b.position)

      const currentIndex = currentSongs.findIndex((entry) => entry.song_id === songId)

      if (currentIndex === -1) return

      const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1

      if (targetIndex < 0 || targetIndex >= currentSongs.length) return

      const currentSong = currentSongs[currentIndex]
      const targetSong = currentSongs[targetIndex]

      if (!currentSong || !targetSong) return

      const oldPosition = currentSong.position

      currentSong.position = targetSong.position
      targetSong.position = oldPosition
    },
  },
})
