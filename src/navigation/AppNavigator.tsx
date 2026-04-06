import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { View } from 'react-native'

import HomeScreen from '../screens/HomeScreen'
import Player from '../components/Player'
import MiniPlayer from '../components/MiniPlayer'
import QueueScreen from '../screens/QueueScreen'
import { useTheme } from '../context/ThemeContext'
import { usePlayerStore } from '../store/playerStore'

export type RootStackParamList = {
  Home: undefined
  Player: undefined
  Queue: undefined
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function AppNavigator() {
  const { theme, isDark } = useTheme()
  const currentSong = usePlayerStore((s) => s.currentSong)

  return (
    <NavigationContainer theme={isDark ? DarkTheme : DefaultTheme}>
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: theme.bg },
            headerTintColor: theme.textPrimary,
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Discover' }}
          />
          <Stack.Screen
            name="Player"
            component={Player}
            options={{ title: 'Now Playing' }}
          />
          <Stack.Screen
            name="Queue"
            component={QueueScreen}
            options={{ title: 'Queue' }}
          />
        </Stack.Navigator>

        {/* MiniPlayer floats above all screens (only when a song is loaded) */}
        {currentSong && <MiniPlayer />}
      </View>
    </NavigationContainer>
  )
}