import type { Song } from '@/types/song'

export interface ArtistResult {
  id: number
  name: string
  picture_medium: string
}

export interface AlbumResult {
  id: number
  title: string
  artist: string
  cover_medium: string
}

function fetchJsonp<T>(url: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const callbackName = `deezer_cb_${Date.now()}_${Math.floor(Math.random() * 100000)}`
    const script = document.createElement('script')
    const separator = url.includes('?') ? '&' : '?'

    const timeout = window.setTimeout(() => {
      cleanup()
      reject(new Error('Deezer request timed out'))
    }, 8000)

    function cleanup() {
      window.clearTimeout(timeout)
      delete (window as unknown as Record<string, unknown>)[callbackName]
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }

    ;(window as unknown as Record<string, unknown>)[callbackName] = (data: T) => {
      cleanup()
      resolve(data)
    }

    script.src = `${url}${separator}output=jsonp&callback=${callbackName}`
    script.onerror = () => {
      cleanup()
      reject(new Error('Deezer JSONP network error'))
    }

    document.body.appendChild(script)
  })
}

function normalizeDeezerTrack(raw: Record<string, any>, fallbackCover = ''): Song {
  return {
    song_id: Number(raw.id),
    title: String(raw.title ?? 'Unknown Title'),
    artist: String(raw.artist?.name ?? 'Unknown Artist'),
    duration: Number(raw.duration ?? 0),
    preview_url: String(raw.preview ?? ''),
    cover_url: String(raw.album?.cover_medium ?? fallbackCover),
  }
}

// Backup: iTunes Search API (supports native browser CORS)
async function searchItunesFallback(query: string): Promise<Song[]> {
  const encoded = encodeURIComponent(query.trim())
  const res = await fetch(`https://itunes.apple.com/search?term=${encoded}&entity=song&limit=25`)
  if (!res.ok) throw new Error('iTunes fallback failed')
  const json = await res.json()

  return (json.results ?? []).map((item: Record<string, any>): Song => ({
    song_id: -Math.abs(Number(item.trackId)), // Negative ID prevents collisions with Deezer IDs
    title: String(item.trackName ?? 'Unknown Title'),
    artist: String(item.artistName ?? 'Unknown Artist'),
    duration: Math.round(Number(item.trackTimeMillis ?? 0) / 1000),
    preview_url: String(item.previewUrl ?? ''),
    cover_url: String(item.artworkUrl100 ?? ''),
  }))
}

export async function searchTracks(query: string): Promise<Song[]> {
  if (!query.trim()) return []
  const encoded = encodeURIComponent(query.trim())
  try {
    const res = await fetchJsonp<{ data?: Record<string, any>[] }>(
      `https://api.deezer.com/search/track?q=${encoded}`,
    )
    return (res.data ?? []).map((track) => normalizeDeezerTrack(track))
  } catch {
    return await searchItunesFallback(query)
  }
}

export async function searchArtists(query: string): Promise<ArtistResult[]> {
  if (!query.trim()) return []
  const encoded = encodeURIComponent(query.trim())
  const res = await fetchJsonp<{ data?: Record<string, any>[] }>(
    `https://api.deezer.com/search/artist?q=${encoded}`,
  )
  return (res.data ?? []).map((artist) => ({
    id: Number(artist.id),
    name: String(artist.name ?? 'Unknown Artist'),
    picture_medium: String(artist.picture_medium ?? ''),
  }))
}

export async function searchAlbums(query: string): Promise<AlbumResult[]> {
  if (!query.trim()) return []
  const encoded = encodeURIComponent(query.trim())
  const res = await fetchJsonp<{ data?: Record<string, any>[] }>(
    `https://api.deezer.com/search/album?q=${encoded}`,
  )
  return (res.data ?? []).map((album) => ({
    id: Number(album.id),
    title: String(album.title ?? 'Unknown Album'),
    artist: String(album.artist?.name ?? 'Unknown Artist'),
    cover_medium: String(album.cover_medium ?? ''),
  }))
}

export async function getArtistTopTracks(artistId: number): Promise<Song[]> {
  const res = await fetchJsonp<{ data?: Record<string, any>[] }>(
    `https://api.deezer.com/artist/${artistId}/top?limit=15`,
  )
  return (res.data ?? []).map((track) => normalizeDeezerTrack(track))
}

export async function getAlbumTracks(albumId: number, albumCover = ''): Promise<Song[]> {
  const res = await fetchJsonp<{ data?: Record<string, any>[] }>(
    `https://api.deezer.com/album/${albumId}/tracks`,
  )
  return (res.data ?? []).map((track) => normalizeDeezerTrack(track, albumCover))
}

export async function getFreshTrack(songId: number): Promise<Song> {
  if (songId < 0) {
    const rawId = Math.abs(songId)
    const res = await fetch(`https://itunes.apple.com/lookup?id=${rawId}`)
    if (!res.ok) throw new Error('iTunes lookup failed')
    const json = await res.json()
    const item = json.results?.[0]
    if (!item) throw new Error('iTunes track not found')

    return {
      song_id: -rawId,
      title: String(item.trackName ?? 'Unknown Title'),
      artist: String(item.artistName ?? 'Unknown Artist'),
      duration: Math.round(Number(item.trackTimeMillis ?? 0) / 1000),
      preview_url: String(item.previewUrl ?? ''),
      cover_url: String(item.artworkUrl100 ?? ''),
    }
  }

  const raw = await fetchJsonp<Record<string, any>>(`https://api.deezer.com/track/${songId}`)
  return normalizeDeezerTrack(raw)
}

