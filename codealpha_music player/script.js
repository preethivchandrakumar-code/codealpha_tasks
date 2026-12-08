const TRACKS = [
  {
    id: "midnight-echoes",
    title: "Midnight Echoes",
    artist: "Kaelen Vance",
    tag: "Ambient Synth",
    durationLabel: "0:16",
    accent: "#38bdf8",
    cover: "assets/covers/midnight-echoes.svg",
    src: "assets/audio/midnight-echoes.wav"
  },
  {
    id: "solar-drift",
    title: "Solar Drift",
    artist: "Mira Solis",
    tag: "Warm Arpeggio",
    durationLabel: "0:14",
    accent: "#fb923c",
    cover: "assets/covers/solar-drift.svg",
    src: "assets/audio/solar-drift.wav"
  },
  {
    id: "velvet-rain",
    title: "Velvet Rain",
    artist: "Soren & June",
    tag: "Nocturnal Pad",
    durationLabel: "0:15",
    accent: "#f472b6",
    cover: "assets/covers/velvet-rain.svg",
    src: "assets/audio/velvet-rain.wav"
  },
  {
    id: "nordic-pulse",
    title: "Nordic Pulse",
    artist: "Elias Lindqvist",
    tag: "Minimal Electronic",
    durationLabel: "0:12",
    accent: "#34d399",
    cover: "assets/covers/nordic-pulse.svg",
    src: "assets/audio/nordic-pulse.wav"
  }
];

const state = {
  tracks: [...TRACKS],
  currentIndex: 0,
  isPlaying: false,
  isScrubbing: false,
  autoplay: true,
  shuffle: false,
  repeat: false,
  lastVolume: 0.8
};

const els = {
  audio: document.getElementById("audioElement"),
  playerStage: document.querySelector(".player-stage"),
  coverImg: document.getElementById("coverImg"),
  trackTag: document.getElementById("trackTag"),
  trackTitle: document.getElementById("trackTitle"),
  trackArtist: document.getElementById("trackArtist"),
  progressRange: document.getElementById("progressRange"),
  currentTime: document.getElementById("currentTime"),
  durationTime: document.getElementById("durationTime"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  playIcon: document.getElementById("playIcon"),
  pauseIcon: document.getElementById("pauseIcon"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  repeatBtn: document.getElementById("repeatBtn"),
  autoplayToggle: document.getElementById("autoplayToggle"),
  muteBtn: document.getElementById("muteBtn"),
  volumeIconHigh: document.getElementById("volumeIconHigh"),
  volumeIconMuted: document.getElementById("volumeIconMuted"),
  volumeRange: document.getElementById("volumeRange"),
  volumeValue: document.getElementById("volumeValue"),
  playlistList: document.getElementById("playlistList"),
  playlistCount: document.getElementById("playlistCount"),
  fileInput: document.getElementById("fileInput")
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function setProgressVisual(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  document.documentElement.style.setProperty("--progress", `${clamped}%`);
}

function setVolumeVisual(volume01) {
  const pct = Math.round(Math.max(0, Math.min(1, volume01)) * 100);
  document.documentElement.style.setProperty("--volume", `${pct}%`);
  els.volumeRange.value = String(pct);
  els.volumeValue.textContent = `${pct}%`;

  const isMuted = els.audio.muted || pct === 0;
  els.volumeIconHigh.hidden = isMuted;
  els.volumeIconMuted.hidden = !isMuted;
  els.muteBtn.setAttribute("aria-label", isMuted ? "Unmute audio" : "Mute audio");
}

function syncPlayStateUI() {
  els.playerStage.classList.toggle("is-playing", state.isPlaying);
  els.playIcon.hidden = state.isPlaying;
  els.pauseIcon.hidden = !state.isPlaying;
  els.playPauseBtn.setAttribute("aria-label", state.isPlaying ? "Pause" : "Play");

  const items = els.playlistList.querySelectorAll(".playlist-item-btn");
  items.forEach((btn, idx) => {
    const isActive = idx === state.currentIndex;
    btn.classList.toggle("active", isActive);
    btn.classList.toggle("is-playing", isActive && state.isPlaying);
  });
}

function loadTrack(index, shouldPlay = false) {
  const safeIndex = ((index % state.tracks.length) + state.tracks.length) % state.tracks.length;
  state.currentIndex = safeIndex;
  const track = state.tracks[safeIndex];

  document.documentElement.style.setProperty("--accent", track.accent);
  els.coverImg.src = track.cover;
  els.coverImg.alt = `${track.title} by ${track.artist} cover artwork`;
  els.trackTag.textContent = track.tag;
  els.trackTitle.textContent = track.title;
  els.trackArtist.textContent = track.artist;

  els.currentTime.textContent = "0:00";
  els.durationTime.textContent = track.durationLabel || "0:00";
  els.progressRange.value = "0";
  setProgressVisual(0);

  els.audio.src = track.src;
  els.audio.load();

  syncPlayStateUI();

  if (shouldPlay) {
    playTrack();
  }
}

async function playTrack() {
  try {
    await els.audio.play();
    state.isPlaying = true;
    syncPlayStateUI();
  } catch (err) {
    state.isPlaying = false;
    syncPlayStateUI();
  }
}

function pauseTrack() {
  els.audio.pause();
  state.isPlaying = false;
  syncPlayStateUI();
}

function togglePlay() {
  if (state.isPlaying) {
    pauseTrack();
  } else {
    playTrack();
  }
}

function getNextIndex() {
  if (!state.shuffle || state.tracks.length <= 1) {
    return (state.currentIndex + 1) % state.tracks.length;
  }

  let candidate = state.currentIndex;
  while (candidate === state.currentIndex) {
    candidate = Math.floor(Math.random() * state.tracks.length);
  }
  return candidate;
}

function nextTrack(autoStart = state.isPlaying) {
  loadTrack(getNextIndex(), autoStart);
}

function prevTrack() {
  if (els.audio.currentTime > 3) {
    els.audio.currentTime = 0;
    setProgressVisual(0);
    els.progressRange.value = "0";
    els.currentTime.textContent = "0:00";
    return;
  }
  loadTrack(state.currentIndex - 1, state.isPlaying);
}

function renderPlaylist() {
  els.playlistList.innerHTML = "";
  els.playlistCount.textContent = `${state.tracks.length} ${
    state.tracks.length === 1 ? "track" : "tracks"
  }`;

  state.tracks.forEach((track, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `playlist-item-btn${idx === state.currentIndex ? " active" : ""}${
      idx === state.currentIndex && state.isPlaying ? " is-playing" : ""
    }`;

    btn.innerHTML = `
      <span class="item-thumb-wrap">
        <img class="item-thumb" src="${track.cover}" alt="" />
        <span class="eq-bars" aria-hidden="true">
          <span></span><span></span><span></span>
        </span>
      </span>
      <span class="item-info">
        <span class="item-title">${track.title}</span>
        <span class="item-artist">${track.artist}</span>
      </span>
      <span class="item-duration">${track.durationLabel}</span>
    `;

    btn.addEventListener("click", () => {
      if (idx === state.currentIndex) {
        togglePlay();
      } else {
        loadTrack(idx, true);
      }
    });

    li.appendChild(btn);
    els.playlistList.appendChild(li);
  });
}

function handleLocalFiles(files) {
  const audioFiles = Array.from(files).filter((file) => file.type.startsWith("audio/"));
  if (!audioFiles.length) return;

  const palette = ["#38bdf8", "#fb923c", "#f472b6", "#34d399", "#a78bfa"];
  const startLen = state.tracks.length;

  audioFiles.forEach((file, offset) => {
    const objectUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, "");
    const coverIndex = (startLen + offset) % TRACKS.length;

    const newTrack = {
      id: `local-${Date.now()}-${offset}`,
      title: cleanName,
      artist: "Local Audio",
      tag: "Imported Track",
      durationLabel: "--:--",
      accent: palette[(startLen + offset) % palette.length],
      cover: TRACKS[coverIndex].cover,
      src: objectUrl
    };

    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = objectUrl;
    probe.addEventListener("loadedmetadata", () => {
      newTrack.durationLabel = formatTime(probe.duration);
      renderPlaylist();
    });

    state.tracks.push(newTrack);
  });

  renderPlaylist();
  loadTrack(startLen, true);
}

function bindEvents() {
  els.playPauseBtn.addEventListener("click", togglePlay);
  els.prevBtn.addEventListener("click", prevTrack);
  els.nextBtn.addEventListener("click", () => nextTrack(state.isPlaying));

  els.shuffleBtn.addEventListener("click", () => {
    state.shuffle = !state.shuffle;
    els.shuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
  });

  els.repeatBtn.addEventListener("click", () => {
    state.repeat = !state.repeat;
    els.repeatBtn.setAttribute("aria-pressed", String(state.repeat));
  });

  els.autoplayToggle.addEventListener("click", () => {
    state.autoplay = !state.autoplay;
    els.autoplayToggle.classList.toggle("is-active", state.autoplay);
    els.autoplayToggle.setAttribute("aria-checked", String(state.autoplay));
  });

  // Progress bar scrubbing
  els.progressRange.addEventListener("input", () => {
    state.isScrubbing = true;
    const ratio = Number(els.progressRange.value) / 1000;
    setProgressVisual(ratio * 100);
    if (Number.isFinite(els.audio.duration)) {
      els.currentTime.textContent = formatTime(ratio * els.audio.duration);
    }
  });

  els.progressRange.addEventListener("change", () => {
    const ratio = Number(els.progressRange.value) / 1000;
    if (Number.isFinite(els.audio.duration)) {
      els.audio.currentTime = ratio * els.audio.duration;
    }
    state.isScrubbing = false;
  });

  // Volume & Mute
  els.volumeRange.addEventListener("input", () => {
    const vol = Number(els.volumeRange.value) / 100;
    els.audio.muted = vol === 0;
    els.audio.volume = vol;
    if (vol > 0) state.lastVolume = vol;
    setVolumeVisual(vol);
  });

  els.muteBtn.addEventListener("click", () => {
    if (els.audio.muted || els.audio.volume === 0) {
      els.audio.muted = false;
      const restored = state.lastVolume > 0 ? state.lastVolume : 0.8;
      els.audio.volume = restored;
      setVolumeVisual(restored);
    } else {
      state.lastVolume = els.audio.volume;
      els.audio.muted = true;
      setVolumeVisual(0);
    }
  });

  // Audio Element Events
  els.audio.addEventListener("loadedmetadata", () => {
    const formatted = formatTime(els.audio.duration);
    els.durationTime.textContent = formatted;
    state.tracks[state.currentIndex].durationLabel = formatted;
    const activeDurEl = els.playlistList.querySelectorAll(".item-duration")[state.currentIndex];
    if (activeDurEl) activeDurEl.textContent = formatted;
  });

  els.audio.addEventListener("timeupdate", () => {
    if (state.isScrubbing || !Number.isFinite(els.audio.duration) || els.audio.duration <= 0) {
      return;
    }
    const ratio = els.audio.currentTime / els.audio.duration;
    els.progressRange.value = String(Math.round(ratio * 1000));
    setProgressVisual(ratio * 100);
    els.currentTime.textContent = formatTime(els.audio.currentTime);
  });

  els.audio.addEventListener("ended", () => {
    if (state.repeat) {
      els.audio.currentTime = 0;
      playTrack();
      return;
    }

    if (state.autoplay) {
      nextTrack(true);
      return;
    }

    state.isPlaying = false;
    els.audio.currentTime = 0;
    els.progressRange.value = "0";
    setProgressVisual(0);
    els.currentTime.textContent = "0:00";
    syncPlayStateUI();
  });

  els.audio.addEventListener("play", () => {
    state.isPlaying = true;
    syncPlayStateUI();
  });

  els.audio.addEventListener("pause", () => {
    state.isPlaying = false;
    syncPlayStateUI();
  });

  els.fileInput.addEventListener("change", (event) => {
    handleLocalFiles(event.target.files);
    els.fileInput.value = "";
  });

  document.addEventListener("keydown", (event) => {
    const tag = event.target.tagName;
    if (tag === "INPUT" && event.target.type !== "range") return;

    if (event.code === "Space" && tag !== "BUTTON") {
      event.preventDefault();
      togglePlay();
    } else if (event.key === "ArrowRight" && tag !== "INPUT") {
      if (Number.isFinite(els.audio.duration)) {
        els.audio.currentTime = Math.min(els.audio.duration, els.audio.currentTime + 5);
      }
    } else if (event.key === "ArrowLeft" && tag !== "INPUT") {
      els.audio.currentTime = Math.max(0, els.audio.currentTime - 5);
    } else if (event.key.toLowerCase() === "m") {
      els.muteBtn.click();
    } else if (event.key.toLowerCase() === "n") {
      nextTrack(state.isPlaying);
    } else if (event.key.toLowerCase() === "p") {
      prevTrack();
    }
  });
}

function init() {
  els.audio.volume = state.lastVolume;
  setVolumeVisual(state.lastVolume);
  renderPlaylist();
  loadTrack(0, false);
  bindEvents();
}

init();
