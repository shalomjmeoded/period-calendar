# Cycle Journal (Period Calendar)

A private, local-first period and cycle tracking app built with Expo and React Native. Your data stays on your device—no account, cloud sync, ads, or analytics.

## Features

- **Today** — Quick period logging, cycle status, and predictions
- **Calendar** — Month view with period, fertile-window estimates, and log markers
- **Journal** — Daily logs (flow, mood, symptoms, notes)
- **Insights** — Cycle averages, variability, and trend charts (after enough logged cycles)
- **Clinician PDF** (Pro preview) — Export a date-ranged summary to share with a healthcare provider
- **Onboarding** — Life stage, cycle defaults, and optional reminders
- **Settings** — Appearance themes, life stage, privacy, and reminders

## Privacy

- SQLite database stored locally (`expo-sqlite`)
- No backend, login, or third-party tracking
- PDF export uses the system share sheet; nothing is uploaded automatically

## Tech stack

| Layer | Choice |
|--------|--------|
| Framework | [Expo](https://expo.dev) ~54, [Expo Router](https://docs.expo.dev/router/introduction/) |
| UI | React Native, TypeScript |
| State | [Zustand](https://github.com/pmndrs/zustand) |
| Database | `expo-sqlite` with SQL migrations |
| Dates | `date-fns` |

## Requirements

- Node.js 18+
- npm
- [Expo Go](https://expo.dev/go) (quick testing) or a [development build](https://docs.expo.dev/develop/development-builds/introduction/) (full native features)

## Getting started

```bash
git clone https://github.com/shalomjmeoded/period-calendar.git
cd period-calendar
npm install
npx expo start
```

Then press `i` for iOS simulator, `a` for Android, or `w` for web.

### Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run ios` | Open on iOS |
| `npm run android` | Open on Android |
| `npm run web` | Open in browser |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint (Expo config) |

## Pro preview (development)

Some features (e.g. clinician PDF export) require **Pro preview** enabled on the Pro tab. This is a local flag only—no payment integration in this project.

## Platform notes

### Web

- SQLite on web uses in-memory storage; data resets on full page reload.
- `metro.config.js` sets COOP/COEP headers required for `expo-sqlite` on web.
- PDF export opens the browser print dialog (Save as PDF).

### Expo Go

- **Push notifications** are not supported in Expo Go (SDK 53+). Use a development build to test reminders.
- The app skips notification scheduling automatically in Expo Go.

### Native builds

Run `npx expo prebuild` when you need `ios/` and `android/` folders for EAS Build or local Xcode/Android Studio.

`patch-package` applies a small `expo-sqlite` web patch on `npm install` (see `patches/`).

## Project structure

```
app/              # Expo Router screens (tabs, onboarding, settings)
src/
  components/     # UI components
  content/        # Disclaimers, education copy
  db/             # SQLite client, migrations, repositories
  modules/        # Prediction engine, validation
  services/       # Notifications, PDF export
  stores/         # Zustand stores
  theme/          # Colors, typography, spacing
```

## Medical disclaimer

This app provides estimates and logging tools only. It is **not** medical advice, contraception, or a diagnostic device. See in-app disclaimers and consult a qualified clinician for health decisions.

## License

Private project — all rights reserved unless otherwise specified by the repository owner.
