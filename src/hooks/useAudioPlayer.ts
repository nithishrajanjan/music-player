import { useEffect, useRef } from 'react'
import { Audio, AVPlaybackStatus } from 'expo-av'
import { usePlayerStore } from '../store/playerStore'

export default function useAudioPlayer() {
  const soundRef = useRef<Audio.Sound | null>(null)

  const {
    currentSong,
    isPlaying,
    setPosition,
    setDuration,
    registerSeek,
    playNext,
    downloads,
  } = usePlayerStore()

  // ── Register seekTo into the store once on mount ──────────────────────────
  useEffect(() => {
    registerSeek(async (posMs: number) => {
      try {
        if (soundRef.current) {
          await soundRef.current.setPositionAsync(posMs)
        }
      } catch (e) {
        console.warn('seekTo error:', e)
      }
    })
  }, [])

  // ── Load & play when currentSong changes ──────────────────────────────────
  useEffect(() => {
    if (!currentSong) return

    let isMounted = true

    const loadAndPlay = async () => {
      // Unload previous sound
      if (soundRef.current) {
        try {
          await soundRef.current.stopAsync()
          await soundRef.current.unloadAsync()
        } catch (_) {}
        soundRef.current = null
      }

      // Prefer downloaded local file, fall back to streaming URL
      const localUri = downloads[currentSong.id]
      const streamUrl =
        currentSong.downloadUrl?.[4]?.link ||
        currentSong.downloadUrl?.[4]?.url ||
        currentSong.downloadUrl?.[3]?.link ||
        currentSong.downloadUrl?.[3]?.url ||
        currentSong.downloadUrl?.[0]?.link ||
        currentSong.downloadUrl?.[0]?.url

      const uri = localUri || streamUrl
      if (!uri) return

      try {
        await Audio.setAudioModeAsync({
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
        })

        const { sound } = await Audio.Sound.createAsync(
          { uri },
          { shouldPlay: true },
          (status: AVPlaybackStatus) => {
            if (!isMounted || !status.isLoaded) return

            setPosition(status.positionMillis ?? 0)
            if (status.durationMillis) {
              setDuration(status.durationMillis)
            }

            if (status.didJustFinish) {
              playNext()
            }
          }
        )

        if (isMounted) {
          soundRef.current = sound
        } else {
          await sound.unloadAsync()
        }
      } catch (e) {
        console.warn('Audio load error:', e)
      }
    }

    loadAndPlay()

    return () => {
      isMounted = false
    }
  }, [currentSong?.id])

  // ── React to play/pause ───────────────────────────────────────────────────
  useEffect(() => {
    if (!soundRef.current) return
    ;(async () => {
      try {
        const status = await soundRef.current!.getStatusAsync()
        if (!status.isLoaded) return
        if (isPlaying) {
          await soundRef.current!.playAsync()
        } else {
          await soundRef.current!.pauseAsync()
        }
      } catch (e) {
        console.warn('play/pause error:', e)
      }
    })()
  }, [isPlaying])

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync().catch(() => {})
    }
  }, [])
}