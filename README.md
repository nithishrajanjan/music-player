r# Lokal Music Player

A React Native music player app built with Expo that streams songs from JioSaavn. Supports search, queue management, offline downloads, shuffle/repeat, and light/dark themes.

---

## Setup

### Prerequisites

- Node.js 18+
- Java 21 (required — Java 24 breaks the Kotlin build)
- Android SDK with NDK `26.1.10909125`
- An Android device or emulator

> **Note:** Audio playback does not work reliably on emulators. Test on a real device.

### Install

```sh
git clone <repo-url>
cd lokal-music-player
npm install
```

### Set Java 21

Add to `~/.zshrc` (or `~/.bashrc`):

```sh
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home
```

Then reload: `source ~/.zshrc`

### Run on Android

```sh
npx expo run:android
```

For a physical device: enable **USB Debugging** in Developer Options, connect via USB, then run the command above.

---

## Architecture

```
App.tsx
└── GestureHandlerRootView
    └── ThemeProvider
        ├── AudioBridge          # mounts useAudioPlayer hook
        └── NavigationContainer
            ├── HomeScreen       # search & discovery
            ├── Player           # full-screen player
            ├── QueueScreen      # drag-to-reorder queue
            └── MiniPlayer       # floats above all screens (z-index: 100)
```

### State — Zustand + MMKV

All playback state lives in a single Zustand store (`src/store/playerStore.ts`).

**Persisted across sessions** (via MMKV):
- `currentSong`, `queue`, `currentIndex`
- `shuffleOn`, `repeatMode`
- `downloads` — map of `songId → localUri`

**Not persisted** (reset on launch):
- `isPlaying`, `position`, `duration`

### Audio — expo-av

`useAudioPlayer` (`src/hooks/useAudioPlayer.ts`) manages the `Audio.Sound` lifecycle:

1. Watches `currentSong` in the store
2. Unloads the previous sound, then loads the new one
3. Prefers a locally downloaded file; falls back to the highest-quality stream URL
4. Reports `position` and `duration` back to the store via status callbacks
5. Calls `playNext()` when `didJustFinish` fires

**Seek bridge:** the store exposes a `seekTo` slot that `useAudioPlayer` registers into on mount. This avoids a circular dependency between the hook and the store.

### API — JioSaavn (unofficial)

**Base URL:** `https://jiosaavn-api-privatecvc2.vercel.app`

| Function | Endpoint |
|---|---|
| `searchSongs(query, page, limit)` | `/search/songs?query=&page=&limit=` |
| `getSongDetails(id)` | `/songs?id=` |

Errors are caught silently and return empty arrays — the app degrades gracefully.

### Navigation

Native stack with three routes: `Home → Player → Queue`. MiniPlayer is rendered outside the stack and floats above every screen.

### Theming

`ThemeContext` provides `theme`, `isDark`, and `toggleTheme`. Two palettes are defined in `src/context/theme.ts`. Theme preference is **not persisted** — it resets to light on each launch.

---

## Project Structure

```
src/
├── api/            saavnApi.ts — search and song detail fetching
├── components/     Player, MiniPlayer, DownloadButton
├── context/        ThemeContext, theme color definitions
├── hooks/          useAudioPlayer, useDownload
├── navigation/     AppNavigator (stack + floating MiniPlayer)
├── screens/        HomeScreen, QueueScreen
├── store/          playerStore — single Zustand store
└── utils/          getImage — picks best-resolution image URL
```

---

## Key Trade-offs

| Decision | Choice | Why |
|---|---|---|
| State management | Zustand | Minimal boilerplate; built-in persist middleware |
| Storage backend | MMKV | ~30× faster than AsyncStorage; works with Zustand middleware |
| Audio library | expo-av | Managed Expo module; handles background audio and silent mode |
| Theme persistence | None (in-memory) | Acceptable reset UX; avoids extra async storage read on launch |
| Error handling | Silent + console.warn | Graceful degradation — streaming falls back cleanly |
| Queue on shuffle | Shuffled on `setSongWithQueue` | Shuffle applied once at queue-set time, not on every `next` call |
| Seek implementation | Callback bridge via store | Prevents hook ↔ store circular dependency |
| Stream quality | Prefers `downloadUrl[4]` (320kbps) | Best available; falls back to lower indices if missing |
| Emulator audio | Not supported | Android emulator audio is unreliable; real device required |
