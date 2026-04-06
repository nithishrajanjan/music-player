export interface Theme {
  mode: 'light' | 'dark'
  bg: string
  bgCard: string
  bgInput: string
  bgMiniPlayer: string
  bgPlayBtn: string
  bgSheet: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  textOnDark: string
  accent: string
  accentSoft: string
  accentGlow: string
  border: string
  divider: string
  sliderTrack: string
  sliderFill: string
  sliderThumb: string
  badgeBg: string
  badgeText: string
  badgeQueue: string
  badgeQueueText: string
  iconActive: string
  iconDisabled: string
  iconOnDark: string
  shadowColor: string
  destructive: string
  success: string
}

export const lightTheme: Theme = {
  mode: 'light',

  bg: '#F7F5F0',
  bgCard: '#FFFFFF',
  bgInput: '#EDECEA',
  bgMiniPlayer: '#FFFFFF',
  bgPlayBtn: '#111111',
  bgSheet: '#FFFFFF',

  textPrimary: '#111111',
  textSecondary: '#666666',
  textMuted: '#AAAAAA',
  textOnDark: '#FFFFFF',

  accent: '#FF4757',
  accentSoft: '#FFE8EA',
  accentGlow: 'rgba(255,71,87,0.18)',

  border: '#E2E0DA',
  divider: '#EBEBEB',

  sliderTrack: '#DDDDDD',
  sliderFill: '#111111',
  sliderThumb: '#111111',

  badgeBg: '#111111',
  badgeText: '#FFFFFF',
  badgeQueue: '#FF4757',
  badgeQueueText: '#FFFFFF',

  iconActive: '#111111',
  iconDisabled: '#CCCCCC',
  iconOnDark: '#FFFFFF',

  shadowColor: '#000000',
  destructive: '#FF3B30',
  success: '#34C759',
}

export const darkTheme: Theme = {
  mode: 'dark',

  bg: '#0C0C0C',
  bgCard: '#181818',
  bgInput: '#222222',
  bgMiniPlayer: '#161616',
  bgPlayBtn: '#FFFFFF',
  bgSheet: '#1A1A1A',

  textPrimary: '#F2F2F2',
  textSecondary: '#999999',
  textMuted: '#505050',
  textOnDark: '#111111',

  accent: '#FF4757',
  accentSoft: '#3A1518',
  accentGlow: 'rgba(255,71,87,0.25)',

  border: '#282828',
  divider: '#1F1F1F',

  sliderTrack: '#2E2E2E',
  sliderFill: '#FFFFFF',
  sliderThumb: '#FFFFFF',

  badgeBg: '#2A2A2A',
  badgeText: '#F2F2F2',
  badgeQueue: '#FF4757',
  badgeQueueText: '#FFFFFF',

  iconActive: '#F2F2F2',
  iconDisabled: '#333333',
  iconOnDark: '#111111',

  shadowColor: '#000000',
  destructive: '#FF453A',
  success: '#30D158',
}