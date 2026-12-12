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
  contactFormspreeUrl: "", // e.g. "https://formspree.io/f/your_id"
  dropAlertFormspreeUrl: "", // e.g. "https://formspree.io/f/your_id" (can reuse the same one)
  web3formsKey: "" // e.g. "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
};

/**
 * TRACKLIST DATA
 * Visual-only mock player by default.
 * To hook up real audio later, add a file path to `audioUrl`
 * (e.g. "assets/audio/golden-fracture.mp3") and wire an HTML5 <audio> element.
 */
const TRACKS = [
  {
    id: 1,
    number: "01",
    title: "GOLDEN FRACTURE (INTRO)",
    release: "KINTSUGI 808 EP",
    badge: "EP",
    bpm: 142,
    key: "F# MINOR",
    durationSec: 164, // 02:44
    cover: "assets/cover-kintsugi-808.jpg",
    tags: ["8-BIT TRAP", "GLITCH", "KINTSUGI"],
    audioUrl: null
  },
  {
    id: 2,
    number: "02",
    title: "BITCRUSHED HEIRLOOM",
    release: "SINGLE // 2026",
    badge: "SINGLE",
    bpm: 148,
    key: "D MINOR",
    durationSec: 192, // 03:12
    cover: "assets/cover-bitcrushed-gold.jpg",
    tags: ["CHIPTUNE 808", "HARD TRAP"],
    audioUrl: null
  },
  {
    id: 3,
    number: "03",
    title: "MINT CARTRIDGE TEARS",
    release: "KINTSUGI 808 EP",
    badge: "EP",
    bpm: 136,
    key: "A MINOR",
    durationSec: 178, // 02:58
    cover: "assets/cover-bitcrushed-gold.jpg",
    tags: ["MELODIC GLITCH", "LO-FI 8-BIT"],
    audioUrl: null
  },
  {
    id: 4,
    number: "04",
    title: "404 PORCELAIN",
    release: "KINTSUGI 808 EP",
    badge: "SINGLE",
    bpm: 150,
    key: "C# MINOR",
    durationSec: 201, // 03:21
    cover: "assets/cover-golden-fracture.jpg",
    tags: ["DARK TRAP", "CRT GLITCH"],
    audioUrl: null
  },
  {
    id: 5,
    number: "05",
    title: "SEAM OF LIGHT (OUTRO)",
    release: "KINTSUGI 808 EP",
    badge: "EP",
    bpm: 128,
    key: "G MINOR",
    durationSec: 155, // 02:35
    cover: "assets/cover-kintsugi-808.jpg",
    tags: ["AMBIENT 8-BIT", "GOLD SEAM"],
    audioUrl: null
  }
];

/* ---------- Player State ---------- */
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let elapsedSec = 0;
let timerInterval = null;

/* ---------- DOM References ---------- */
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

/* ---------- Render Playlist & Active Track ---------- */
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
        <span class="track-row-meta">${track.release} &bull; ${track.bpm} BPM</span>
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

function updateProgressUI() {
  const track = TRACKS[currentIndex];
  const pct = Math.min(100, (elapsedSec / track.durationSec) * 100);
  progressFill.style.width = `${pct}%`;
  progressKnob.style.left = `${pct}%`;
  currentTimeEl.textContent = formatTime(elapsedSec);
  totalTimeEl.textContent = formatTime(track.durationSec);
  progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
}

function loadTrack(index, autoPlay = false) {
  currentIndex = (index + TRACKS.length) % TRACKS.length;
  elapsedSec = 0;
  const track = TRACKS[currentIndex];

  playerCover.src = track.cover;
  playerCover.alt = `${track.title} cover art`;
  playerReleaseBadge.textContent = track.badge;
  playerTitle.textContent = track.title;
  playerAlbum.textContent = `${track.release} • ${track.bpm} BPM • ${track.key}`;

  playerTags.innerHTML = track.tags
    .map((tag, idx) => {
      const cls = idx === 0 ? "chip-gold" : idx === 1 ? "chip-cyan" : "chip-violet";
      return `<span class="chip ${cls}">${tag}</span>`;
    })
    .join("");

  updateProgressUI();

  if (autoPlay) {
    playTrack();
  } else {
    renderPlaylist();
  }
}

function playTrack() {
  isPlaying = true;
  playPauseBtn.innerHTML = "&#10074;&#10074; PAUSE";
  playerStatus.textContent = "NOW PLAYING // VISUAL MOCK";
  vizModeLabel.textContent = `ACTIVE (${TRACKS[currentIndex].bpm} BPM)`;

  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    elapsedSec += 0.25;
    if (elapsedSec >= TRACKS[currentIndex].durationSec) {
      if (isRepeat) {
        elapsedSec = 0;
      } else {
        nextTrack(true);
        return;
      }
    }
    updateProgressUI();
  }, 250);

  renderPlaylist();
}

function pauseTrack() {
  isPlaying = false;
  clearInterval(timerInterval);
  playPauseBtn.innerHTML = "&#9654; PLAY";
  playerStatus.textContent = "PAUSED // STANDBY";
  vizModeLabel.textContent = "IDLE";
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
  if (elapsedSec > 4) {
    elapsedSec = 0;
    updateProgressUI();
  } else {
    loadTrack(currentIndex - 1, isPlaying);
  }
}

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

progressBar.addEventListener("click", (e) => {
  const rect = progressBar.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  elapsedSec = ratio * TRACKS[currentIndex].durationSec;
  updateProgressUI();
});

progressBar.addEventListener("keydown", (e) => {
  const step = 10;
  if (e.key === "ArrowRight") {
    elapsedSec = Math.min(TRACKS[currentIndex].durationSec, elapsedSec + step);
    updateProgressUI();
  } else if (e.key === "ArrowLeft") {
    elapsedSec = Math.max(0, elapsedSec - step);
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
   8-Bit Pixel Spectrum Visualizer (Canvas)
   ========================================================= */
const canvas = document.getElementById("visualizerCanvas");
const ctx = canvas.getContext("2d");
const BAR_COUNT = 32;
const barHeights = new Array(BAR_COUNT).fill(6);
const peakCaps = new Array(BAR_COUNT).fill(8);
let vizTick = 0;

function drawVisualizer() {
  vizTick += 0.08;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Subtle horizontal pixel grid
  ctx.fillStyle = "rgba(245, 197, 66, 0.06)";
  for (let y = 12; y < h; y += 14) {
    ctx.fillRect(0, y, w, 1);
  }

  const gap = 5;
  const barW = Math.floor((w - gap * (BAR_COUNT + 1)) / BAR_COUNT);
  const bpmFactor = (TRACKS[currentIndex].bpm || 140) / 140;

  for (let i = 0; i < BAR_COUNT; i++) {
    let target;
    if (isPlaying) {
      // Simulate punchy 808 sub on low bars + chiptune melody mid/highs
      const beatPulse = Math.pow(Math.abs(Math.sin(vizTick * bpmFactor * 1.45)), 3);
      const lowBoost = i < 6 ? beatPulse * 68 : 0;
      const midWave = Math.sin(vizTick * 2.1 + i * 0.45) * 28 + 34;
      const glitchSpike = Math.random() > 0.96 ? 26 : 0;
      target = Math.min(h - 10, Math.max(10, lowBoost + midWave * (i < 6 ? 0.45 : 0.95) + glitchSpike));
    } else {
      target = 8 + Math.sin(vizTick * 0.6 + i * 0.35) * 4;
    }

    // Smooth decay
    barHeights[i] += (target - barHeights[i]) * (isPlaying ? 0.32 : 0.12);
    if (barHeights[i] > peakCaps[i]) {
      peakCaps[i] = barHeights[i];
    } else {
      peakCaps[i] = Math.max(barHeights[i], peakCaps[i] - 0.85);
    }

    const x = gap + i * (barW + gap);
    const blockH = 6;
    const blockGap = 2;
    const blocks = Math.max(1, Math.floor(barHeights[i] / (blockH + blockGap)));

    for (let b = 0; b < blocks; b++) {
      const y = h - (b + 1) * (blockH + blockGap);
      // Color palette: violet base -> cyan mid -> molten gold kintsugi peak
      if (b >= blocks - 2 && blocks > 5) {
        ctx.fillStyle = "#ffe588";
      } else if (i % 5 === 0 || b > 5) {
        ctx.fillStyle = "#f5c542";
      } else if (i % 2 === 0) {
        ctx.fillStyle = "#38f6e8";
      } else {
        ctx.fillStyle = "#9d5cff";
      }
      ctx.fillRect(x, y, barW, blockH);
    }

    // Gold peak cap
    const capY = Math.max(2, h - peakCaps[i] - 4);
    ctx.fillStyle = "#ffe588";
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
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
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
