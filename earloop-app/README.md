# EarLoop

A mobile app for learning music by ear: interval, scale-degree, and chord
recognition drills, plus a record/import → slow-down → loop tool for
chunking out solos and phrases by hand.

Built with React + TypeScript + Vite, wrapped for iOS/Android with
[Capacitor](https://capacitorjs.com/).

## Features

- **Ear Trainer** — interval recognition, functional scale-degree drills
  (with a I–IV–V–I cadence to establish a tonal center), and chord/quality
  recognition. All tones are synthesized with the Web Audio API, no audio
  samples required.
- **Looper** — import an audio file or record from the microphone, then
  slow playback down without shifting pitch (`playbackRate` +
  `preservesPitch`), drag out a loop region on the waveform, and save named
  phrases per track for later practice.
- **Library** — browse, rename, and delete saved tracks and their phrases.
  Everything is stored locally in IndexedDB; there is no backend.

## Development

```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # type-check and build for production
```

## Native builds

The `ios/` and `android/` Capacitor projects are scaffolded and request
microphone access (`NSMicrophoneUsageDescription`, `RECORD_AUDIO`). After
building the web app, sync native projects with:

```bash
npx cap sync
```

Then open `ios/App/App.xcworkspace` in Xcode or `android/` in Android
Studio to build and run on a simulator/device.
