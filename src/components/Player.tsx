import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native'
import Slider from '@react-native-community/slider'
import { Ionicons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'
import { usePlayerStore, RepeatMode } from '../store/playerStore'
import { getImage } from '../utils/getImage'
import { useTheme } from '../context/ThemeContext'
import { useEffect, useState } from 'react'
import { useNavigation } from '@react-navigation/native'
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import DownloadButton from '../components/DownloadButton'

type RootStackParamList = {
  Home: undefined
  Player: undefined
  Queue: undefined
}

type IoniconsName = ComponentProps<typeof Ionicons>['name']

const { width, height } = Dimensions.get('window')
const ARTWORK_SIZE = Math.min(width - 80, height - 460)

function repeatIcon(mode: RepeatMode): IoniconsName {
  if (mode === 'one') return 'repeat'
  return 'repeat-outline'
}

export default function Player() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    position,
    duration,
    seekTo,
    playNext,
    playPrev,
    queue,
    currentIndex,
    shuffleOn,
    repeatMode,
    toggleShuffle,
    cycleRepeat,
  } = usePlayerStore()

  const { theme, isDark, toggleTheme } = useTheme()
  const s = styles(theme)
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>()

  const [sliderValue, setSliderValue] = useState(0)
  const [isSeeking, setIsSeeking] = useState(false)

  useEffect(() => {
    if (!isSeeking) setSliderValue(position)
  }, [position, isSeeking])

  const formatTime = (ms: number) => {
    if (!ms) return '0:00'
    const totalSec = Math.floor(ms / 1000)
    const m = Math.floor(totalSec / 60)
    const s = totalSec % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  if (!currentSong) return null

  const image = getImage(currentSong.image)
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < queue.length - 1 || repeatMode !== 'off' || shuffleOn

  return (
    <View style={s.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />

      {/* Top bar: theme toggle + queue button */}
      <View style={s.topBar}>
        <TouchableOpacity style={s.topBtn} onPress={toggleTheme}>
          <Ionicons
            name={isDark ? 'sunny-outline' : 'moon-outline'}
            size={18}
            color={theme.textSecondary}
          />
        </TouchableOpacity>

        <View style={s.topCenter}>
          <Text style={s.nowPlayingLabel}>NOW PLAYING</Text>
        </View>

        <TouchableOpacity
          style={s.topBtn}
          onPress={() => navigation.navigate('Queue')}
        >
          <Ionicons name="list" size={18} color={theme.textSecondary} />
          {queue.length > 0 && (
            <View style={s.queueCountBadge}>
              <Text style={s.queueCountText}>
                {queue.length > 99 ? '99+' : queue.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Album Art */}
      <View style={s.artworkWrap}>
        <Image source={{ uri: image }} style={s.artwork} />
      </View>

      {/* Song Info + download + heart */}
      <View style={s.infoRow}>
        <View style={s.infoText}>
          <Text style={s.title} numberOfLines={1}>
            {currentSong.name}
          </Text>
          <Text style={s.artist} numberOfLines={1}>
            {currentSong.primaryArtists}
          </Text>
        </View>

        <DownloadButton song={currentSong} size={22} />

        <TouchableOpacity style={s.heartBtn}>
          <Ionicons name="heart-outline" size={22} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Queue pill */}
      {queue.length > 1 && (
        <TouchableOpacity
          style={s.queuePill}
          onPress={() => navigation.navigate('Queue')}
        >
          <Ionicons name="list" size={11} color={theme.textMuted} />
          <Text style={s.queueText}>
            {currentIndex + 1} / {queue.length}
          </Text>
        </TouchableOpacity>
      )}

      {/* Seek Bar */}
      <Slider
        style={s.slider}
        minimumValue={0}
        maximumValue={duration || 1}
        value={sliderValue}
        minimumTrackTintColor={theme.sliderFill}
        maximumTrackTintColor={theme.sliderTrack}
        thumbTintColor={theme.sliderThumb}
        onSlidingStart={() => setIsSeeking(true)}
        onValueChange={(v) => setSliderValue(v)}
        onSlidingComplete={(v) => {
          seekTo(v)
          setIsSeeking(false)
        }}
      />

      {/* Time labels */}
      <View style={s.timeRow}>
        <Text style={s.timeText}>{formatTime(position)}</Text>
        <Text style={s.timeText}>{formatTime(duration)}</Text>
      </View>

      {/* Controls */}
      <View style={s.controls}>
        {/* Shuffle */}
        <TouchableOpacity style={s.sideBtn} onPress={toggleShuffle}>
          <Ionicons
            name="shuffle-outline"
            size={22}
            color={shuffleOn ? theme.accent : theme.textMuted}
          />
          {shuffleOn && <View style={[s.modeDot, { backgroundColor: theme.accent }]} />}
        </TouchableOpacity>

        {/* Previous */}
        <TouchableOpacity
          style={[s.skipBtn, !hasPrev && s.btnDisabled]}
          onPress={playPrev}
          disabled={!hasPrev}
        >
          <Ionicons
            name="play-skip-back"
            size={28}
            color={hasPrev ? theme.iconActive : theme.iconDisabled}
          />
        </TouchableOpacity>

        {/* Play / Pause */}
        <TouchableOpacity style={s.playBtn} onPress={togglePlay} activeOpacity={0.85}>
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={32}
            color={theme.textOnDark}
          />
        </TouchableOpacity>

        {/* Next */}
        <TouchableOpacity
          style={[s.skipBtn, !hasNext && s.btnDisabled]}
          onPress={playNext}
          disabled={!hasNext}
        >
          <Ionicons
            name="play-skip-forward"
            size={28}
            color={hasNext ? theme.iconActive : theme.iconDisabled}
          />
        </TouchableOpacity>

        {/* Repeat */}
        <TouchableOpacity style={s.sideBtn} onPress={cycleRepeat}>
          <Ionicons
            name={repeatIcon(repeatMode)}
            size={22}
            color={repeatMode !== 'off' ? theme.accent : theme.textMuted}
          />
          {repeatMode !== 'off' && (
            <View style={[s.modeDot, { backgroundColor: theme.accent }]} />
          )}
          {repeatMode === 'one' && (
            <View style={s.repeatOneOverlay}>
              <Text style={[s.repeatOneText, { color: theme.accent }]}>1</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = (theme: ReturnType<typeof import('../context/ThemeContext').useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.bg,
      alignItems: 'center',
      paddingHorizontal: 28,
      paddingTop: 8,
      paddingBottom: 28,
    },

    // ── Top bar ──────────────────────────────────────────────────
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      marginBottom: 16,
    },
    topBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.bgCard,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    topCenter: {
      flex: 1,
      alignItems: 'center',
    },
    nowPlayingLabel: {
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1.5,
      color: theme.textMuted,
    },
    queueCountBadge: {
      position: 'absolute',
      top: -4,
      right: -4,
      backgroundColor: theme.accent,
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 3,
    },
    queueCountText: {
      color: '#fff',
      fontSize: 9,
      fontWeight: '700',
    },

    // ── Artwork ──────────────────────────────────────────────────
    artworkWrap: {
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
      elevation: 12,
      borderRadius: 24,
      marginBottom: 20,
    },
    artwork: {
      width: ARTWORK_SIZE,
      height: ARTWORK_SIZE,
      borderRadius: 24,
    },

    // ── Song info ────────────────────────────────────────────────
    infoRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      gap: 8,
    },
    infoText: {
      flex: 1,
    },
    title: {
      fontSize: 20,
      fontWeight: '700',
      color: theme.textPrimary,
      letterSpacing: -0.3,
    },
    artist: {
      fontSize: 14,
      color: theme.textSecondary,
      marginTop: 2,
    },
    heartBtn: {
      padding: 4,
    },

    // ── Queue pill ───────────────────────────────────────────────
    queuePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      alignSelf: 'flex-start',
      backgroundColor: theme.bgInput,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      marginBottom: 12,
    },
    queueText: {
      fontSize: 11,
      color: theme.textMuted,
      fontWeight: '600',
    },

    // ── Seek ─────────────────────────────────────────────────────
    slider: {
      width: '100%',
      height: 36,
    },
    timeRow: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: -4,
    },
    timeText: {
      fontSize: 12,
      color: theme.textMuted,
      fontWeight: '500',
    },

    // ── Controls ─────────────────────────────────────────────────
    controls: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      marginTop: 20,
    },
    sideBtn: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    skipBtn: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    playBtn: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: theme.bgPlayBtn,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
    btnDisabled: {
      opacity: 0.25,
    },
    modeDot: {
      position: 'absolute',
      bottom: 4,
      width: 4,
      height: 4,
      borderRadius: 2,
    },
    repeatOneOverlay: {
      position: 'absolute',
      top: 6,
      right: 4,
    },
    repeatOneText: {
      fontSize: 8,
      fontWeight: '900',
    },
  })