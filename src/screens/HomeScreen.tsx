import { useEffect, useState } from 'react'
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

export default function HomeScreen() {
  const [query, setQuery] = useState('arijit')
  const [songs, setSongs] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const { setSongWithQueue, addToQueue, queue, currentSong } = usePlayerStore()
  const { theme, isDark, toggleTheme } = useTheme()
  const s = styles(theme)

  const fetchSongs = async () => {
    setLoading(true)
    const data = await searchSongs(query)
    setSongs(data)
    setLoading(false)
  }

  useEffect(() => { fetchSongs() }, [])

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
            showToast(`Added to queue`)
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

        {/* Right side: queue badge OR add-to-queue icon */}
        {isInQueue ? (
          <View style={s.queueBadge}>
            <Text style={s.queueBadgeText}>In Queue</Text>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => {
              addToQueue(item)
              showToast(`Added to queue`)
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name="add-circle-outline"
              size={22}
              color={theme.textMuted}
            />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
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
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={fetchSongs}
            style={s.input}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setSongs([]) }}>
              <Ionicons name="close-circle" size={16} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Dark / Light toggle */}
        <TouchableOpacity style={s.themeToggle} onPress={toggleTheme}>
          <Ionicons
            name={isDark ? 'sunny' : 'moon'}
            size={20}
            color={theme.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <Text style={s.hint}>Tap to play  •  Long press or + to queue</Text>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={theme.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 90 }}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={s.separator} />}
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

    // ── Search ──────────────────────────────────────────────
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

    // ── Song Card ───────────────────────────────────────────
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
      inset: 0,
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
  })