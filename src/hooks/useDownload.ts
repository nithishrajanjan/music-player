import { useState, useCallback } from 'react'
import * as FileSystem from 'expo-file-system'
import { usePlayerStore, Song } from '../store/playerStore'

export type DownloadState = 'idle' | 'downloading' | 'done' | 'error'

// expo-file-system v17 removed the named exports in the default entrypoint.
// The namespace import still works and exposes everything via FileSystem.xxx
// We cast to `any` for the constants/functions that moved between minor versions
// so the code compiles regardless of the exact patch installed.
const FS = FileSystem as any

export function useDownload(song: Song) {
  const { downloads, addDownload, removeDownload } = usePlayerStore()
  const [progress, setProgress] = useState(0)
  const [state, setState] = useState<DownloadState>(
    downloads[song.id] ? 'done' : 'idle'
  )

  const isDownloaded = Boolean(downloads[song.id])

  const download = useCallback(async () => {
    if (state === 'downloading' || isDownloaded) return

    const url: string =
      song.downloadUrl?.[4]?.link ||
      song.downloadUrl?.[4]?.url ||
      song.downloadUrl?.[3]?.link ||
      song.downloadUrl?.[3]?.url ||
      song.downloadUrl?.[0]?.link ||
      song.downloadUrl?.[0]?.url

    if (!url) return

    setState('downloading')
    setProgress(0)

    try {
      const docDir: string = FS.documentDirectory ?? ''
      const dir = docDir + 'songs/'

      const dirInfo = await FS.getInfoAsync(dir)
      if (!dirInfo.exists) {
        await FS.makeDirectoryAsync(dir, { intermediates: true })
      }

      const fileUri = dir + song.id + '.mp3'

      const downloadResumable: FileSystem.DownloadResumable =
        FS.createDownloadResumable(
          url,
          fileUri,
          {},
          (p: { totalBytesWritten: number; totalBytesExpectedToWrite: number }) => {
            if (p.totalBytesExpectedToWrite > 0) {
              setProgress(p.totalBytesWritten / p.totalBytesExpectedToWrite)
            }
          }
        )

      const result = await downloadResumable.downloadAsync()
      if (result?.uri) {
        addDownload(song.id, result.uri)
        setState('done')
        setProgress(1)
      } else {
        setState('error')
      }
    } catch (e) {
      console.warn('Download error:', e)
      setState('error')
    }
  }, [song.id, state, isDownloaded])

  const deleteDownload = useCallback(async () => {
    const uri = downloads[song.id]
    if (uri) {
      try {
        await FS.deleteAsync(uri, { idempotent: true })
      } catch (_) {}
      removeDownload(song.id)
      setState('idle')
      setProgress(0)
    }
  }, [song.id, downloads])

  return { state, progress, isDownloaded, download, deleteDownload }
}