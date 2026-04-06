import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
// ─── MMKV storage instance ────────────────────────────────────────────────────
// react-native-mmkv v2 exports the storage instance via the `storage` singleton
// from 'react-native-mmkv'. For v3+ use `new MMKV()` as a class.
// This approach works across both v2 and v3 by importing the default storage.
let mmkvStorage: {
  getItem: (name: string) => string | null
  setItem: (name: string, value: string) => void
  removeItem: (name: string) => void
}

try {
  // v3: MMKV is a class
  const { MMKV } = require('react-native-mmkv')
  const storage = new MMKV({ id: 'player-store' })
  mmkvStorage = {
    getItem: (name: string) => storage.getString(name) ?? null,
    setItem: (name: string, value: string) => storage.set(name, value),
    removeItem: (name: string) => storage.delete(name),
  }
} catch {
  // Fallback to in-memory if MMKV is unavailable (e.g. Expo Go)
  const memStore: Record<string, string> = {}
  mmkvStorage = {
    getItem: (name: string) => memStore[name] ?? null,
    setItem: (name: string, value: string) => { memStore[name] = value },
    removeItem: (name: string) => { delete memStore[name] },
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Song {
  id: string
  name: string
  primaryArtists: string
  image: any[]
  downloadUrl: any[]
  duration?: string
}

export type RepeatMode = 'off' | 'all' | 'one'

interface PlayerState {
  // ── Playback ──────────────────────────────────────────────────────────────
  currentSong: Song | null
  isPlaying: boolean
  position: number
  duration: number

  // ── Queue ─────────────────────────────────────────────────────────────────
  queue: Song[]
  currentIndex: number

  // ── Modes ─────────────────────────────────────────────────────────────────
  shuffleOn: boolean
  repeatMode: RepeatMode

  // ── Downloads ─────────────────────────────────────────────────────────────
  /** Map of song.id → local file URI */
  downloads: Record<string, string>

  // ── Seek (wired by useAudioPlayer) ────────────────────────────────────────
  seekTo: (posMs: number) => void
  registerSeek: (fn: (posMs: number) => void) => void

  // ── Actions ───────────────────────────────────────────────────────────────
  setSong: (song: Song) => void
  setSongWithQueue: (song: Song, list: Song[]) => void
  addToQueue: (song: Song) => void
  removeFromQueue: (songId: string) => void
  reorderQueue: (fromIndex: number, toIndex: number) => void
  clearQueue: () => void

  togglePlay: () => void
  setPosition: (pos: number) => void
  setDuration: (dur: number) => void

  playNext: () => void
  playPrev: () => void

  toggleShuffle: () => void
  cycleRepeat: () => void

  addDownload: (songId: string, uri: string) => void
  removeDownload: (songId: string) => void
}

// ─── Helper: shuffle an array (Fisher-Yates) ─────────────────────────────────
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ─── Store ────────────────────────────────────────────────────────────────────
export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      currentSong: null,
      isPlaying: false,
      position: 0,
      duration: 0,

      queue: [],
      currentIndex: -1,

      shuffleOn: false,
      repeatMode: 'off',

      downloads: {},

      // No-op until useAudioPlayer registers the real seek fn
      seekTo: (_pos: number) => {},
      registerSeek: (fn) => set({ seekTo: fn }),

      // ── setSong ─────────────────────────────────────────────────────────
      setSong: (song) =>
        set({
          currentSong: song,
          isPlaying: true,
          position: 0,
          duration: 0,
          queue: [song],
          currentIndex: 0,
        }),

      // ── setSongWithQueue ─────────────────────────────────────────────────
      setSongWithQueue: (song, list) => {
        const { shuffleOn } = get()
        let finalQueue = list
        let finalIndex = list.findIndex((s) => s.id === song.id)

        if (shuffleOn) {
          // Put chosen song first, shuffle the rest
          const rest = list.filter((s) => s.id !== song.id)
          finalQueue = [song, ...shuffleArray(rest)]
          finalIndex = 0
        }

        set({
          currentSong: song,
          isPlaying: true,
          position: 0,
          duration: 0,
          queue: finalQueue,
          currentIndex: finalIndex >= 0 ? finalIndex : 0,
        })
      },

      // ── addToQueue ───────────────────────────────────────────────────────
      addToQueue: (song) =>
        set((state) => {
          if (state.queue.find((s) => s.id === song.id)) return state
          const newQueue = [...state.queue, song]
          // If nothing is playing yet, start playing this song
          if (!state.currentSong) {
            return {
              queue: newQueue,
              currentSong: song,
              currentIndex: newQueue.length - 1,
              isPlaying: true,
              position: 0,
              duration: 0,
            }
          }
          return { queue: newQueue }
        }),

      // ── removeFromQueue ──────────────────────────────────────────────────
      removeFromQueue: (songId) =>
        set((state) => {
          const idx = state.queue.findIndex((s) => s.id === songId)
          if (idx === -1) return state

          const newQueue = state.queue.filter((s) => s.id !== songId)

          // If removing currently playing song, move to next or clear
          if (state.currentSong?.id === songId) {
            if (newQueue.length === 0) {
              return {
                queue: [],
                currentSong: null,
                currentIndex: -1,
                isPlaying: false,
                position: 0,
                duration: 0,
              }
            }
            const newIndex = Math.min(idx, newQueue.length - 1)
            return {
              queue: newQueue,
              currentSong: newQueue[newIndex],
              currentIndex: newIndex,
              isPlaying: true,
              position: 0,
              duration: 0,
            }
          }

          // Adjust currentIndex if needed
          let newIndex = state.currentIndex
          if (idx < state.currentIndex) newIndex = state.currentIndex - 1

          return { queue: newQueue, currentIndex: newIndex }
        }),

      // ── reorderQueue ─────────────────────────────────────────────────────
      reorderQueue: (fromIndex, toIndex) =>
        set((state) => {
          const newQueue = [...state.queue]
          const [moved] = newQueue.splice(fromIndex, 1)
          newQueue.splice(toIndex, 0, moved)

          // Keep currentIndex pointing to the same song
          let newCurrentIndex = state.currentIndex
          if (state.currentIndex === fromIndex) {
            newCurrentIndex = toIndex
          } else if (
            fromIndex < state.currentIndex &&
            toIndex >= state.currentIndex
          ) {
            newCurrentIndex = state.currentIndex - 1
          } else if (
            fromIndex > state.currentIndex &&
            toIndex <= state.currentIndex
          ) {
            newCurrentIndex = state.currentIndex + 1
          }

          return { queue: newQueue, currentIndex: newCurrentIndex }
        }),

      // ── clearQueue ───────────────────────────────────────────────────────
      clearQueue: () =>
        set({
          queue: [],
          currentSong: null,
          currentIndex: -1,
          isPlaying: false,
          position: 0,
          duration: 0,
        }),

      // ── togglePlay ───────────────────────────────────────────────────────
      togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

      setPosition: (pos) => set({ position: pos }),
      setDuration: (dur) => set({ duration: dur }),

      // ── playNext ─────────────────────────────────────────────────────────
      playNext: () => {
        const { queue, currentIndex, repeatMode, shuffleOn } = get()

        // repeat one → restart same song
        if (repeatMode === 'one') {
          get().seekTo(0)
          set({ position: 0, isPlaying: true })
          return
        }

        if (shuffleOn) {
          // Pick a random song (not the current one) if queue has >1 item
          if (queue.length > 1) {
            let randomIndex
            do {
              randomIndex = Math.floor(Math.random() * queue.length)
            } while (randomIndex === currentIndex)
            set({
              currentSong: queue[randomIndex],
              currentIndex: randomIndex,
              isPlaying: true,
              position: 0,
              duration: 0,
            })
          }
          return
        }

        const nextIndex = currentIndex + 1
        if (nextIndex >= queue.length) {
          // repeat all → go back to start
          if (repeatMode === 'all') {
            set({
              currentSong: queue[0],
              currentIndex: 0,
              isPlaying: true,
              position: 0,
              duration: 0,
            })
          }
          return
        }

        set({
          currentSong: queue[nextIndex],
          currentIndex: nextIndex,
          isPlaying: true,
          position: 0,
          duration: 0,
        })
      },

      // ── playPrev ─────────────────────────────────────────────────────────
      playPrev: () => {
        const { queue, currentIndex, position } = get()

        // > 3 s in → restart current song
        if (position > 3000) {
          get().seekTo(0)
          set({ position: 0 })
          return
        }

        const prevIndex = currentIndex - 1
        if (prevIndex < 0) return

        set({
          currentSong: queue[prevIndex],
          currentIndex: prevIndex,
          isPlaying: true,
          position: 0,
          duration: 0,
        })
      },

      // ── toggleShuffle ────────────────────────────────────────────────────
      toggleShuffle: () => set((state) => ({ shuffleOn: !state.shuffleOn })),

      // ── cycleRepeat ──────────────────────────────────────────────────────
      cycleRepeat: () =>
        set((state) => {
          const next: RepeatMode =
            state.repeatMode === 'off'
              ? 'all'
              : state.repeatMode === 'all'
              ? 'one'
              : 'off'
          return { repeatMode: next }
        }),

      // ── downloads ────────────────────────────────────────────────────────
      addDownload: (songId, uri) =>
        set((state) => ({
          downloads: { ...state.downloads, [songId]: uri },
        })),

      removeDownload: (songId) =>
        set((state) => {
          const next = { ...state.downloads }
          delete next[songId]
          return { downloads: next }
        }),
    }),
    {
      name: 'player-store',
      storage: createJSONStorage(() => mmkvStorage),
      // Don't persist volatile runtime state
      partialize: (state) => ({
        queue: state.queue,
        currentIndex: state.currentIndex,
        currentSong: state.currentSong,
        shuffleOn: state.shuffleOn,
        repeatMode: state.repeatMode,
        downloads: state.downloads,
      }),
    }
  )
)