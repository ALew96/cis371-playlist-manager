import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuthStore } from './authStore'
import type { Playlist, PlaylistSong } from '../types/playlist'
import type { Song } from '../types/song'

export const usePlaylistStore = defineStore('playlist', () => {
  const auth = useAuthStore()

  const playlists = ref<Playlist[]>([])
  const publicPlaylists = ref<Playlist[]>([])
  const songs = ref<Song[]>([])
  const playlistSongs = ref<PlaylistSong[]>([])

  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')

  let loadVersion = 0

  const allPlaylists = computed(() => [...playlists.value, ...publicPlaylists.value])

  function getPlaylistSongs(playlistId: string) {
    return playlistSongs.value
      .filter((entry) => entry.playlist_id === playlistId)
      .sort((a, b) => a.position - b.position)
      .map((entry) => songs.value.find((song) => song.song_id === entry.song_id))
      .filter((song): song is Song => song !== undefined)
  }

  function isOwner(playlistId: string) {
    return (
      !!auth.user &&
      playlists.value.some(
        (playlist) => playlist.playlist_id === playlistId && playlist.user_id === auth.user?.uid,
      )
    )
  }

  function requireOwner(playlistId: string) {
    if (!isOwner(playlistId)) {
      throw new Error('You do not have permission to modify this playlist.')
    }
  }

  function clearData() {
    playlists.value = []
    publicPlaylists.value = []
    songs.value = []
    playlistSongs.value = []
    error.value = ''
  }

  async function loadPlaylists() {
    const version = ++loadVersion
    const userId = auth.user?.uid

    clearData()
    loading.value = true

    try {
      const playlistCollection = collection(db, 'playlists')

      const publicSnapshot = await getDocs(
        query(playlistCollection, where('is_public', '==', true)),
      )

      const ownedSnapshot = userId
        ? await getDocs(query(playlistCollection, where('user_id', '==', userId)))
        : null

      const owned = (ownedSnapshot?.docs ?? []).map(
        (entry) =>
          ({
            ...entry.data(),
            playlist_id: entry.id,
          }) as Playlist,
      )

      const shared = publicSnapshot.docs
        .map(
          (entry) =>
            ({
              ...entry.data(),
              playlist_id: entry.id,
            }) as Playlist,
        )
        .filter((playlist) => playlist.user_id !== userId)

      const entries: PlaylistSong[] = []
      const loadedSongs = new Map<number, Song>()

      for (const playlist of [...owned, ...shared]) {
        const songSnapshot = await getDocs(
          collection(db, 'playlists', playlist.playlist_id, 'songs'),
        )

        for (const entry of songSnapshot.docs) {
          const playlistSong = {
            ...entry.data(),
            playlist_id: playlist.playlist_id,
          } as PlaylistSong

          entries.push(playlistSong)

          if (!loadedSongs.has(playlistSong.song_id)) {
            const songSnapshot = await getDoc(doc(db, 'songs', String(playlistSong.song_id)))

            if (songSnapshot.exists()) {
              loadedSongs.set(playlistSong.song_id, songSnapshot.data() as Song)
            }
          }
        }
      }

      if (version !== loadVersion) return

      playlists.value = owned
      publicPlaylists.value = shared
      playlistSongs.value = entries
      songs.value = [...loadedSongs.values()]
    } catch (err) {
      if (version !== loadVersion) return

      error.value = 'Unable to load playlists. Please try again.'
      console.error(err)
    } finally {
      if (version === loadVersion) {
        loading.value = false
      }
    }
  }

  async function performWrite<T>(operation: () => Promise<T>): Promise<T> {
    if (saving.value || loading.value) {
      throw new Error('Please wait for the current operation to finish.')
    }

    saving.value = true
    error.value = ''

    try {
      return await operation()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to save changes.'

      console.error(err)
      throw err
    } finally {
      saving.value = false
    }
  }

  async function createPlaylist(name: string, description: string) {
    return performWrite(async () => {
      if (!auth.user) {
        throw new Error('You must be logged in to create a playlist.')
      }

      const playlistRef = doc(collection(db, 'playlists'))

      const newPlaylist: Playlist = {
        playlist_id: playlistRef.id,
        user_id: auth.user.uid,
        name,
        description,
        is_public: false,
        date_created: new Date().toISOString(),
      }

      await setDoc(playlistRef, newPlaylist)

      if (auth.user?.uid === newPlaylist.user_id) {
        playlists.value.push(newPlaylist)
      }
    })
  }

  async function deletePlaylist(playlistId: string) {
    return performWrite(async () => {
      requireOwner(playlistId)

      const userId = auth.user?.uid

      const snapshot = await getDocs(collection(db, 'playlists', playlistId, 'songs'))

      // Delete song relationships before deleting the parent playlist.
      for (let index = 0; index < snapshot.docs.length; index += 400) {
        const batch = writeBatch(db)

        for (const entry of snapshot.docs.slice(index, index + 400)) {
          batch.delete(entry.ref)
        }

        await batch.commit()
      }

      await deleteDoc(doc(db, 'playlists', playlistId))

      if (auth.user?.uid !== userId) return

      playlists.value = playlists.value.filter((playlist) => playlist.playlist_id !== playlistId)

      playlistSongs.value = playlistSongs.value.filter((entry) => entry.playlist_id !== playlistId)
    })
  }

  async function updatePlaylist(
    playlistId: string,
    name: string,
    description: string,
    isPublic: boolean,
  ) {
    return performWrite(async () => {
      requireOwner(playlistId)

      const changes = {
        name,
        description,
        is_public: isPublic,
      }

      await updateDoc(doc(db, 'playlists', playlistId), changes)

      const playlist = playlists.value.find((entry) => entry.playlist_id === playlistId)

      if (playlist) {
        Object.assign(playlist, changes)
      }
    })
  }

  async function addSongToPlaylist(playlistId: string, song: Song) {
    return performWrite(async () => {
      requireOwner(playlistId)

      const userId = auth.user?.uid

      const relationshipRef = doc(db, 'playlists', playlistId, 'songs', String(song.song_id))

      const existingRelationship = await getDoc(relationshipRef)

      if (existingRelationship.exists()) {
        return false
      }

      const currentSongs = playlistSongs.value.filter((entry) => entry.playlist_id === playlistId)

      const newPlaylistSong: PlaylistSong = {
        playlist_id: playlistId,
        song_id: song.song_id,
        position: Math.max(0, ...currentSongs.map((entry) => entry.position)) + 1,
        date_added: new Date().toISOString(),
      }

      const batch = writeBatch(db)

      batch.set(doc(db, 'songs', String(song.song_id)), song)

      batch.set(relationshipRef, newPlaylistSong)

      await batch.commit()

      if (auth.user?.uid !== userId) return true

      const existingSong = songs.value.find((entry) => entry.song_id === song.song_id)

      if (existingSong) {
        Object.assign(existingSong, song)
      } else {
        songs.value.push(song)
      }

      playlistSongs.value.push(newPlaylistSong)

      return true
    })
  }

  async function removeSongFromPlaylist(playlistId: string, songId: number) {
    return performWrite(async () => {
      requireOwner(playlistId)

      await deleteDoc(doc(db, 'playlists', playlistId, 'songs', String(songId)))

      playlistSongs.value = playlistSongs.value.filter(
        (entry) => !(entry.playlist_id === playlistId && entry.song_id === songId),
      )
    })
  }

  async function moveSong(playlistId: string, songId: number, direction: 'up' | 'down') {
    return performWrite(async () => {
      requireOwner(playlistId)

      const currentSongs = playlistSongs.value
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
      const targetPosition = targetSong.position

      const batch = writeBatch(db)

      batch.update(doc(db, 'playlists', playlistId, 'songs', String(currentSong.song_id)), {
        position: targetPosition,
      })

      batch.update(doc(db, 'playlists', playlistId, 'songs', String(targetSong.song_id)), {
        position: oldPosition,
      })

      await batch.commit()

      currentSong.position = targetPosition
      targetSong.position = oldPosition
    })
  }

  watch(
    () => auth.user?.uid,
    async () => {
      await auth.ready
      await loadPlaylists()
    },
    { immediate: true },
  )

  return {
    playlists,
    publicPlaylists,
    allPlaylists,
    songs,
    playlistSongs,
    loading,
    saving,
    error,
    getPlaylistSongs,
    isOwner,
    loadPlaylists,
    createPlaylist,
    deletePlaylist,
    updatePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    moveSong,
  }
})
