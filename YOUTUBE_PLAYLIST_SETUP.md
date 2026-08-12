# Haldi Wala — YouTube Playlist Player

The local MP3 player is replaced by the YouTube IFrame Player API.

Playlist ID:

`PLeatb7hupNV_AWUl_7ttbsKeCQh8tF5N4`

The website does not store MP3 files.

## Custom controls

- Play / Pause
- Previous / Next
- Shuffle
- Repeat
- Seek/progress
- Volume / mute
- Playlist drawer
- Open the full playlist on YouTube

## Run

```bash
npm install
npm run dev
```

The YouTube IFrame API is loaded automatically by `App.jsx`.

## Firebase active-user count

Copy `.env.example` to `.env.local` and add the Firebase Web App values. Enable Realtime Database in Firebase.

The live counter is active-session presence, not guaranteed unique people.

## Important

YouTube playback is subject to browser autoplay rules and the video's embedding availability. The actual audio/video is served by YouTube, not stored on your website.
