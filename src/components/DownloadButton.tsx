import React from 'react'
import {
  TouchableOpacity,
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '../context/ThemeContext'
import { useDownload } from '../hooks/useDownload'
import { Song } from '../store/playerStore'

interface Props {
  song: Song
  size?: number
}

export default function DownloadButton({ song, size = 20 }: Props) {
  const { theme } = useTheme()
  const { state, progress, isDownloaded, download, deleteDownload } =
    useDownload(song)

  const handlePress = () => {
    if (isDownloaded) {
      Alert.alert(
        'Remove Download',
        `Delete offline copy of "${song.name}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: deleteDownload },
        ]
      )
    } else {
      download()
    }
  }

  if (state === 'downloading') {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={theme.accent} />
      </View>
    )
  }

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons
        name={
          isDownloaded
            ? 'cloud-done'
            : state === 'error'
            ? 'cloud-offline-outline'
            : 'cloud-download-outline'
        }
        size={size}
        color={
          isDownloaded
            ? theme.success
            : state === 'error'
            ? theme.destructive
            : theme.textMuted
        }
      />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
})