/* ========================================
   PORTFOLIO DATA
======================================== */

const portfolioCategories = {
  portraits: {
    label: "Retratos",
    prefix: "portrait",
    folder: "portraits",
    total: 17,
  },
  events: {
    label: "Eventos & Celebrações",
    prefix: "event",
    folder: "events",
    total: 23,
  },
  brands: {
    label: "Marcas & Campanhas",
    prefix: "brand",
    folder: "brands",
    total: 9,
  },
  "behind-scenes": {
    label: "Bastidores",
    prefix: "behind-scenes",
    folder: "behind-scenes",
    total: 5,
  },
};

function createPortfolioItems() {
  const groups = Object.entries(portfolioCategories).map(
    ([category, config]) => {
      return Array.from({ length: config.total }, (_, index) => {
        const number = String(index + 1).padStart(2, "0");

        return {
          category,
          categoryLabel: config.label,
          src: `assets/images/${config.folder}/${config.prefix}-${number}.jpg`,
          alt: `${config.label} — trabalho de Leonardo Bongue`,
          number,
        };
      });
    },
  );

  // Intercala as categorias na galeria geral.
  const items = [];
  const maxLength = Math.max(...groups.map((group) => group.length));

  for (let index = 0; index < maxLength; index++) {
    groups.forEach((group) => {
      if (group[index]) {
        items.push(group[index]);
      }
    });
  }

  return items;
}

const portfolioItems = createPortfolioItems();

/* ========================================
   PORTFOLIO ELEMENTS
======================================== */

const portfolioGrid = document.querySelector("#portfolio-grid");
const filterButtons = document.querySelectorAll(".filter-button");
const loadMoreButton = document.querySelector("#load-more");
const portfolioMore = document.querySelector(".portfolio-more");
const portfolioCount = document.querySelector(".portfolio-count");

const INITIAL_ITEMS = 12;
const ITEMS_PER_PAGE = 9;

let activeFilter = "all";
let visibleItems = INITIAL_ITEMS;
let filteredItems = [...portfolioItems];

/* ========================================
   PORTFOLIO RENDERING
======================================== */

function createPortfolioCard(item, index) {
  const figure = document.createElement("figure");
  figure.className = "portfolio-item";

  // Variação visual da grelha.
  const layoutClasses = ["", "is-tall", "", "is-wide", "", "is-tall", "", ""];
  const layoutClass = layoutClasses[index % layoutClasses.length];

  if (layoutClass) {
    figure.classList.add(layoutClass);
  }

  const image = document.createElement("img");
  image.src = item.src;
  image.alt = item.alt;
  image.loading = "lazy";
  image.decoding = "async";

  const caption = document.createElement("figcaption");

  const category = document.createElement("span");
  category.textContent = item.categoryLabel;

  const number = document.createElement("span");
  number.textContent = item.number;

  caption.append(category, number);
  figure.append(image, caption);

  figure.setAttribute("role", "button");
  figure.setAttribute("tabindex", "0");
  figure.setAttribute("aria-label", `Ver imagem: ${item.categoryLabel}`);

  figure.addEventListener("click", () => {
    openLightbox(item);
  });

  figure.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(item);
    }
  });

  image.addEventListener("error", () => {
    figure.remove();
    updatePortfolioCount();
  });

  return figure;
}

function renderPortfolio() {
  portfolioGrid.innerHTML = "";

  const itemsToShow = filteredItems.slice(0, visibleItems);

  itemsToShow.forEach((item, index) => {
    portfolioGrid.appendChild(createPortfolioCard(item, index));
  });

  updatePortfolioCount();

  const hasMoreItems = visibleItems < filteredItems.length;
  portfolioMore.hidden = !hasMoreItems;
}

function updatePortfolioCount() {
  const shown = portfolioGrid.querySelectorAll(".portfolio-item").length;
  portfolioCount.textContent = `${shown} de ${filteredItems.length} trabalhos`;
}

/* ========================================
   FILTERS
======================================== */

function setActiveFilter(category) {
  activeFilter = category;
  visibleItems = INITIAL_ITEMS;

  filteredItems =
    category === "all"
      ? [...portfolioItems]
      : portfolioItems.filter((item) => item.category === category);

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  renderPortfolio();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveFilter(button.dataset.filter);
  });
});

/* ========================================
   LOAD MORE
======================================== */

loadMoreButton.addEventListener("click", () => {
  visibleItems += ITEMS_PER_PAGE;
  renderPortfolio();
});

/* ========================================
   LIGHTBOX
======================================== */

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCategory = document.querySelector("#lightbox-category");
const lightboxCounter = document.querySelector("#lightbox-counter");

const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.querySelector(".lightbox-prev");
const lightboxNext = document.querySelector(".lightbox-next");

let currentLightboxIndex = 0;
let lastFocusedElement = null;

function getLightboxItems() {
  return filteredItems;
}

function openLightbox(item) {
  const items = getLightboxItems();

  currentLightboxIndex = items.indexOf(item);

  if (currentLightboxIndex === -1) return;

  lastFocusedElement = document.activeElement;

  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");

  updateLightbox();

  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

function updateLightbox() {
  const items = getLightboxItems();
  const item = items[currentLightboxIndex];

  if (!item) return;

  lightboxImage.src = item.src;
  lightboxImage.alt = item.alt;

  lightboxCategory.textContent = item.categoryLabel;
  lightboxCounter.textContent = `${String(currentLightboxIndex + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
}

function showPreviousImage() {
  const items = getLightboxItems();

  currentLightboxIndex =
    (currentLightboxIndex - 1 + items.length) % items.length;

  updateLightbox();
}

function showNextImage() {
  const items = getLightboxItems();

  currentLightboxIndex = (currentLightboxIndex + 1) % items.length;

  updateLightbox();
}

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", showPreviousImage);
lightboxNext.addEventListener("click", showNextImage);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;

  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowLeft") {
    showPreviousImage();
  }

  if (event.key === "ArrowRight") {
    showNextImage();
  }
});

/* ========================================
   BEHIND THE SCENES LINK
======================================== */

const showCategoryLink = document.querySelector("[data-show-category]");

if (showCategoryLink) {
  showCategoryLink.addEventListener("click", () => {
    setActiveFilter(showCategoryLink.dataset.showCategory);
  });
}

/* ========================================
   MOBILE NAVIGATION
======================================== */

const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector(".main-nav");

if (menuToggle && mainNavigation) {
  const closeMenu = () => {
    mainNavigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir navegação");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    mainNavigation.classList.toggle("is-open", !isOpen);
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Abrir navegação" : "Fechar navegação",
    );
  });

  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    const clickedInsideMenu = mainNavigation.contains(event.target);
    const clickedToggle = menuToggle.contains(event.target);

    if (!clickedInsideMenu && !clickedToggle) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

/* ========================================
   INITIAL RENDER
======================================== */

renderPortfolio();
