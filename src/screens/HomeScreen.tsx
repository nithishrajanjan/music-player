import { useEffect, useState, useCallback, useRef } from 'react'
import { usePlayerStore } from '../store/playerStore'
import { getImage } from '../utils/getImage'
import { useTheme } from '../context/ThemeContext'
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ToastAndroid,
  Platform,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { searchSongs } from '../api/saavnApi'
import DownloadButton from '../components/DownloadButton'

const PAGE_SIZE = 20

export default function HomeScreen() {
  const [query, setQuery] = useState('arijit')
  const [inputValue, setInputValue] = useState('arijit')
  const [songs, setSongs] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const isFirstLoad = useRef(true)

  const { setSongWithQueue, addToQueue, queue, currentSong } = usePlayerStore()
  const { theme, isDark, toggleTheme } = useTheme()
  const s = styles(theme)

  const fetchSongs = useCallback(async (q: string, p: number, append = false) => {
    if (p === 1) {
      setLoading(true)
    } else {
      setLoadingMore(true)
    }

    const data = await searchSongs(q, p, PAGE_SIZE)

    if (append) {
      setSongs((prev) => {
        const ids = new Set(prev.map((s: any) => s.id))
        return [...prev, ...data.filter((s: any) => !ids.has(s.id))]
      })
    } else {
      setSongs(data)
    }

    setHasMore(data.length === PAGE_SIZE)
    setLoading(false)
    setLoadingMore(false)
  }, [])

  useEffect(() => {
    fetchSongs(query, 1, false)
  }, [query])

  const handleSearch = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    setQuery(trimmed)
    setPage(1)
    setHasMore(true)
  }

  const handleLoadMore = () => {
    if (loadingMore || !hasMore || loading) return
    const nextPage = page + 1
    setPage(nextPage)
    fetchSongs(query, nextPage, true)
  }

  const showToast = (msg: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(msg, ToastAndroid.SHORT)
    } else {
      Alert.alert('', msg)
    }
  }

  const renderItem = ({ item }: any) => {
    const image = getImage(item.image)
    const isInQueue = queue.some((s) => s.id === item.id)
    const isCurrentSong = currentSong?.id === item.id

    return (
      <TouchableOpacity
        style={[s.card, isCurrentSong && s.cardActive]}
        activeOpacity={0.7}
        onPress={() => setSongWithQueue(item, songs)}
        onLongPress={() => {
          if (isInQueue) {
            showToast('Already in queue')
          } else {
            addToQueue(item)
            showToast('Added to queue')
          }
        }}
      >
        {/* Album art */}
        <View style={s.imageWrap}>
          <Image source={{ uri: image }} style={s.image} />
          {isCurrentSong && (
            <View style={s.playingOverlay}>
              <Ionicons name="musical-notes" size={18} color="#fff" />
            </View>
          )}
        </View>

        {/* Info */}
        <View style={s.info}>
          <Text style={[s.title, isCurrentSong && s.titleActive]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={s.artist} numberOfLines={1}>
            {item.primaryArtists}
          </Text>
        </View>

        {/* Right: download + queue */}
        <View style={s.rightActions}>
          <DownloadButton song={item} size={19} />

          {isInQueue ? (
            <View style={s.queueBadge}>
              <Text style={s.queueBadgeText}>In Queue</Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => {
                addToQueue(item)
                showToast('Added to queue')
              }}
              hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            >
              <Ionicons name="add-circle-outline" size={22} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    )
  }

  const renderFooter = () => {
    if (!loadingMore) return null
    return (
      <View style={s.footerLoader}>
        <ActivityIndicator color={theme.accent} size="small" />
      </View>
    )
  }

  return (
    <View style={s.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />

      {/* Search row */}
      <View style={s.searchRow}>
        <View style={s.inputWrap}>
          <Ionicons name="search" size={16} color={theme.textMuted} style={s.searchIcon} />
          <TextInput
            placeholder="Search songs..."
            placeholderTextColor={theme.textMuted}
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={handleSearch}
            style={s.input}
            returnKeyType="search"
          />
          {inputValue.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setInputValue('')
                setQuery('arijit')
                setPage(1)
              }}
            >
              <Ionicons name="close-circle" size={16} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={s.themeToggle} onPress={toggleTheme}>
          <Ionicons
            name={isDark ? 'sunny' : 'moon'}
            size={20}
            color={theme.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <Text style={s.hint}>Tap to play  •  Long press or + to queue  •  ↓ to download</Text>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={theme.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={renderFooter}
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
      paddingHorizontal: 16,
      paddingTop: 12,
    },

    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 8,
    },
    inputWrap: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.bgInput,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 10,
      gap: 8,
    },
    searchIcon: { marginRight: 2 },
    input: {
      flex: 1,
      fontSize: 14,
      color: theme.textPrimary,
      padding: 0,
    },
    themeToggle: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: theme.bgCard,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },

    hint: {
      fontSize: 11,
      color: theme.textMuted,
      textAlign: 'center',
      marginBottom: 14,
    },

    center: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    card: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 4,
      borderRadius: 12,
    },
    cardActive: {
      backgroundColor: theme.accentSoft,
    },

    imageWrap: {
      position: 'relative',
    },
    image: {
      width: 56,
      height: 56,
      borderRadius: 10,
    },
    playingOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      borderRadius: 10,
      backgroundColor: 'rgba(0,0,0,0.45)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    info: {
      flex: 1,
      marginLeft: 12,
      marginRight: 8,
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
      color: theme.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },

    rightActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },

    queueBadge: {
      backgroundColor: theme.badgeBg,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 20,
    },
    queueBadgeText: {
      color: theme.badgeText,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 0.3,
    },

    separator: {
      height: 1,
      backgroundColor: theme.divider,
      marginLeft: 72,
    },

    footerLoader: {
      paddingVertical: 20,
      alignItems: 'center',
    },
  })