import { View } from 'react-native'
import AppNavigator from './src/navigation/AppNavigator'
import useAudioPlayer from './src/hooks/useAudioPlayer'
import { ThemeProvider } from './src/context/ThemeContext'
 
export default function App() {
  return (
    <ThemeProvider>
      {/* ✅ AudioPlayer singleton — never import this in Player.tsx */}
      <AudioBridge />
      <AppNavigator />
    </ThemeProvider>
  )
}
 
// Separate inner component so useAudioPlayer runs inside ThemeProvider tree
function AudioBridge() {
  useAudioPlayer()
  return null
}