import React, { useCallback } from 'react'
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  StatusBar,
} from 'react-native'
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist'
import { Ionicons } from '@expo/vector-icons'
import { usePlayerStore, Song } from '../store/playerStore'
import { useTheme } from '../context/ThemeContext'
import { getImage } from '../utils/getImage'
import { useNavigation } from '@react-navigation/native'
import DownloadButton from '../components/DownloadButton'

export default function QueueScreen() {
  const {
    queue,
    currentSong,
    currentIndex,
    setSongWithQueue,
    removeFromQueue,
    reorderQueue,
    clearQueue,
  } = usePlayerStore()

  const { theme, isDark } = useTheme()
  const s = styles(theme)
  const navigation = useNavigation()

  const handleDragEnd = useCallback(
    ({ data, from, to }: { data: Song[]; from: number; to: number }) => {
      reorderQueue(from, to)
    },
    [reorderQueue]
  )

  const handleRemove = (song: Song) => {
    Alert.alert(
      'Remove from Queue',
      `Remove "${song.name}" from queue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFromQueue(song.id),
        },
      ]
    )
  }

  const handleClear = () => {
    Alert.alert('Clear Queue', 'Remove all songs from the queue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: clearQueue,
      },
    ])
  }

  const renderItem = useCallback(
    ({ item, drag, isActive, getIndex }: RenderItemParams<Song>) => {
      const index = getIndex() ?? 0
      const isCurrentSong = item.id === currentSong?.id
      const image = getImage(item.image)

      return (
        <ScaleDecorator>
          <TouchableOpacity
            style={[
              s.card,
              isCurrentSong && s.cardActive,
              isActive && s.cardDragging,
            ]}
            onPress={() => setSongWithQueue(item, queue)}
            activeOpacity={0.7}
          >
            {/* Position number */}
            <Text style={[s.position, isCurrentSong && s.positionActive]}>
              {isCurrentSong ? (
                <Ionicons name="musical-notes" size={14} color={theme.accent} />
              ) : (
                index + 1
              )}
            </Text>

            {/* Album art */}
            <Image source={{ uri: image }} style={s.image} />

            {/* Info */}
            <View style={s.info}>
              <Text
                style={[s.title, isCurrentSong && s.titleActive]}
                numberOfLines={1}
              >
                {item.name}
              </Text>
              <Text style={s.artist} numberOfLines={1}>
                {item.primaryArtists}
              </Text>
            </View>

            {/* Download */}
            <DownloadButton song={item} size={18} />

            {/* Remove */}
            <TouchableOpacity
              style={s.removeBtn}
              onPress={() => handleRemove(item)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={theme.textMuted}
              />
            </TouchableOpacity>

            {/* Drag handle */}
            <TouchableOpacity
              onLongPress={drag}
              style={s.dragHandle}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
            >
              <Ionicons
                name="reorder-three"
                size={22}
                color={theme.textMuted}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </ScaleDecorator>
      )
    },
    [currentSong, queue, theme]
  )

  return (
    <View style={s.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />

      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Queue</Text>
        <Text style={s.headerCount}>{queue.length} songs</Text>
        {queue.length > 0 && (
          <TouchableOpacity style={s.clearBtn} onPress={handleClear}>
            <Ionicons name="trash-outline" size={16} color={theme.destructive} />
            <Text style={[s.clearText, { color: theme.destructive }]}>
              Clear
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {queue.length === 0 ? (
        <View style={s.empty}>
          <Ionicons name="musical-notes-outline" size={48} color={theme.textMuted} />
          <Text style={s.emptyTitle}>Queue is empty</Text>
          <Text style={s.emptySubtitle}>
            Add songs from the home screen to build your queue
          </Text>
        </View>
      ) : (
        <DraggableFlatList
          data={queue}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onDragEnd={handleDragEnd}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => (
            <View style={s.separator} />
          )}
        />
      )}
    </View>
  )
}

const styles = (theme: ReturnType<typeof import('../context/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bg,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.divider,
    },
    headerTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    headerCount: {
      flex: 1,
      fontSize: 13,
      color: theme.textMuted,
    },
    clearBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.destructive + '44',
    },
    clearText: {
      fontSize: 12,
      fontWeight: '600',
    },

    card: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 16,
      gap: 10,
      backgroundColor: theme.bg,
    },
    cardActive: {
      backgroundColor: theme.accentSoft,
    },
    cardDragging: {
      backgroundColor: theme.bgCard,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 8,
    },

    position: {
      width: 22,
      textAlign: 'center',
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '600',
    },
    positionActive: {
      color: theme.accent,
    },

    image: {
      width: 48,
      height: 48,
      borderRadius: 8,
    },

    info: {
      flex: 1,
    },
    title: {
      fontWeight: '600',
      fontSize: 14,
      color: theme.textPrimary,
    },
    titleActive: {
      color: theme.accent,
    },
    artist: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
    },

    removeBtn: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dragHandle: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },

    separator: {
      height: 1,
      backgroundColor: theme.divider,
      marginLeft: 96,
    },

    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      paddingHorizontal: 32,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    emptySubtitle: {
      fontSize: 13,
      color: theme.textMuted,
      textAlign: 'center',
      lineHeight: 20,
    },
  })