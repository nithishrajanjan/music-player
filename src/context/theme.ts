export interface Theme {
  mode: 'light' | 'dark'
  bg: string
  bgCard: string
  bgInput: string
  bgMiniPlayer: string
  bgPlayBtn: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  textOnDark: string
  accent: string
  accentSoft: string
  border: string
  divider: string
  sliderTrack: string
  sliderFill: string
  sliderThumb: string
  badgeBg: string
  badgeText: string
  iconActive: string
  iconDisabled: string
  iconOnDark: string
  shadowColor: string
}
 
export const lightTheme: Theme = {
  mode: 'light',
 
  // ── Backgrounds ────────────────────────────────────────────
  bg: '#F5F5F0',           // warm off-white canvas
  bgCard: '#FFFFFF',
  bgInput: '#ECECEA',
  bgMiniPlayer: '#FFFFFF',
  bgPlayBtn: '#111111',
 
  // ── Text ──────────────────────────────────────────────────
  textPrimary: '#111111',
  textSecondary: '#777777',
  textMuted: '#AAAAAA',
  textOnDark: '#FFFFFF',
 
  // ── Accents ───────────────────────────────────────────────
  accent: '#FF4757',       // vivid red — play button ring, active states
  accentSoft: '#FFE0E3',   // tinted chip background
 
  // ── Borders & Dividers ────────────────────────────────────
  border: '#E0E0DA',
  divider: '#EBEBEB',
 
  // ── Slider ────────────────────────────────────────────────
  sliderTrack: '#DDDDDD',
  sliderFill: '#111111',
  sliderThumb: '#111111',
 
  // ── Badge ─────────────────────────────────────────────────
  badgeBg: '#111111',
  badgeText: '#FFFFFF',
 
  // ── Icon ──────────────────────────────────────────────────
  iconActive: '#111111',
  iconDisabled: '#CCCCCC',
  iconOnDark: '#FFFFFF',
 
  // ── Shadow ────────────────────────────────────────────────
  shadowColor: '#000000',
}
 
export const darkTheme: Theme = {
  mode: 'dark',
 
  bg: '#0D0D0D',
  bgCard: '#1A1A1A',
  bgInput: '#222222',
  bgMiniPlayer: '#181818',
  bgPlayBtn: '#FFFFFF',
 
  textPrimary: '#F0F0F0',
  textSecondary: '#AAAAAA',
  textMuted: '#555555',
  textOnDark: '#111111',
 
  accent: '#FF4757',
  accentSoft: '#3A1518',
 
  border: '#2A2A2A',
  divider: '#222222',
 
  sliderTrack: '#333333',
  sliderFill: '#FFFFFF',
  sliderThumb: '#FFFFFF',
 
  badgeBg: '#FF4757',
  badgeText: '#FFFFFF',
 
  iconActive: '#F0F0F0',
  iconDisabled: '#3A3A3A',
  iconOnDark: '#111111',
 
  shadowColor: '#000000',
}