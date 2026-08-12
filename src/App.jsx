import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ExternalLink,
  ListMusic,
  Music2,
  Pause,
  Play,
  Repeat2,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import { useActiveUsers } from "./useActiveUsers";

const YOUTUBE_PLAYLIST_ID = "PLhcy6wNmBf_ECbWxKIerr5C1OMlBuiu3O";
const YOUTUBE_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}`;

const quotes = [
  { line1: "आज हल्दी है, आज संगीत है,", line2: "आज बस खुशियों की बात है।" },
  { line1: "हल्दी के रंग में रंग जाएं,", line2: "आज दिल से मुस्कुराएं।" },
  { line1: "पीला रंग, ढेर सारी खुशियां,", line2: "और अपनों का साथ।" },
  { line1: "ढोल बजे, सब नाचे,", line2: "हल्दी के रंग में दिल भी सजे।" },
  { line1: "रंग हल्दी का, खुशियां हजार,", line2: "आज है शादी का त्योहार।" },
  { line1: "आज ना कोई फिक्र, ना कोई गम,", line2: "बस नाचेंगे हम और तुम।" }
];

const artworkColors = [
  "linear-gradient(135deg,#f6b72b,#ffdf78)",
  "linear-gradient(135deg,#ff7b28,#ffd166)",
  "linear-gradient(135deg,#e7a90b,#ff8a3d)",
  "linear-gradient(135deg,#f7ce46,#d88b00)"
];

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function Artwork({ index = 0, large = false }) {
  return (
    <div
      className={`artwork ${large ? "artwork--large" : ""}`}
      style={{ background: artworkColors[index % artworkColors.length] }}
      aria-hidden="true"
    >
      <span>हल्दी</span>
      <small>♪</small>
    </div>
  );
}

export default function App() {
  const playerRef = useRef(null);
  const playerHostRef = useRef(null);

  const activeUsers = useActiveUsers();

  const [ytReady, setYtReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentTitle, setCurrentTitle] = useState("Haldi Songs");
  const [playlistItems, setPlaylistItems] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((value) => (value + 1) % quotes.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const createPlayer = () => {
      if (!window.YT?.Player || !playerHostRef.current || playerRef.current) return;

      playerRef.current = new window.YT.Player(playerHostRef.current, {
        width: "1",
        height: "1",
        playerVars: {
          listType: "playlist",
          list: YOUTUBE_PLAYLIST_ID,
          autoplay: 0,
          controls: 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1
        },
        events: {
          onReady: (event) => {
            setYtReady(true);
            event.target.setVolume(volume * 100);
            event.target.setLoop(repeat);
            refreshPlayerInfo(event.target);
          },
          onStateChange: (event) => {
            if (!window.YT) return;
            const isPlaying = event.data === window.YT.PlayerState.PLAYING;
            setPlaying(isPlaying);

            if (event.data === window.YT.PlayerState.ENDED && repeat) {
              event.target.playVideo();
            }

            refreshPlayerInfo(event.target);
          }
        }
      });
    };

    if (window.YT?.Player) {
      createPlayer();
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") previousCallback();
      createPlayer();
    };

    if (!document.getElementById("youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    return () => {
      if (playerRef.current?.destroy) playerRef.current.destroy();
      playerRef.current = null;
    };
  }, []);

  const refreshPlayerInfo = (player) => {
    try {
      const title = player.getVideoData?.()?.title;
      if (title) setCurrentTitle(title);

      const index = player.getPlaylistIndex?.();
      if (Number.isInteger(index) && index >= 0) setCurrentIndex(index);

      const list = player.getPlaylist?.();
      if (Array.isArray(list)) setPlaylistItems(list);
    } catch {
      // Player may still be loading.
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const player = playerRef.current;
      if (!player || !ytReady) return;

      try {
        setProgress(player.getCurrentTime?.() || 0);
        setDuration(player.getDuration?.() || 0);
        refreshPlayerInfo(player);
      } catch {
        // Ignore transient API errors during player initialization.
      }
    }, 500);

    return () => clearInterval(timer);
  }, [ytReady]);

  const timeLabel = useMemo(
    () => time.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    [time]
  );

  const togglePlay = () => {
    if (!playerRef.current || !ytReady) return;
    if (playing) playerRef.current.pauseVideo();
    else playerRef.current.playVideo();
  };

  const nextSong = () => {
    if (!playerRef.current || !ytReady) return;
    playerRef.current.nextVideo();
  };

  const previousSong = () => {
    if (!playerRef.current || !ytReady) return;
    playerRef.current.previousVideo();
  };

  const selectSong = (index) => {
    if (!playerRef.current || !ytReady) return;
    playerRef.current.playVideoAt(index);
    setPlaylistOpen(false);
  };

  const seek = (event) => {
    const value = Number(event.target.value);
    setProgress(value);
    playerRef.current?.seekTo?.(value, true);
  };

  const changeVolume = (event) => {
    const value = Number(event.target.value);
    setVolume(value);
    setMuted(value === 0);
    if (!playerRef.current || !ytReady) return;
    playerRef.current.unMute();
    playerRef.current.setVolume(value * 100);
  };

  const toggleMute = () => {
    if (!playerRef.current || !ytReady) return;
    if (muted) {
      playerRef.current.unMute();
      playerRef.current.setVolume(volume * 100);
      setMuted(false);
    } else {
      playerRef.current.mute();
      setMuted(true);
    }
  };

  const toggleShuffle = () => {
    const next = !shuffle;
    setShuffle(next);
    if (playerRef.current && ytReady) playerRef.current.setShuffle(next);
  };

  const toggleRepeat = () => {
    const next = !repeat;
    setRepeat(next);
    if (playerRef.current && ytReady) playerRef.current.setLoop(next);
  };

  const openYouTubePlaylist = () => {
    window.open(YOUTUBE_PLAYLIST_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="app">
      <div className="cinema-bg" />
      <div className="noise" />

      <div ref={playerHostRef} className="youtube-player-host" aria-hidden="true" />

      <header className="topbar">
        <div className="clock">{timeLabel}</div>

        <div className="highway-status" aria-live="polite">
          <span className="status-dot" />
          <strong>{activeUsers}</strong>
          <span>{activeUsers === 1 ? "person is on the haldi" : "people are on the haldi"}</span>
        </div>

        {/* <button
          className="top-play"
          aria-label="Open playlist"
          onClick={() => setPlaylistOpen(true)}
        >
          <ListMusic size={18} />
        </button> */}
      </header>

      <section className="hero">
        <div className="brand-wrap">
          <h1>हल्दी वाला</h1>
        </div>

        <div className="quote" key={quoteIndex}>
          <span>“</span>
          <p>
            {quotes[quoteIndex].line1}
            <br />
            {quotes[quoteIndex].line2}
          </p>
          <span>”</span>
        </div>

        <div className="player-shell">
          <div className="player-art">
            <Artwork index={currentIndex} large />
          </div>

          <div className="track-meta">
            <div className="track-title">{currentTitle}</div>
            <div className="track-artist">YouTube • Haldi Playlist</div>

            <div className="progress-row">
              <span>{formatTime(progress)}</span>
              <input
                className="range progress"
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(progress, duration || 0)}
                onChange={seek}
                disabled={!ytReady || !duration}
                aria-label="Song progress"
              />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="controls">
            <button
              className={`icon-btn ${shuffle ? "active" : ""}`}
              onClick={toggleShuffle}
              aria-label="Shuffle"
            >
              <Shuffle size={16} />
            </button>

            <button className="icon-btn" onClick={previousSong} aria-label="Previous">
              <SkipBack size={12} fill="currentColor" />
            </button>

            <button
              className="play-btn"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
              disabled={!ytReady}
            >
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>

            <button className="icon-btn" onClick={nextSong} aria-label="Next">
              <SkipForward size={12} fill="currentColor" />
            </button>

            {/* <button
              className={`icon-btn ${repeat ? "active" : ""}`}
              onClick={toggleRepeat}
              aria-label="Repeat"
            >
              <Repeat2 size={17} />
            </button> */}
          </div>

          {/* <div className="volume-control">
            <button
              className="icon-btn"
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
            </button>
            <input
              className="range volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={muted ? 0 : volume}
              onChange={changeVolume}
              aria-label="Volume"
            />
          </div> */}

          <button
            className="playlist-btn"
            onClick={() => setPlaylistOpen(true)}
            aria-label="Show playlist"
          >
            <ListMusic size={18} />
          </button>
        </div>

        {!ytReady && <p className="player-status">Loading Haldi playlist…</p>}
      </section>

      {playlistOpen && (
        <div className="overlay" onClick={() => setPlaylistOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <p className="eyebrow">HALDI WALA</p>
                <h2>Full Playlist</h2>
                <small>{playlistItems.length || "YouTube"} songs • played directly from YouTube</small>
              </div>
              <button className="close-btn" onClick={() => setPlaylistOpen(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="drawer-list">
              {Array.from({ length: Math.max(12, playlistItems.length || 0) }).map((_, index) => {
                const selected = index === currentIndex;
                return (
                  <button
                    key={`drawer-${index}`}
                    className={`drawer-song ${selected ? "selected" : ""}`}
                    onClick={() => selectSong(index)}
                    disabled={!ytReady}
                  >
                    <span className="drawer-index">{String(index + 1).padStart(2, "0")}</span>
                    <Artwork index={index} />
                    <span className="drawer-copy">
                      <strong>{selected ? currentTitle : `Haldi Song ${index + 1}`}</strong>
                      <small>YouTube playlist</small>
                    </span>
                    {selected && <span className="drawer-state">{playing ? "Playing" : "Selected"}</span>}
                  </button>
                );
              })}
            </div>

            <button className="youtube-link-btn drawer-youtube-btn" onClick={openYouTubePlaylist}>
              <ExternalLink size={16} />
              Open playlist on YouTube
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
