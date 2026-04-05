import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { View } from 'react-native'

import HomeScreen from '../screens/HomeScreen'
import Player from '../components/Player'
import MiniPlayer from '../components/MiniPlayer'
import { useTheme } from '../context/ThemeContext'

const Stack = createNativeStackNavigator()

export default function AppNavigator() {
  const { theme, isDark } = useTheme()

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
        </Stack.Navigator>

        {/* MiniPlayer floats above all screens */}
        <MiniPlayer />
      </View>
    </NavigationContainer>
  )
}