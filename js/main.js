/* ==========================================================
   LEONARDO BONGUE — PHOTOGRAPHY
========================================================== */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const pad = (value) => String(value).padStart(2, "0");

/* ==========================================================
   DADOS DO PORTFÓLIO
========================================================== */

const categories = {
  portraits: {
    label: "Retratos",
    prefix: "portrait",
    total: 17,
    chapter: "Presença, personalidade, luz.",
  },
  events: {
    label: "Eventos & Celebrações",
    prefix: "event",
    total: 23,
    chapter: "Memórias contadas com sensibilidade.",
  },
  brands: {
    label: "Marcas & Campanhas",
    prefix: "brand",
    total: 9,
    chapter: "Uma imagem coerente em cada ponto de contacto.",
  },
  "behind-scenes": {
    label: "Bastidores",
    prefix: "behind-scenes",
    total: 5,
    chapter: "O cuidado também vive fora do enquadramento.",
  },
};

const ALL_CHAPTER = { chapter: "Retratos, fotografia de marca, eventos e celebrações.", lead: "" };

function chapterHTML({ chapter, lead }) {
  return `${chapter}${lead ? `<span class="lead">${lead}</span>` : ""}`;
}

// Dimensões geradas por scripts/optimize-images.js (evita saltos de layout na galeria).
const imageSizes = window.IMAGE_SIZES || {};

function buildItems() {
  const groups = Object.entries(categories).map(([key, config]) =>
    Array.from({ length: config.total }, (_, index) => {
      const number = pad(index + 1);
      const id = `${key}/${config.prefix}-${number}`;
      const [width, height] = imageSizes[id] || [];
      return {
        category: key,
        label: config.label,
        number,
        width,
        height,
        src: `assets/images/${id}.webp`,
        thumb: width > 640 ? `assets/images/${id}-640.webp` : null,
        alt: `${config.label} ${number} — fotografia de Leonardo Bongue`,
      };
    }),
  );

  // Intercala as categorias na vista "Todos".
  const items = [];
  const longest = Math.max(...groups.map((group) => group.length));

  for (let i = 0; i < longest; i++) {
    groups.forEach((group) => group[i] && items.push(group[i]));
  }

  return items;
}

const allItems = buildItems();

/* ==========================================================
   REVELAÇÃO NO SCROLL
========================================================== */

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
);

$$("[data-reveal], .contact-title").forEach((element) => revealObserver.observe(element));

/* ==========================================================
   HEADER: linha de separação e nome da marca conforme a secção
========================================================== */

const header = $(".site-header");

const heroPortrait = $(".hero-portrait");

// Cada letra do nome da marca é um <span>, para a troca entrar em cascata.
function splitChars(element) {
  const text = element.textContent;
  element.textContent = "";
  [...text].forEach((char, index) => {
    const span = document.createElement("span");
    span.className = "ch";
    span.style.setProperty("--i", index);
    span.textContent = char;
    element.append(span);
  });
}

splitChars($(".brand-cover"));
splitChars($(".brand-name"));

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 10);

  // "Bongue Celebrations" na hero; "Leonardo Bongue" assim que o retrato passa por baixo do header.
  const passed = heroPortrait.getBoundingClientRect().bottom < header.offsetHeight;
  header.classList.toggle("is-past-hero", passed);
}

/* ==========================================================
   HERO: entrada única
========================================================== */

const hero = $(".hero");
requestAnimationFrame(() => hero.classList.add("is-in"));

/* ==========================================================
   SOBRE: palavras que acendem com o scroll
========================================================== */

const statement = $("[data-words]");
const accentWords = ["cuidadas,", "humanas", "memoráveis."];
let words = [];

if (statement) {
  const text = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = text
    .map((word) => {
      const accent = accentWords.includes(word) ? " is-accent" : "";
      return `<span class="word${accent}">${word}</span>`;
    })
    .join(" ");
  words = $$(".word", statement);
}

function updateWords() {
  if (!words.length) return;
  const rect = statement.getBoundingClientRect();
  const viewport = window.innerHeight;
  const progress = clamp((viewport * 0.85 - rect.top) / (viewport * 0.5 + rect.height), 0, 1);
  const lit = reduceMotion ? words.length : Math.round(progress * words.length);
  words.forEach((word, index) => word.classList.toggle("is-lit", index < lit));
}

/* ==========================================================
   PARALLAX LEVE
========================================================== */

const parallaxItems = $$("[data-parallax]");

function updateParallax() {
  if (reduceMotion) return;
  const viewport = window.innerHeight;
  parallaxItems.forEach((item) => {
    const rect = item.parentElement.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > viewport) return;
    const offset = (rect.top + rect.height / 2 - viewport / 2) * Number(item.dataset.parallax);
    item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  });
}

/* ==========================================================
   SERVIÇOS: pré-visualização que segue o cursor
========================================================== */

const preview = $(".service-preview");
const previewImages = preview ? $$("img", preview) : [];
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const previewPos = { x: pointer.x, y: pointer.y };
const cursorPos = { x: pointer.x, y: pointer.y };

window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});

if (finePointer && preview) {
  $$(".service a").forEach((link) => {
    link.addEventListener("pointerenter", () => {
      previewImages.forEach((image, index) =>
        image.classList.toggle("is-active", index === Number(link.dataset.preview)),
      );
      preview.classList.add("is-visible");
    });
    link.addEventListener("pointerleave", () => preview.classList.remove("is-visible"));
  });
}

// Os serviços levam ao portfólio já filtrado.
$$("[data-filter-link]").forEach((link) => {
  link.addEventListener("click", () => setFilter(link.dataset.filterLink));
});

/* ==========================================================
   CURSOR PERSONALIZADO
========================================================== */

const cursor = $(".cursor");

if (finePointer) {
  document.addEventListener("pointerover", (event) => {
    cursor.classList.add("is-active");
    cursor.classList.toggle("is-view", Boolean(event.target.closest(".shot")));
  });
  document.documentElement.addEventListener("pointerleave", () => cursor.classList.remove("is-active"));
}

function animatePointerFollowers() {
  cursorPos.x += (pointer.x - cursorPos.x) * 0.35;
  cursorPos.y += (pointer.y - cursorPos.y) * 0.35;
  previewPos.x += (pointer.x - previewPos.x) * 0.12;
  previewPos.y += (pointer.y - previewPos.y) * 0.12;

  if (finePointer) {
    cursor.style.transform = `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`;
    if (preview) {
      const tilt = clamp((pointer.x - previewPos.x) * 0.08, -8, 8);
      preview.style.transform = `translate3d(${previewPos.x}px, ${previewPos.y}px, 0) translate(-50%, -50%) rotate(${tilt}deg)`;
    }
  }

  requestAnimationFrame(animatePointerFollowers);
}

if (finePointer) requestAnimationFrame(animatePointerFollowers);

/* ==========================================================
   TRABALHO: filtros, masonry, carregar mais
========================================================== */

const gallery = $("#gallery");
const filterButtons = $$(".filter");
const filterIndicator = $(".filter-indicator");
const loadMore = $("#load-more");
const workMore = $(".work-more");
const workCount = $("#work-count");
const workCountEnd = $(".work-count-end"); // mesma contagem, junto ao "Ver mais" (telemóvel)
const workChapter = $("#work-chapter");

const INITIAL = 12;
const STEP = 12;

let activeFilter = "all";
let visible = INITIAL;
let filtered = [...allItems];

const shotObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      shotObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -5% 0px" },
);

// Contagens nos filtros
filterButtons.forEach((button) => {
  const key = button.dataset.filter;
  const total = key === "all" ? allItems.length : categories[key].total;
  $("sup", button).textContent = pad(total);
});

function createShot(item, index) {
  const figure = document.createElement("figure");
  figure.className = "shot";
  figure.tabIndex = 0;
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", `Ampliar: ${item.label} ${item.number}`);
  figure.style.transitionDelay = `${(index % 4) * 70}ms`;

  figure.innerHTML = `
    <img src="${item.thumb || item.src}" ${item.thumb ? `srcset="${item.thumb} 640w, ${item.src} ${item.width}w" sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 25vw"` : ""} alt="${item.alt}" ${item.width ? `width="${item.width}" height="${item.height}"` : ""} loading="lazy" decoding="async">
    <figcaption><span>${item.label}</span><span>${item.number}</span></figcaption>
  `;

  const open = () => openLightbox(filtered.indexOf(item));
  figure.addEventListener("click", open);
  figure.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  });

  $("img", figure).addEventListener("error", () => {
    filtered = filtered.filter((entry) => entry !== item);
    figure.remove();
    updateCount();
  });

  shotObserver.observe(figure);
  return figure;
}

function appendShots(from, to) {
  const fragment = document.createDocumentFragment();
  filtered.slice(from, to).forEach((item, index) => fragment.append(createShot(item, index)));
  gallery.append(fragment);
  updateCount();
}

function updateCount() {
  const shown = Math.min(visible, filtered.length);
  workCount.textContent = `${pad(shown)} / ${pad(filtered.length)} trabalhos`;
  workCountEnd.textContent = workCount.textContent;
  workMore.hidden = visible >= filtered.length;
}

function moveIndicator() {
  const active = filterButtons.find((button) => button.dataset.filter === activeFilter);
  if (!active || !filterIndicator) return;
  filterIndicator.style.width = `${active.offsetWidth}px`;
  filterIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

function setFilter(key) {
  if (!categories[key] && key !== "all") return;

  activeFilter = key;
  visible = INITIAL;
  filtered = key === "all" ? [...allItems] : allItems.filter((item) => item.category === key);

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === key;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  moveIndicator();

  gallery.classList.add("is-changing");
  workChapter.classList.add("is-changing");

  setTimeout(
    () => {
      gallery.innerHTML = "";
      appendShots(0, visible);
      workChapter.innerHTML = chapterHTML(key === "all" ? ALL_CHAPTER : categories[key]);
      gallery.classList.remove("is-changing");
      workChapter.classList.remove("is-changing");
    },
    reduceMotion ? 0 : 300,
  );
}

filterButtons.forEach((button) =>
  button.addEventListener("click", () => setFilter(button.dataset.filter)),
);

loadMore.addEventListener("click", () => {
  const from = visible;
  visible += STEP;
  appendShots(from, visible);
});

appendShots(0, visible);
moveIndicator();
document.fonts?.ready.then(moveIndicator);

/* ==========================================================
   LIGHTBOX
========================================================== */

const lightbox = $("#lightbox");
const lightboxImage = $("#lightbox-image");
const lightboxCategory = $("#lightbox-category");
const lightboxCounter = $("#lightbox-counter");
const lightboxClose = $(".lightbox-close");
let lightboxIndex = 0;
let lastFocus = null;

function renderLightbox() {
  const item = filtered[lightboxIndex];
  if (!item) return;

  lightboxImage.classList.add("is-loading");
  const loader = new Image();
  loader.onload = loader.onerror = () => {
    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt;
    lightboxImage.classList.remove("is-loading");
  };
  loader.src = item.src;

  lightboxCategory.textContent = item.label;
  lightboxCounter.textContent = `${pad(lightboxIndex + 1)} / ${pad(filtered.length)}`;

  // Pré-carrega as vizinhas
  [1, -1].forEach((step) => {
    const next = filtered[(lightboxIndex + step + filtered.length) % filtered.length];
    if (next) new Image().src = next.src;
  });
}

function openLightbox(index) {
  if (index < 0) return;
  lightboxIndex = index;
  lastFocus = document.activeElement;

  lightbox.hidden = false;
  document.body.classList.add("is-locked");
  requestAnimationFrame(() => lightbox.classList.add("is-open"));
  renderLightbox();
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  document.body.classList.remove("is-locked");
  setTimeout(() => (lightbox.hidden = true), reduceMotion ? 0 : 400);
  lastFocus?.focus();
}

function stepLightbox(step) {
  lightboxIndex = (lightboxIndex + step + filtered.length) % filtered.length;
  renderLightbox();
}

lightboxClose.addEventListener("click", closeLightbox);
$(".lightbox-prev").addEventListener("click", () => stepLightbox(-1));
$(".lightbox-next").addEventListener("click", () => stepLightbox(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox || event.target.classList.contains("lightbox-stage")) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (lightbox.hidden) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") stepLightbox(-1);
  if (event.key === "ArrowRight") stepLightbox(1);

  // Mantém o foco dentro do diálogo
  if (event.key === "Tab") {
    const focusable = $$("button", lightbox);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// Deslizar no telemóvel
let touchStartX = 0;
lightbox.addEventListener("touchstart", (event) => (touchStartX = event.touches[0].clientX), { passive: true });
lightbox.addEventListener("touchend", (event) => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) > 50) stepLightbox(delta < 0 ? 1 : -1);
});

/* ==========================================================
   BASTIDORES: scroll horizontal fixo
========================================================== */

const bts = $(".bts");
const btsTrack = $(".bts-track");
const btsBar = $(".bts-progress span");
const horizontalQuery = window.matchMedia("(min-width: 901px)");
let btsDistance = 0;

function measureBts() {
  if (!bts) return;
  if (!horizontalQuery.matches || reduceMotion) {
    bts.style.height = "";
    btsTrack.style.transform = "";
    btsDistance = 0;
    return;
  }
  const last = btsTrack.lastElementChild;
  const sidePadding = parseFloat(getComputedStyle(btsTrack).paddingLeft) || 0;
  btsDistance = Math.max(0, last.offsetLeft + last.offsetWidth + sidePadding - window.innerWidth);
  bts.style.height = `${btsDistance + window.innerHeight}px`;
}

function updateBts() {
  if (!btsDistance) return;
  const progress = clamp(-bts.getBoundingClientRect().top / btsDistance, 0, 1);
  btsTrack.style.transform = `translate3d(${(-progress * btsDistance).toFixed(1)}px, 0, 0)`;
  btsBar.style.transform = `scaleX(${progress})`;
}

/* ==========================================================
   PROCESSO: linha de progresso
========================================================== */

const processBody = $(".process-body");
const processSteps = $$(".process-steps li");

function updateProcess() {
  if (!processBody) return;
  const rect = processBody.getBoundingClientRect();
  const marker = window.innerHeight * 0.6;
  const progress = clamp((marker - rect.top) / rect.height, 0, 1);
  processBody.style.setProperty("--progress", progress.toFixed(3));

  processSteps.forEach((step) => {
    step.classList.toggle("is-passed", step.getBoundingClientRect().top < marker);
  });
}

/* ==========================================================
   CONTACTO: botão magnético + hora local (Angola, WAT)
========================================================== */

if (finePointer && !reduceMotion) {
  $$("[data-magnetic]").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    button.addEventListener("pointerleave", () => (button.style.transform = ""));
  });
}

$("#year").textContent = new Date().getFullYear();

/* ==========================================================
   TEMA CLARO / ESCURO
========================================================== */

const themeToggle = $(".theme-toggle");
const themeMeta = $('meta[name="theme-color"]');

function renderTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", dark ? "Mudar para o tema claro" : "Mudar para o tema escuro");
  if (themeMeta) themeMeta.content = dark ? "#0e0e0d" : "#f3efe6";
}

function applyTheme(next) {
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
  renderTheme();
}

themeToggle.addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";

  if (reduceMotion) return applyTheme(next);

  // Fusão suave da página inteira (sem as cores a cruzarem-se elemento a elemento)
  if (document.startViewTransition) {
    document.startViewTransition(() => applyTheme(next));
    return;
  }

  root.classList.add("theme-fade");
  applyTheme(next);
  setTimeout(() => root.classList.remove("theme-fade"), 900);
});

renderTheme();

/* ==========================================================
   MENU MÓVEL
========================================================== */

const menuToggle = $(".menu-toggle");
const mainNav = $("#main-navigation");

function setMenu(open) {
  mainNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar navegação" : "Abrir navegação");
}

menuToggle.addEventListener("click", () =>
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true"),
);
$$("a", mainNav).forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) setMenu(false);
});

/* ==========================================================
   CICLO DE SCROLL
========================================================== */

let ticking = false;

function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateHeader();
    updateWords();
    updateParallax();
    updateBts();
    updateProcess();
    ticking = false;
  });
}

function onResize() {
  measureBts();
  moveIndicator();
  onScroll();
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onResize);
window.addEventListener("load", onResize);
// As imagens lazy mudam a altura da página: recalcula sem esperar por scroll.
new ResizeObserver(onScroll).observe(document.body);
onResize();
