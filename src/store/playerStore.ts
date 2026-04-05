import { create } from 'zustand'

export interface Song {
  id: string
  name: string
  primaryArtists: string
  image: any[]
  downloadUrl: any[]
}

interface PlayerState {
  // ─── Playback state ──────────────────────────────────────────
  currentSong: Song | null
  isPlaying: boolean
  position: number
  duration: number

  // ─── Queue state ─────────────────────────────────────────────
  queue: Song[]
  currentIndex: number

  // ─── Seek (wired by useAudioPlayer) ─────────────────────────
  seekTo: (posMs: number) => void
  registerSeek: (fn: (posMs: number) => void) => void

  // ─── Actions ────────────────────────────────────────────────
  /** Play one song (no queue context — e.g. standalone tap) */
  setSong: (song: Song) => void

  /** Play a song AND use the full visible list as queue */
  setSongWithQueue: (song: Song, list: Song[]) => void

  /** Append a song to end of queue without switching to it */
  addToQueue: (song: Song) => void

  togglePlay: () => void
  setPosition: (pos: number) => void
  setDuration: (dur: number) => void

  playNext: () => void
  playPrev: () => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  isPlaying: false,
  position: 0,
  duration: 0,

  queue: [],
  currentIndex: -1,

  // No-op until useAudioPlayer registers the real function
  seekTo: (_pos: number) => {},
  registerSeek: (fn) => set({ seekTo: fn }),

  // ── setSong ──────────────────────────────────────────────────
  setSong: (song) =>
    set({
      currentSong: song,
      isPlaying: true,
      position: 0,
      queue: [song],
      currentIndex: 0,
    }),

  // ── setSongWithQueue ─────────────────────────────────────────
  setSongWithQueue: (song, list) => {
    const index = list.findIndex((s) => s.id === song.id)
    set({
      currentSong: song,
      isPlaying: true,
      position: 0,
      queue: list,
      currentIndex: index >= 0 ? index : 0,
    })
  },

  // ── addToQueue ───────────────────────────────────────────────
  addToQueue: (song) =>
    set((state) => {
      if (state.queue.find((s) => s.id === song.id)) return state // no duplicates
      return { queue: [...state.queue, song] }
    }),

  // ── togglePlay ───────────────────────────────────────────────
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setPosition: (pos) => set({ position: pos }),
  setDuration: (dur) => set({ duration: dur }),

  // ── playNext ─────────────────────────────────────────────────
  playNext: () => {
    const { queue, currentIndex } = get()
    const nextIndex = currentIndex + 1
    if (nextIndex >= queue.length) return // already at end
    set({
      currentSong: queue[nextIndex],
      currentIndex: nextIndex,
      isPlaying: true,
      position: 0,
    })
  },

  // ── playPrev ─────────────────────────────────────────────────
  playPrev: () => {
    const { queue, currentIndex, position } = get()

    // If more than 3 seconds in → restart current song instead of going back
    if (position > 3000) {
      get().seekTo(0)
      set({ position: 0 })
      return
    }

    const prevIndex = currentIndex - 1
    if (prevIndex < 0) return // already at start
    set({
      currentSong: queue[prevIndex],
      currentIndex: prevIndex,
      isPlaying: true,
      position: 0,
    })
  },
}))