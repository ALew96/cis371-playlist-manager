export type Playlist = {
  playlist_id: string
  user_id: string
  name: string
  description: string
  is_public: boolean
  date_created: string
}

export type PlaylistSong = {
  playlist_id: string
  song_id: number
  position: number
  date_added: string
}
