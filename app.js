/* =========================================================
   AUREXIS — Interactive Visual Mock Player, Lore Tabs,
   Lightbox Gallery, CRT Toggle & EPK Utilities
   ========================================================= */

/**
 * FORM DELIVERY CONFIG (Formspree or Web3Forms — works on GitHub Pages)
 * ----------------------------------------------------------------------
 * Option 1 (Formspree): Create a free form at https://formspree.io and paste
 *   your endpoint URL below (e.g. "https://formspree.io/f/abcd1234").
 * Option 2 (Web3Forms): Get a free access key at https://web3forms.com and
 *   paste it into `web3formsKey`.
 * Leave both empty to stay in local preview/mock mode.
 */
const FORM_CONFIG = {
  contactFormspreeUrl: "",
  dropAlertFormspreeUrl: "",
  web3formsKey: "b2041721-c593-4921-bcc0-6e87a7b3bc1a"
};

/**
 * TRACKLIST DATA — Official Aurexis Singles
 * Paste full lyrics inside each track's `lyrics` field anytime to show them in the player.
 */
const TRACKS = [
  {
    id: 1,
    number: "01",
    title: "MY ONLY PARTNER",
    release: "SINGLE // OUT NOW",
    badge: "SINGLE",
    durationSec: 248, // 04:08
    cover: "assets/cover-my-only-partner.jpg",
    tags: ["GLITCH TRAP", "808", "SINGLE"],
    audioUrl: "assets/audio/my-only-partner.m4a",
    lyrics: `[Intro]
3:14 AM.
Streetlight cutting through the blinds.

[Verse 1]
Shooting stars fall - only a shadow stands out in this mess,
Hard to miss, like a woman in a bright yellow dress
Standing dead center in a flower field -
No cover at all, just a target out in the clear.
I'm the monster welcoming the witching hour in,
While harborin' the sun's warmth right under my skin.
I devour every color of the rainbow -
Reds, yellows, mostly shades of blue,
Got no voice at all, still I hear every cue.

[Pre-Chorus]
Stars piled up at the base of my feet
Like a mountain of dust -
Then they blink out in a flash, gone into the rug.

[Chorus]
I cannot see them,
But I know they're there -
Answering louder than a whispered prayer.
They are the monster that stabs me in the back,
The only thing left keeping me intact,
Cheering me on when I can't get out of bed -
My shadow is the only partner living in my head.

[Verse 2]
Half-empty mug, clothes stacked in a heap,
Clock ticking slow while the whole street sleeps.
Screen light burning across my face,
Staring at the ceiling in this cramped-up space.
My shadow stretches tall across the bedroom wall -
Knows every skeleton hiding in the closet,
Every habit I bury when the lights go out.
You'd think it would leave once the screen goes dim -
Instead it just shifts.

[Chorus]
I cannot see them,
But I know they're there -
Answering louder than a whispered prayer.
They are the monster that stabs me in the back,
The only thing left keeping me intact,
Cheering me on when I can't get out of bed -
My shadow is the only partner living in my head.

[Bridge]
Yellow dress in the weeds.
Clothes piled heavy on the floor.
You trip me, you catch me -
Just keep the static in check.

[Final Chorus]
I cannot see them,
But I know they're there -
Answering louder than a whispered prayer.
They are the monster that stabs me in the back,
The only thing left keeping me intact,
Cheering me on when I can't get out of bed -
My shadow is the only partner living in my head.

[Outro]
Reds. Yellows. Especially shades of blue.
Screen goes black. Still stuck with you.`
  },
  {
    id: 2,
    number: "02",
    title: "WINTER STATIC",
    release: "SINGLE // OUT NOW",
    badge: "SINGLE",
    durationSec: 208, // 03:28
    cover: "assets/cover-winter-static.jpg",
    tags: ["CHIPTUNE TRAP", "STATIC", "8-BIT"],
    audioUrl: "assets/audio/winter-static.m4a",
    lyrics: `[Intro]
May 2019, the cat slowly rose from their sleep
Lying in bed, crying as the house didn't make a peep

[Verse 1]
From the island humid coast to the California coastal fog
Following the love of her life, she was so thankful to God
Never raised her voice, never asked for much
Quiet little woman with a steady touch
Garlic fried rice and a pot of warm lugaw
Pandesal cooling on the counter by the stove
Bingo ink daubers stacked beside her leather purse
Quarters in the tray, waiting on a lucky burst

[Pre-Chorus]
Before the days where you made the hospital your home
Before the quiet days where everything looked monochrome

[Chorus]
With the subtle static passing through a dim room
I remember drowning in my own gloom
You used to care for me when I was small
Now I'm still figuring out how to stand at all
Yeah, the mental image on our last real goodbye
Saying I love you before you returned to the skies

[Verse 2]
Cousins had degrees and a steady nine-to-five
I walked out of high school feeling small inside
Thought I was a failure, couldn't hold a job down
While everybody else seemed to stand on solid grounds
I was out here typing essays while you laid right beside me
Crying to my therapist on the phone, feeling so burnt out
Measuring your doses while I ran behind on mine
Even when the care team told the room to let me lead
No license in my pocket, still gave you what you need
Even at the end you had worried 'bout my name
Wondering if I'd ever find a lane I could claim

[Bridge]
December 26 frozen in the cold
Remembering the night when our last story was told
Elisa held my fingers, voice steady and near
Last time we spoke, last time we said I love you
I always thought you'd live forever
But here I am picking out your urn...

[Chorus]
With the static quiet passing through a dim room
I remember drowning in my own gloom
You used to care for me when I was small
Now I'm still figuring out how to stand at all
Yeah, the mental image on our last real goodbye
Saying I love you before you returned to the skies

[Outro]
This house no longer feels the same
Still trying to keep every promise that I made
Not a single day goes by where I don't miss you`
  }
];

/* ---------- Real HTML5 Audio & Web Audio FFT State ---------- */
const audioEl = new Audio();
audioEl.preload = "metadata";
audioEl.crossOrigin = "anonymous";
audioEl.volume = 0.85;

let audioCtx = null;
let analyser = null;
let freqData = null;

function initAudioAnalyser() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    audioCtx = new AudioContextClass();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;
    const source = audioCtx.createMediaElementSource(audioEl);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    freqData = new Uint8Array(analyser.frequencyBinCount);
  } catch {
    analyser = null;
  }
}

/* ---------- Player State ---------- */
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

/* ---------- DOM References ---------- */
const playerCoverBox = document.getElementById("playerCoverBox");
const playerCover = document.getElementById("playerCover");
const playerReleaseBadge = document.getElementById("playerReleaseBadge");
const playerStatus = document.getElementById("playerStatus");
const playerTitle = document.getElementById("playerTitle");
const playerAlbum = document.getElementById("playerAlbum");
const playerTags = document.getElementById("playerTags");
const currentTimeEl = document.getElementById("currentTime");
const totalTimeEl = document.getElementById("totalTime");
const progressBar = document.getElementById("progressBar");
const progressFill = document.getElementById("progressFill");
const progressKnob = document.getElementById("progressKnob");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");
const muteBtn = document.getElementById("muteBtn");
const volumeSlider = document.getElementById("volumeSlider");
const lyricsToggleBtn = document.getElementById("lyricsToggleBtn");
const lyricsDrawer = document.getElementById("lyricsDrawer");
const lyricsTrackTitle = document.getElementById("lyricsTrackTitle");
const lyricsContent = document.getElementById("lyricsContent");
const lyricsCloseBtn = document.getElementById("lyricsCloseBtn");
const trackListEl = document.getElementById("trackList");
const vizModeLabel = document.getElementById("vizModeLabel");
const heroPlayBtn = document.getElementById("heroPlayBtn");

/* ---------- Utilities ---------- */
function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

let toastTimeout = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

/* ---------- Render Playlist, Lyrics & Active Track ---------- */
function renderLyrics(track) {
  if (!lyricsTrackTitle || !lyricsContent) return;
  lyricsTrackTitle.textContent = `LYRICS // ${track.title}`;
  if (track.lyrics && track.lyrics.trim()) {
    lyricsContent.classList.remove("lyrics-empty");
    const escaped = track.lyrics
      .trim()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/^(\[[^\]]+\])$/gm, '<span class="lyrics-section-tag">$1</span>');
    lyricsContent.innerHTML = escaped;
  } else {
    lyricsContent.classList.add("lyrics-empty");
    lyricsContent.textContent = `Lyrics for "${track.title}" are coming soon.`;
  }
}

function renderPlaylist() {
  trackListEl.innerHTML = "";
  TRACKS.forEach((track, index) => {
    const li = document.createElement("li");
    li.className = `track-item${index === currentIndex ? " active" : ""}`;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", index === currentIndex ? "true" : "false");
    li.tabIndex = 0;

    li.innerHTML = `
      <span class="track-num">${index === currentIndex && isPlaying ? "▶" : track.number}</span>
      <div>
        <span class="track-row-title">${track.title}</span>
        <span class="track-row-meta">${track.release} &bull; ${track.tags[0]}</span>
      </div>
      <span class="track-dur">${formatTime(track.durationSec)}</span>
    `;

    li.addEventListener("click", () => {
      if (currentIndex === index && isPlaying) {
        pauseTrack();
      } else {
        loadTrack(index, true);
      }
    });

    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        loadTrack(index, true);
      }
    });

    trackListEl.appendChild(li);
  });
}

function getDuration() {
  return Number.isFinite(audioEl.duration) && audioEl.duration > 0
    ? audioEl.duration
    : TRACKS[currentIndex].durationSec;
}

function updateProgressUI() {
  const duration = getDuration();
  const current = audioEl.currentTime || 0;
  const pct = Math.min(100, (current / duration) * 100);
  progressFill.style.width = `${pct}%`;
  progressKnob.style.left = `${pct}%`;
  currentTimeEl.textContent = formatTime(current);
  totalTimeEl.textContent = formatTime(duration);
  progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
}

function loadTrack(index, autoPlay = false) {
  currentIndex = (index + TRACKS.length) % TRACKS.length;
  const track = TRACKS[currentIndex];

  if (audioEl.getAttribute("data-src") !== track.audioUrl) {
    audioEl.src = track.audioUrl;
    audioEl.setAttribute("data-src", track.audioUrl);
  }
  audioEl.currentTime = 0;

  playerCover.src = track.cover;
  playerCover.alt = `${track.title} cover art`;
  playerReleaseBadge.textContent = track.badge;
  playerTitle.textContent = track.title;
  playerAlbum.textContent = `${track.release} • ${formatTime(track.durationSec)}`;

  playerTags.innerHTML = track.tags
    .map((tag, idx) => {
      const cls = idx === 0 ? "chip-gold" : idx === 1 ? "chip-cyan" : "chip-violet";
      return `<span class="chip ${cls}">${tag}</span>`;
    })
    .join("");

  renderLyrics(track);
  updateProgressUI();

  if (autoPlay) {
    playTrack();
  } else {
    renderPlaylist();
  }
}

async function playTrack() {
  initAudioAnalyser();
  try {
    await audioEl.play();
    isPlaying = true;
    playPauseBtn.innerHTML = "&#10074;&#10074; PAUSE";
    playerStatus.textContent = "NOW PLAYING // LIVE AUDIO";
    vizModeLabel.textContent = "LIVE FFT";
    if (playerCoverBox) playerCoverBox.classList.add("is-playing");
    renderPlaylist();
  } catch {
    playerStatus.textContent = "CLICK PLAY TO START AUDIO";
  }
}

function pauseTrack() {
  audioEl.pause();
  isPlaying = false;
  playPauseBtn.innerHTML = "&#9654; PLAY";
  playerStatus.textContent = "PAUSED // STANDBY";
  vizModeLabel.textContent = "STANDBY";
  if (playerCoverBox) playerCoverBox.classList.remove("is-playing");
  renderPlaylist();
}

function nextTrack(autoPlay = isPlaying) {
  if (isShuffle && TRACKS.length > 1) {
    let nextIdx = currentIndex;
    while (nextIdx === currentIndex) {
      nextIdx = Math.floor(Math.random() * TRACKS.length);
    }
    loadTrack(nextIdx, autoPlay);
  } else {
    loadTrack(currentIndex + 1, autoPlay);
  }
}

function prevTrack() {
  if (audioEl.currentTime > 4) {
    audioEl.currentTime = 0;
    updateProgressUI();
  } else {
    loadTrack(currentIndex - 1, isPlaying);
  }
}

/* ---------- HTML5 Audio Events ---------- */
audioEl.addEventListener("timeupdate", updateProgressUI);
audioEl.addEventListener("loadedmetadata", updateProgressUI);
audioEl.addEventListener("ended", () => {
  if (isRepeat) {
    audioEl.currentTime = 0;
    playTrack();
  } else {
    nextTrack(true);
  }
});

/* ---------- Player Event Listeners ---------- */
playPauseBtn.addEventListener("click", () => {
  if (isPlaying) pauseTrack();
  else playTrack();
});

nextBtn.addEventListener("click", () => nextTrack(true));
prevBtn.addEventListener("click", prevTrack);

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
  shuffleBtn.setAttribute("aria-pressed", String(isShuffle));
});

repeatBtn.addEventListener("click", () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active", isRepeat);
  repeatBtn.setAttribute("aria-pressed", String(isRepeat));
});

if (volumeSlider) {
  volumeSlider.addEventListener("input", () => {
    audioEl.volume = parseFloat(volumeSlider.value);
    audioEl.muted = audioEl.volume === 0;
    if (muteBtn) {
      muteBtn.textContent = audioEl.muted ? "MUTE" : "VOL";
      muteBtn.classList.toggle("active", audioEl.muted);
    }
  });
}

if (muteBtn) {
  muteBtn.addEventListener("click", () => {
    audioEl.muted = !audioEl.muted;
    muteBtn.textContent = audioEl.muted ? "MUTE" : "VOL";
    muteBtn.classList.toggle("active", audioEl.muted);
    muteBtn.setAttribute("aria-pressed", String(audioEl.muted));
  });
}

if (lyricsToggleBtn && lyricsDrawer) {
  const toggleLyrics = (forceClose = false) => {
    const willOpen = forceClose ? false : lyricsDrawer.hidden;
    lyricsDrawer.hidden = !willOpen;
    lyricsToggleBtn.classList.toggle("active", willOpen);
    lyricsToggleBtn.setAttribute("aria-expanded", String(willOpen));
  };
  lyricsToggleBtn.addEventListener("click", () => toggleLyrics(false));
  if (lyricsCloseBtn) lyricsCloseBtn.addEventListener("click", () => toggleLyrics(true));
}

progressBar.addEventListener("click", (e) => {
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  audioEl.currentTime = ratio * getDuration();
  updateProgressUI();
});

progressBar.addEventListener("keydown", (e) => {
  const step = 10;
  if (e.key === "ArrowRight") {
    audioEl.currentTime = Math.min(getDuration(), audioEl.currentTime + step);
    updateProgressUI();
  } else if (e.key === "ArrowLeft") {
    audioEl.currentTime = Math.max(0, audioEl.currentTime - step);
    updateProgressUI();
  }
});

if (heroPlayBtn) {
  heroPlayBtn.addEventListener("click", () => {
    document.getElementById("music").scrollIntoView({ behavior: "smooth" });
    loadTrack(0, true);
  });
}

/* =========================================================
   8-Bit Live Audio-Reactive Pixel Spectrum Visualizer
   ========================================================= */
const canvas = document.getElementById("visualizerCanvas");
const ctx = canvas.getContext("2d");
const BAR_COUNT = 32;
const barHeights = new Array(BAR_COUNT).fill(6);
const peakCaps = new Array(BAR_COUNT).fill(8);
let vizTick = 0;

function drawVisualizer() {
  vizTick += 0.06;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle horizontal pixel grid
  ctx.fillStyle = "rgba(240, 194, 75, 0.06)";
  for (let y = 12; y < h; y += 14) {
    ctx.fillRect(0, y, w, 1);
  }

  if (isPlaying && analyser && freqData) {
    analyser.getByteFrequencyData(freqData);
  }

  const gap = 5;
  const barW = Math.floor((w - gap * (BAR_COUNT + 1)) / BAR_COUNT);

  for (let i = 0; i < BAR_COUNT; i++) {
    let target;
    if (isPlaying && analyser && freqData) {
      // Map 32 bars across the active lower-to-upper frequency bins
      const binIndex = Math.min(freqData.length - 1, Math.floor(i * 1.45));
      const energy = freqData[binIndex] / 255;
      target = Math.max(8, energy * (h - 10));
    } else if (isPlaying) {
      // Fallback smooth wave if Web Audio analyser is unavailable
      target = 18 + Math.abs(Math.sin(vizTick * 2.2 + i * 0.4)) * 55;
    } else {
      target = 7 + Math.sin(vizTick * 0.7 + i * 0.35) * 3.5;
    }

    barHeights[i] += (target - barHeights[i]) * (isPlaying ? 0.38 : 0.12);
    if (barHeights[i] > peakCaps[i]) {
      peakCaps[i] = barHeights[i];
    } else {
      peakCaps[i] = Math.max(barHeights[i], peakCaps[i] - 0.9);
    }

    const x = gap + i * (barW + gap);
    const blockH = 6;
    const blockGap = 2;
    const blocks = Math.max(1, Math.floor(barHeights[i] / (blockH + blockGap)));

    for (let b = 0; b < blocks; b++) {
      const y = h - (b + 1) * (blockH + blockGap);
      if (b >= blocks - 2 && blocks > 5) {
        ctx.fillStyle = "#fae08c";
      } else if (i % 5 === 0 || b > 5) {
        ctx.fillStyle = "#f0c24b";
      } else if (i % 2 === 0) {
        ctx.fillStyle = "#4de8dc";
      } else {
        ctx.fillStyle = "#a774ff";
      }
      ctx.fillRect(x, y, barW, blockH);
    }

    const capY = Math.max(2, h - peakCaps[i] - 4);
    ctx.fillStyle = "#fae08c";
    ctx.fillRect(x, capY, barW, 3);
  }

  requestAnimationFrame(drawVisualizer);
}

/* =========================================================
   Lore Archive Tabs
   ========================================================= */
const loreTabs = document.querySelectorAll(".lore-tab");
const lorePanels = document.querySelectorAll(".lore-panel");

loreTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = `tab-${tab.dataset.tab}`;
    loreTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    lorePanels.forEach((p) => {
      p.classList.remove("active");
      p.hidden = true;
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    const targetPanel = document.getElementById(targetId);
    if (targetPanel) {
      targetPanel.classList.add("active");
      targetPanel.hidden = false;
    }
  });
});

/* =========================================================
   Lightbox Gallery
   ========================================================= */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");

function openLightbox(src, title, caption) {
  lightboxImg.src = src;
  lightboxImg.alt = title;
  lightboxTitle.textContent = title;
  lightboxCaption.textContent = caption;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".gallery-card").forEach((card) => {
  card.addEventListener("click", () => {
    openLightbox(
      card.dataset.lightboxSrc,
      card.dataset.lightboxTitle,
      card.dataset.lightboxCaption
    );
  });
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.querySelector("[data-close-lightbox]").addEventListener("click", closeLightbox);

/* =========================================================
   One-Sheet EPK Modal Popup
   ========================================================= */
const openOneSheetBtn = document.getElementById("openOneSheetBtn");
const oneSheetModal = document.getElementById("oneSheetModal");
const oneSheetFrame = document.getElementById("oneSheetFrame");
const oneSheetCloseBtn = document.getElementById("oneSheetCloseBtn");
const oneSheetPrintBtn = document.getElementById("oneSheetPrintBtn");

function openOneSheet() {
  if (!oneSheetModal || !oneSheetFrame) return;
  if (!oneSheetFrame.getAttribute("src")) {
    oneSheetFrame.src = "press-kit/AUREXIS-ONE-SHEET.html?embed=1";
  }
  oneSheetModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeOneSheet() {
  if (!oneSheetModal) return;
  oneSheetModal.hidden = true;
  document.body.style.overflow = "";
}

if (openOneSheetBtn) openOneSheetBtn.addEventListener("click", openOneSheet);
if (oneSheetCloseBtn) oneSheetCloseBtn.addEventListener("click", closeOneSheet);
if (oneSheetModal) {
  const backdrop = oneSheetModal.querySelector("[data-close-onesheet]");
  if (backdrop) backdrop.addEventListener("click", closeOneSheet);
}
if (oneSheetPrintBtn && oneSheetFrame) {
  oneSheetPrintBtn.addEventListener("click", () => {
    try {
      oneSheetFrame.contentWindow.focus();
      oneSheetFrame.contentWindow.print();
    } catch {
      window.open("press-kit/AUREXIS-ONE-SHEET.html", "_blank", "noopener");
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!lightbox.hidden) closeLightbox();
    if (oneSheetModal && !oneSheetModal.hidden) closeOneSheet();
  }
});

/* =========================================================
   CRT Toggle, Mobile Menu, EPK Copy & Contact Form
   ========================================================= */
const crtToggle = document.getElementById("crtToggle");
crtToggle.addEventListener("click", () => {
  const enabled = document.body.classList.toggle("crt-enabled");
  crtToggle.textContent = enabled ? "CRT: ON" : "CRT: OFF";
  crtToggle.setAttribute("aria-pressed", String(enabled));
});

const menuToggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");
menuToggle.addEventListener("click", () => {
  const isHidden = mobileNav.hidden;
  mobileNav.hidden = !isHidden;
  menuToggle.setAttribute("aria-expanded", String(isHidden));
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileNav.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Copy Press Bio
const copyBioBtn = document.getElementById("copyBioBtn");
copyBioBtn.addEventListener("click", async () => {
  const text = document.getElementById("pressBioText").textContent.trim();
  try {
    await navigator.clipboard.writeText(text);
    showToast("PRESS BIO COPIED TO CLIPBOARD.");
  } catch {
    showToast("COPY READY — SELECT & COPY THE BIO TEXT.");
  }
});

// EPK Download Feedback
const downloadEpkBtn = document.getElementById("downloadEpkBtn");
if (downloadEpkBtn) {
  downloadEpkBtn.addEventListener("click", () => {
    showToast("DOWNLOADING AUREXIS-EPK.ZIP...");
  });
}

// Placeholder Streaming & Social Links Toast
document.querySelectorAll("[data-toast]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    showToast(el.dataset.toast);
  });
});

// Helper: submit form to Formspree or Web3Forms if configured
async function submitExternalForm(formspreeUrl, payload) {
  if (formspreeUrl) {
    const res = await fetch(formspreeUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Formspree error");
    return "live";
  }

  if (FORM_CONFIG.web3formsKey) {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: FORM_CONFIG.web3formsKey, ...payload })
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error("Web3Forms error");
    return "live";
  }

  return "mock";
}

// Drop Alerts Waitlist
const dropAlertForm = document.getElementById("dropAlertForm");
const dropAlertFeedback = document.getElementById("dropAlertFeedback");

if (dropAlertForm && dropAlertFeedback) {
  dropAlertForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("dropEmail");
    const email = emailInput.value.trim();

    if (!email || !email.includes("@")) {
      dropAlertFeedback.hidden = false;
      dropAlertFeedback.textContent = "ERROR // ENTER A VALID EMAIL TO LOCK IN DROP ALERTS.";
      dropAlertFeedback.style.color = "#f0c24b";
      return;
    }

    dropAlertFeedback.hidden = false;
    dropAlertFeedback.textContent = "LOCKING SIGNAL...";
    dropAlertFeedback.style.color = "#b0a9c4";

    try {
      const mode = await submitExternalForm(FORM_CONFIG.dropAlertFormspreeUrl, {
        subject: "Aurexis Drop Alerts Signup",
        email,
        source: "Aurexis Website — Drop Alerts"
      });
      dropAlertFeedback.textContent =
        mode === "live"
          ? `SIGNAL LOCKED // ${email.toUpperCase()} ADDED TO DROP ALERTS.`
          : `SIGNAL LOCKED // ${email.toUpperCase()} ADDED TO DROP ALERTS (PREVIEW MODE).`;
      dropAlertFeedback.style.color = "#4de8dc";
      showToast("YOU'RE ON THE KINTSUGI 808 DROP LIST!");
      dropAlertForm.reset();
    } catch {
      dropAlertFeedback.textContent = "TRANSMISSION FAILED // PLEASE TRY AGAIN.";
      dropAlertFeedback.style.color = "#f0c24b";
    }
  });
}

// Contact Form Submission
const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const inquiryType = document.getElementById("inquiryType").value;
  const name = document.getElementById("senderName").value.trim();
  const email = document.getElementById("senderEmail").value.trim();
  const message = document.getElementById("senderMessage").value.trim();

  if (!name || !email || !message) {
    formFeedback.textContent = "ERROR // PLEASE COMPLETE ALL FIELDS.";
    formFeedback.style.color = "#f0c24b";
    return;
  }

  formFeedback.textContent = "TRANSMITTING SIGNAL...";
  formFeedback.style.color = "#b0a9c4";

  try {
    const mode = await submitExternalForm(FORM_CONFIG.contactFormspreeUrl, {
      subject: `Aurexis Inquiry [${inquiryType.toUpperCase()}] from ${name}`,
      inquiryType,
      name,
      email,
      message
    });
    formFeedback.textContent =
      mode === "live"
        ? `TRANSMISSION SENT // THANKS ${name.toUpperCase()} — WE'LL REPLY SOON.`
        : `TRANSMISSION LOGGED // THANKS ${name.toUpperCase()} (PREVIEW MODE).`;
    formFeedback.style.color = "#4de8dc";
    showToast(mode === "live" ? "SIGNAL TRANSMITTED!" : "TRANSMISSION SENT (PREVIEW MODE).");
    contactForm.reset();
  } catch {
    formFeedback.textContent = "TRANSMISSION FAILED // CHECK YOUR CONNECTION & RETRY.";
    formFeedback.style.color = "#f0c24b";
  }
});

/* =========================================================
   Dynamic Scrolling: Progress Bar, Scrollspy, Reveals & Parallax
   ========================================================= */
const scrollProgressEl = document.getElementById("scrollProgress");
const bgGridEl = document.querySelector(".bg-grid");
const heroFrameEl = document.querySelector(".hero-visual .kintsugi-frame");
const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
const trackedSections = ["music", "lore", "visuals", "creator", "press"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Section & card scroll reveal via IntersectionObserver
const revealSections = document.querySelectorAll(".reveal-section");
if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  revealSections.forEach((sec) => revealObserver.observe(sec));
} else {
  revealSections.forEach((sec) => sec.classList.add("is-visible"));
}

// 2. Scroll progress bar, active nav highlight & subtle parallax
let scrollTicking = false;
function updateScrollEffects() {
  const scrollY = window.scrollY || window.pageYOffset;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progressPct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

  if (scrollProgressEl) {
    scrollProgressEl.style.width = `${progressPct}%`;
  }

  // Subtle parallax on background grid & hero card (desktop + motion enabled)
  if (!prefersReducedMotion) {
    if (bgGridEl) {
      bgGridEl.style.transform = `translate3d(0, ${-(scrollY * 0.08)}px, 0)`;
    }
    if (heroFrameEl && window.innerWidth > 980) {
      const heroShift = Math.min(36, scrollY * 0.06);
      heroFrameEl.style.transform = `translate3d(0, ${heroShift}px, 0)`;
    } else if (heroFrameEl) {
      heroFrameEl.style.transform = "";
    }
  }

  // Active nav scrollspy
  let activeId = "";
  const triggerLine = scrollY + window.innerHeight * 0.35;
  for (const sec of trackedSections) {
    if (sec.offsetTop <= triggerLine) {
      activeId = sec.id;
    }
  }
  navLinks.forEach((link) => {
    const matches = link.getAttribute("href") === `#${activeId}`;
    link.classList.toggle("is-active", matches);
  });

  scrollTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      requestAnimationFrame(updateScrollEffects);
      scrollTicking = true;
    }
  },
  { passive: true }
);

/* ---------- Initialize ---------- */
loadTrack(0, false);
requestAnimationFrame(drawVisualizer);
updateScrollEffects();
