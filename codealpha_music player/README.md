# Aether — Music Player

A responsive music player web application built with semantic HTML5, CSS3, and vanilla JavaScript featuring playback controls, real-time progress seeking, volume management, an interactive playlist, and autoplay.

## Features

- **Audio Playback Controls**
  - Play / Pause, Next, and Previous buttons wired to the HTML5 `<audio>` element
  - Previous restarts the current track if playback is past 3 seconds, or steps back to the previous track
  - Shuffle and Repeat-one toggles
- **Track Metadata & Timing**
  - Displays song title, artist, genre tag, and dynamic SVG album artwork
  - Live `M:SS` elapsed time and total track duration synced via `loadedmetadata` and `timeupdate`
- **Progress Bar & Volume Control**
  - Interactive seek slider (`#progressRange`) with real-time scrubbing preview and dynamic accent fill
  - Volume slider (`#volumeRange`), percentage readout, and Mute/Unmute toggle (`#muteBtn`)
- **Playlist & Autoplay**
  - Clickable **Up Next** playlist showing cover thumbnails, titles, artists, durations, and animated equalizer bars on the active track
  - **Autoplay** switch (enabled by default) that automatically advances to the next track when playback ends
  - **+ Add Audio** local file picker (`audio/*`) to import your own tracks into the playlist
- **Keyboard Shortcuts & Responsive Design**
  - `Space`: Play / Pause
  - `ArrowLeft` / `ArrowRight`: Seek −5s / +5s
  - `N` / `P`: Next / Previous track
  - `M`: Mute / Unmute
  - Responsive layout stacks cleanly below `860px` and respects `prefers-reduced-motion: reduce`

## Project Structure

```text
music-player/
├── index.html                        # Player stage, controls, playlist drawer, and <audio> element
├── styles.css                        # Responsive layout, dynamic track accent theming, and sliders
├── script.js                         # Playback state, audio event listeners, playlist, and shortcuts
├── README.md                         # Project documentation
└── assets/
    ├── favicon.svg                   # Browser tab icon
    ├── covers/                       # SVG album artwork per track
    │   ├── midnight-echoes.svg
    │   ├── nordic-pulse.svg
    │   ├── solar-drift.svg
    │   └── velvet-rain.svg
    └── audio/                        # Built-in 16-bit PCM WAV tracks for offline playback
        ├── midnight-echoes.wav
        ├── nordic-pulse.wav
        ├── solar-drift.wav
        └── velvet-rain.wav
```

## Getting Started

No build step or server setup is required.

1. Open `index.html` directly in any modern web browser.
2. Click **Play** (or press `Space`) to start listening, or select any track in the **Up Next** list.
3. Toggle **Autoplay**, **Shuffle**, **Repeat**, or click **+ Add Audio** to queue local audio files.
