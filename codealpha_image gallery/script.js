/**
 * Curated photography dataset and interactive gallery state.
 */
const PHOTOS = [
  {
    id: "nature-fjord",
    src: "assets/nature-fjord.jpg",
    title: "Nordic Dawn Reflection",
    category: "Nature",
    location: "Aurlandsfjord, Norway",
    camera: "50mm · f/8 · 1/125s",
    description: "Still morning water mirroring sheer granite cliffs beneath rising golden mist.",
    alt: "Misty Nordic fjord at sunrise with calm mirror-like water reflecting dark cliffs"
  },
  {
    id: "arch-atrium",
    src: "assets/arch-atrium.jpg",
    title: "Brutalist Light Grid",
    category: "Architecture",
    location: "Basel, Switzerland",
    camera: "24mm · f/11 · 1/250s",
    description: "Geometric skylight trusses casting sharp afternoon rhythms across raw concrete and travertine.",
    alt: "Modern concrete museum atrium illuminated by diagonal skylight sunbeams"
  },
  {
    id: "urban-tokyo",
    src: "assets/urban-tokyo.jpg",
    title: "Rain-Slick Lantern Alley",
    category: "Urban",
    location: "Shinjuku, Tokyo",
    camera: "35mm · f/1.8 · 1/80s",
    description: "Amber izakaya lanterns and cool neon reflections shimmering across midnight cobblestones.",
    alt: "Narrow Tokyo alley at night after rain with glowing warm lanterns and cyan reflections"
  },
  {
    id: "nature-desert",
    src: "assets/nature-desert.jpg",
    title: "Sahara Horizon Ridge",
    category: "Nature",
    location: "Erg Chebbi, Morocco",
    camera: "70mm · f/9 · 1/320s",
    description: "A sweeping wind-sculpted crest dividing sunlit ochre sand from twilight violet shadow.",
    alt: "Sweeping desert sand dunes at sunset with dramatic contrast between light and shadow"
  },
  {
    id: "arch-pavilion",
    src: "assets/arch-pavilion.jpg",
    title: "Floating Cedar Pavilion",
    category: "Architecture",
    location: "Kyoto, Japan",
    camera: "28mm · f/5.6 · 1/160s",
    description: "Timber and glass geometry suspended above a mossy mirror pond in soft overcast light.",
    alt: "Japanese-inspired timber and glass pavilion floating over a still pond surrounded by moss"
  },
  {
    id: "urban-bridge",
    src: "assets/urban-bridge.jpg",
    title: "Blue Hour Crossing",
    category: "Urban",
    location: "North Sea Coast",
    camera: "35mm · f/8 · 1/30s",
    description: "Symmetrical suspension cables rising toward an unseen horizon inside coastal fog.",
    alt: "Cable-stayed suspension bridge disappearing into misty blue hour coastal fog"
  }
];

const CATEGORIES = ["All", "Nature", "Architecture", "Urban"];

const TONE_FILTERS = [
  { id: "original", label: "Original", className: "tone-original" },
  { id: "noir", label: "Noir", className: "tone-noir" },
  { id: "warm", label: "Warm Film", className: "tone-warm" },
  { id: "vivid", label: "Vivid", className: "tone-vivid" },
  { id: "cool", label: "Cool Mist", className: "tone-cool" }
];

const state = {
  activeCategory: "All",
  activeTone: "original",
  activeIndex: 0,
  isLightboxOpen: false,
  lastFocusedElement: null,
  touchStartX: null
};

const els = {
  categoryFilters: document.getElementById("categoryFilters"),
  toneFilters: document.getElementById("toneFilters"),
  galleryGrid: document.getElementById("galleryGrid"),
  galleryCount: document.getElementById("galleryCount"),
  openFirstBtn: document.getElementById("openFirstBtn"),
  lightbox: document.getElementById("lightbox"),
  lightboxBackdrop: document.getElementById("lightboxBackdrop"),
  lightboxClose: document.getElementById("lightboxClose"),
  lightboxPrev: document.getElementById("lightboxPrev"),
  lightboxNext: document.getElementById("lightboxNext"),
  lightboxCounter: document.getElementById("lightboxCounter"),
  lightboxToneBadge: document.getElementById("lightboxToneBadge"),
  lightboxFigure: document.getElementById("lightboxFigure"),
  lightboxImg: document.getElementById("lightboxImg"),
  lightboxCategory: document.getElementById("lightboxCategory"),
  lightboxTitle: document.getElementById("lightboxTitle"),
  lightboxDesc: document.getElementById("lightboxDesc"),
  lightboxMeta: document.getElementById("lightboxMeta"),
  lightboxThumbs: document.getElementById("lightboxThumbs")
};

function getFilteredPhotos() {
  if (state.activeCategory === "All") {
    return PHOTOS;
  }
  return PHOTOS.filter((photo) => photo.category === state.activeCategory);
}

function getToneConfig(toneId = state.activeTone) {
  return TONE_FILTERS.find((tone) => tone.id === toneId) || TONE_FILTERS[0];
}

function formatCounter(index, total) {
  const current = String(index + 1).padStart(2, "0");
  const max = String(total).padStart(2, "0");
  return `${current} / ${max}`;
}

function renderCategoryPills() {
  els.categoryFilters.innerHTML = "";

  CATEGORIES.forEach((category) => {
    const count =
      category === "All"
        ? PHOTOS.length
        : PHOTOS.filter((item) => item.category === category).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${state.activeCategory === category ? " active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(state.activeCategory === category));
    btn.innerHTML = `<span>${category}</span><span class="pill-count">${count}</span>`;

    btn.addEventListener("click", () => {
      if (state.activeCategory === category) return;
      state.activeCategory = category;
      state.activeIndex = 0;
      renderCategoryPills();
      renderGallery();
      if (state.isLightboxOpen) {
        renderLightboxThumbs();
        updateLightboxContent(false);
      }
    });

    els.categoryFilters.appendChild(btn);
  });
}

function renderTonePills() {
  els.toneFilters.innerHTML = "";

  TONE_FILTERS.forEach((tone) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${state.activeTone === tone.id ? " active" : ""}`;
    btn.setAttribute("aria-pressed", String(state.activeTone === tone.id));
    btn.textContent = tone.label;

    btn.addEventListener("click", () => {
      if (state.activeTone === tone.id) return;
      state.activeTone = tone.id;
      renderTonePills();
      applyToneToImages();
    });

    els.toneFilters.appendChild(btn);
  });
}

function applyToneToImages() {
  const tone = getToneConfig();
  const toneClassNames = TONE_FILTERS.map((item) => item.className);
  const targets = [
    ...els.galleryGrid.querySelectorAll(".card-image"),
    ...els.lightboxThumbs.querySelectorAll("img"),
    els.lightboxImg
  ];

  targets.forEach((img) => {
    img.classList.remove(...toneClassNames);
    img.classList.add(tone.className);
  });

  els.lightboxToneBadge.textContent = tone.label;
}

function renderGallery() {
  const filtered = getFilteredPhotos();
  const tone = getToneConfig();

  els.galleryGrid.innerHTML = "";
  els.galleryCount.textContent = `Showing ${filtered.length} ${
    filtered.length === 1 ? "photograph" : "photographs"
  }${state.activeCategory !== "All" ? ` in ${state.activeCategory}` : ""}`;

  filtered.forEach((photo, idx) => {
    const article = document.createElement("article");
    article.className = "gallery-card";
    article.style.animationDelay = `${idx * 55}ms`;

    article.innerHTML = `
      <button type="button" class="card-trigger" aria-label="View ${photo.title} in lightbox">
        <img
          class="card-image ${tone.className}"
          src="${photo.src}"
          alt="${photo.alt}"
          loading="lazy"
        />
        <div class="card-overlay">
          <div class="card-top">
            <span class="card-badge">${photo.category}</span>
            <span class="card-expand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </span>
          </div>
          <div class="card-bottom">
            <h2 class="card-title">${photo.title}</h2>
            <p class="card-meta">${photo.location}</p>
          </div>
        </div>
      </button>
    `;

    article.querySelector(".card-trigger").addEventListener("click", () => {
      openLightbox(idx);
    });

    els.galleryGrid.appendChild(article);
  });
}

function renderLightboxThumbs() {
  const filtered = getFilteredPhotos();
  const tone = getToneConfig();
  els.lightboxThumbs.innerHTML = "";

  filtered.forEach((photo, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `thumb-btn${idx === state.activeIndex ? " active" : ""}`;
    btn.setAttribute("aria-label", `Jump to ${photo.title}`);

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title;
    img.className = tone.className;

    btn.appendChild(img);
    btn.addEventListener("click", () => {
      if (state.activeIndex === idx) return;
      state.activeIndex = idx;
      updateLightboxContent(true);
    });

    els.lightboxThumbs.appendChild(btn);
  });
}

function syncActiveThumb() {
  const thumbButtons = els.lightboxThumbs.querySelectorAll(".thumb-btn");
  thumbButtons.forEach((btn, idx) => {
    btn.classList.toggle("active", idx === state.activeIndex);
  });

  const activeThumb = thumbButtons[state.activeIndex];
  if (activeThumb) {
    activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
}

function updateLightboxContent(animate = true) {
  const filtered = getFilteredPhotos();
  if (!filtered.length) return;

  const safeIndex = ((state.activeIndex % filtered.length) + filtered.length) % filtered.length;
  state.activeIndex = safeIndex;
  const photo = filtered[safeIndex];
  const tone = getToneConfig();

  const applyContent = () => {
    els.lightboxImg.src = photo.src;
    els.lightboxImg.alt = photo.alt;
    els.lightboxImg.className = tone.className;
    els.lightboxCategory.textContent = photo.category;
    els.lightboxTitle.textContent = photo.title;
    els.lightboxDesc.textContent = photo.description;
    els.lightboxMeta.textContent = `${photo.location} · ${photo.camera}`;
    els.lightboxCounter.textContent = formatCounter(safeIndex, filtered.length);
    els.lightboxToneBadge.textContent = tone.label;
    syncActiveThumb();
  };

  if (!animate) {
    applyContent();
    return;
  }

  els.lightboxFigure.classList.add("is-switching");
  window.setTimeout(() => {
    applyContent();
    els.lightboxFigure.classList.remove("is-switching");
  }, 140);
}

function openLightbox(index = 0) {
  const filtered = getFilteredPhotos();
  if (!filtered.length) return;

  state.lastFocusedElement = document.activeElement;
  state.activeIndex = index;
  state.isLightboxOpen = true;

  renderLightboxThumbs();
  updateLightboxContent(false);

  els.lightbox.hidden = false;
  els.lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");

  requestAnimationFrame(() => {
    els.lightbox.classList.add("is-open");
    els.lightboxClose.focus();
  });
}

function closeLightbox() {
  if (!state.isLightboxOpen) return;

  state.isLightboxOpen = false;
  els.lightbox.classList.remove("is-open");
  els.lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  window.setTimeout(() => {
    if (!state.isLightboxOpen) {
      els.lightbox.hidden = true;
    }
  }, 280);

  if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
    state.lastFocusedElement.focus();
  }
}

function navigateLightbox(step) {
  const filtered = getFilteredPhotos();
  if (!filtered.length) return;
  state.activeIndex = (state.activeIndex + step + filtered.length) % filtered.length;
  updateLightboxContent(true);
}

function bindEvents() {
  els.openFirstBtn.addEventListener("click", () => openLightbox(0));
  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxBackdrop.addEventListener("click", closeLightbox);
  els.lightboxPrev.addEventListener("click", () => navigateLightbox(-1));
  els.lightboxNext.addEventListener("click", () => navigateLightbox(1));

  document.addEventListener("keydown", (event) => {
    if (!state.isLightboxOpen) return;

    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      navigateLightbox(-1);
    } else if (event.key === "ArrowRight") {
      navigateLightbox(1);
    }
  });

  // Basic touch swipe navigation inside lightbox stage
  els.lightboxFigure.addEventListener(
    "touchstart",
    (event) => {
      state.touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );

  els.lightboxFigure.addEventListener(
    "touchend",
    (event) => {
      if (state.touchStartX === null) return;
      const deltaX = event.changedTouches[0].clientX - state.touchStartX;
      state.touchStartX = null;
      if (Math.abs(deltaX) > 45) {
        navigateLightbox(deltaX > 0 ? -1 : 1);
      }
    },
    { passive: true }
  );
}

function init() {
  renderCategoryPills();
  renderTonePills();
  renderGallery();
  bindEvents();
}

init();
