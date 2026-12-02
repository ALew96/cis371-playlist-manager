import { defineStore } from 'pinia'
import type { Playlist, PlaylistSong } from '../types/playlist'
import type { Song } from '../types/song'

export const usePlaylistStore = defineStore('playlist', {
  state: () => ({
    playlists: [] as Playlist[],
    songs: [] as Song[],
    playlistSongs: [] as PlaylistSong[],
  }),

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
  },
})
