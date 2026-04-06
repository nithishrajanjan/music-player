import { GestureHandlerRootView } from 'react-native-gesture-handler'
import AppNavigator from './src/navigation/AppNavigator'
import useAudioPlayer from './src/hooks/useAudioPlayer'
import { ThemeProvider } from './src/context/ThemeContext'

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AudioBridge />
        <AppNavigator />
      </ThemeProvider>
    </GestureHandlerRootView>
  )
}

function AudioBridge() {
  useAudioPlayer()
  return null
}