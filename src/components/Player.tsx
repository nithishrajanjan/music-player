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
import { usePlayerStore } from '../store/playerStore'
import { getImage } from '../utils/getImage'
import { useTheme } from '../context/ThemeContext'
import { useEffect, useState } from 'react'
 
const { width, height } = Dimensions.get('window')
// Cap artwork so it never pushes controls off screen
// Reserve ~340px for header, song info, slider, controls, padding
const ARTWORK_SIZE = Math.min(width - 160, height - 480)
 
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
  } = usePlayerStore()
 
  const { theme, isDark, toggleTheme } = useTheme()
  const s = styles(theme)
 
  const [sliderValue, setSliderValue] = useState(0)
  const [isSeeking, setIsSeeking] = useState(false)
 
  // ✅ ALL hooks before early return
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
 
  // ✅ Early return AFTER all hooks
  if (!currentSong) return null
 
  const image = getImage(currentSong.image)
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < queue.length - 1
  const progress = duration > 0 ? position / duration : 0
 
  return (
    <View style={s.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
 
      {/* Theme toggle top-right */}
      <TouchableOpacity style={s.themeBtn} onPress={toggleTheme}>
        <Ionicons
          name={isDark ? 'sunny-outline' : 'moon-outline'}
          size={20}
          color={theme.textSecondary}
        />
      </TouchableOpacity>
 
      {/* Album Art */}
      <View style={s.artworkWrap}>
        <Image source={{ uri: image }} style={s.artwork} />
      </View>
 
      {/* Song Info */}
      <View style={s.infoRow}>
        <View style={s.infoText}>
          <Text style={s.title} numberOfLines={1}>
            {currentSong.name}
          </Text>
          <Text style={s.artist} numberOfLines={1}>
            {currentSong.primaryArtists}
          </Text>
        </View>
        {/* Heart / favourite placeholder */}
        <TouchableOpacity style={s.heartBtn}>
          <Ionicons name="heart-outline" size={24} color={theme.textSecondary} />
        </TouchableOpacity>
      </View>
 
      {/* Queue pill */}
      {queue.length > 1 && (
        <View style={s.queuePill}>
          <Ionicons name="list" size={11} color={theme.textMuted} />
          <Text style={s.queueText}>
            {currentIndex + 1} / {queue.length}
          </Text>
        </View>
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
        {/* Shuffle (decorative) */}
        <TouchableOpacity style={s.sideBtn}>
          <Ionicons name="shuffle-outline" size={22} color={theme.textMuted} />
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
 
        {/* Play / Pause — main button */}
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
 
        {/* Repeat (decorative) */}
        <TouchableOpacity style={s.sideBtn}>
          <Ionicons name="repeat-outline" size={22} color={theme.textMuted} />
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
      paddingTop: 12,
      paddingBottom: 28,
    },
 
    themeBtn: {
      alignSelf: 'flex-end',
      padding: 8,
      borderRadius: 20,
      backgroundColor: theme.bgCard,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
 
    // ── Artwork ────────────────────────────────────────────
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
 
    // ── Song info ─────────────────────────────────────────
    infoRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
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
      padding: 6,
      marginLeft: 8,
    },
 
    // ── Queue pill ────────────────────────────────────────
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
 
    // ── Seek ──────────────────────────────────────────────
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
 
    // ── Controls ──────────────────────────────────────────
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
  })