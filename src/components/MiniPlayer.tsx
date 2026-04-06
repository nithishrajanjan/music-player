import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { usePlayerStore } from '../store/playerStore'
import { useTheme } from '../context/ThemeContext'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { getImage } from '../utils/getImage'

type RootStackParamList = {
  Home: undefined
  Player: undefined
  Queue: undefined
}

export default function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    queue,
    currentIndex,
    position,
    duration,
    shuffleOn,
    repeatMode,
  } = usePlayerStore()

  const { theme } = useTheme()
  const s = styles(theme)
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  if (!currentSong) return null

  const image = getImage(currentSong.image)
  const hasPrev = currentIndex > 0
  const hasNext =
    currentIndex < queue.length - 1 || repeatMode !== 'off' || shuffleOn
  const progress = duration > 0 ? position / duration : 0

  return (
    <TouchableOpacity
      style={s.container}
      activeOpacity={0.95}
      onPress={() => navigation.navigate('Player')}
    >
      {/* Progress line */}
      <View style={s.progressTrack}>
        <View style={[s.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={s.inner}>
        {/* Album art */}
        <Image source={{ uri: image }} style={s.image} />

        {/* Song info */}
        <View style={s.info}>
          <Text numberOfLines={1} style={s.title}>
            {currentSong.name}
          </Text>
          <Text numberOfLines={1} style={s.artist}>
            {currentSong.primaryArtists}
          </Text>
        </View>

        {/* Mode indicators */}
        {(shuffleOn || repeatMode !== 'off') && (
          <View style={s.modeIndicators}>
            {shuffleOn && (
              <Ionicons name="shuffle-outline" size={12} color={theme.accent} />
            )}
            {repeatMode !== 'off' && (
              <Ionicons name="repeat" size={12} color={theme.accent} />
            )}
          </View>
        )}

        {/* Controls */}
        <TouchableOpacity
          onPress={(e) => { e.stopPropagation(); playPrev() }}
          disabled={!hasPrev}
          style={[s.iconBtn, !hasPrev && s.disabled]}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <Ionicons
            name="play-skip-back"
            size={20}
            color={hasPrev ? theme.iconActive : theme.iconDisabled}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={(e) => { e.stopPropagation(); togglePlay() }}
          style={s.playBtn}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color={theme.textOnDark}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={(e) => { e.stopPropagation(); playNext() }}
          disabled={!hasNext}
          style={[s.iconBtn, !hasNext && s.disabled]}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <Ionicons
            name="play-skip-forward"
            size={20}
            color={hasNext ? theme.iconActive : theme.iconDisabled}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )
}

const styles = (theme: ReturnType<typeof import('../context/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      bottom: 0,
      width: '100%',
      backgroundColor: theme.bgMiniPlayer,
      borderTopWidth: 1,
      borderTopColor: theme.border,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 10,
      zIndex: 100,
    },
    progressTrack: {
      height: 2,
      width: '100%',
      backgroundColor: theme.sliderTrack,
    },
    progressFill: {
      height: 2,
      backgroundColor: theme.accent,
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 10,
    },
    image: {
      width: 46,
      height: 46,
      borderRadius: 10,
    },
    info: {
      flex: 1,
    },
    title: {
      fontWeight: '600',
      fontSize: 13,
      color: theme.textPrimary,
    },
    artist: {
      color: theme.textSecondary,
      fontSize: 11,
      marginTop: 1,
    },
    modeIndicators: {
      flexDirection: 'row',
      gap: 2,
      alignItems: 'center',
    },
    iconBtn: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    playBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.bgPlayBtn,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disabled: {
      opacity: 0.25,
    },
  })