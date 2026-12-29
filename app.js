(() => {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const { profile, categories, suites, certificates, works } = data;
  const worksById = new Map(works.map((w) => [w.id, w]));
  const catLabelById = new Map(categories.map((c) => [c.id, c.label]));

  // State
  const state = {
    category: "all",
    collection: "all",
    search: "",
    limit: 24,
    showAll: false,
    lightboxItems: [],
    lightboxIndex: 0,
  };

  // DOM References
  const el = {
    scrollProgress: document.getElementById("scrollProgress"),
    siteHeader: document.getElementById("siteHeader"),
    headerSearchBtn: document.getElementById("headerSearchBtn"),
    themeToggle: document.getElementById("themeToggle"),
    menuToggle: document.getElementById("menuToggle"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    localTime: document.getElementById("localTime"),
    metricWorks: document.getElementById("metricWorks"),
    suitesGrid: document.getElementById("suitesGrid"),
    categoryTabs: document.getElementById("categoryTabs"),
    collectionPills: document.getElementById("collectionPills"),
    gallerySearch: document.getElementById("gallerySearch"),
    clearSearch: document.getElementById("clearSearch"),
    galleryCount: document.getElementById("galleryCount"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    wideShowcaseWrap: document.getElementById("wideShowcaseWrap"),
    wideCount: document.getElementById("wideCount"),
    wideGrid: document.getElementById("wideGrid"),
    masonryGrid: document.getElementById("masonryGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    galleryFooter: document.getElementById("galleryFooter"),
    loadMoreBtn: document.getElementById("loadMoreBtn"),
    viewAllBtn: document.getElementById("viewAllBtn"),
    certsGrid: document.getElementById("certsGrid"),
    inquiryForm: document.getElementById("inquiryForm"),
    sendViaEmailBtn: document.getElementById("sendViaEmailBtn"),
    lightbox: document.getElementById("lightbox"),
    lightboxBackdrop: document.getElementById("lightboxBackdrop"),
    lightboxCounter: document.getElementById("lightboxCounter"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxMediaWrap: document.getElementById("lightboxMediaWrap"),
    lightboxBadge: document.getElementById("lightboxBadge"),
    lightboxTitle: document.getElementById("lightboxTitle"),
    lightboxMeta: document.getElementById("lightboxMeta"),
    lightboxThumbs: document.getElementById("lightboxThumbs"),
    lbCloseBtn: document.getElementById("lbCloseBtn"),
    lbZoomBtn: document.getElementById("lbZoomBtn"),
    lbPrevBtn: document.getElementById("lbPrevBtn"),
    lbNextBtn: document.getElementById("lbNextBtn"),
    toast: document.getElementById("toast"),
  };

  /* --------------------------------------------------------------------------
     Theme Persistence
     -------------------------------------------------------------------------- */
  const savedTheme = localStorage.getItem("nf-portfolio-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  el.themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("nf-portfolio-theme", next);
    showToast(next === "dark" ? "Dark Atelier mode enabled" : "Light Atelier mode enabled");
  });

  /* --------------------------------------------------------------------------
     Mobile Drawer
     -------------------------------------------------------------------------- */
  const closeDrawer = () => {
    if (!el.mobileDrawer) return;
    el.mobileDrawer.hidden = true;
    el.menuToggle?.setAttribute("aria-expanded", "false");
  };

  el.menuToggle?.addEventListener("click", () => {
    const isHidden = el.mobileDrawer.hidden;
    el.mobileDrawer.hidden = !isHidden;
    el.menuToggle.setAttribute("aria-expanded", String(isHidden));
  });

  el.mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  /* --------------------------------------------------------------------------
     Scroll Progress & Sticky Header & Active Section Nav
     -------------------------------------------------------------------------- */
  const sections = ["featured", "portfolio", "certificates", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a"));

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (el.scrollProgress) el.scrollProgress.style.width = `${pct}%`;
    el.siteHeader?.classList.toggle("scrolled", scrollTop > 12);

    let activeId = "";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 140) {
        activeId = sec.id;
      }
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
     Toast Helper
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  /* --------------------------------------------------------------------------
     Header Quick Search & Live Bahawalpur Local Time (PKT)
     -------------------------------------------------------------------------- */
  el.headerSearchBtn?.addEventListener("click", () => {
    const portfolioSection = document.getElementById("portfolio");
    portfolioSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      el.gallerySearch?.focus({ preventScroll: true });
    }, 450);
  });

  function updateLocalTime() {
    if (!el.localTime) return;
    try {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      el.localTime.textContent = formatted;
    } catch {
      const now = new Date();
      el.localTime.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }
  }

  function initHeroMeta() {
    if (el.metricWorks) el.metricWorks.textContent = `${works.length}+`;
    updateLocalTime();
    setInterval(updateLocalTime, 30000);
  }

  /* --------------------------------------------------------------------------
     Render Featured Brand Suites
     -------------------------------------------------------------------------- */
  function renderSuites() {
    if (!el.suitesGrid) return;

    el.suitesGrid.innerHTML = suites
      .map((suite) => {
        const suiteWorks = suite.workIds.map((id) => worksById.get(id)).filter(Boolean);
        const isWideSuite = suite.id === "suite-packaging";
        const isTwoSuite = !isWideSuite && suiteWorks.length === 2;
        const isContainTwo = suite.id === "suite-petal";
        let previewHtml = "";
        if (isWideSuite) {
          previewHtml = `
            <div class="suite-preview is-wide-suite" data-open-suite="${suite.id}">
              ${suiteWorks
                .slice(0, 2)
                .map((w) => `<img src="${w.thumb}" alt="${escapeHtml(w.title)}" loading="lazy" decoding="async" />`)
                .join("")}
            </div>
          `;
        } else if (isTwoSuite) {
          previewHtml = `
            <div class="suite-preview is-two-suite ${isContainTwo ? "is-contain" : ""}" data-open-suite="${suite.id}">
              ${suiteWorks
                .map((w) => `<div class="suite-preview-main"><img src="${w.thumb}" alt="${escapeHtml(w.title)}" loading="lazy" decoding="async" /></div>`)
                .join("")}
            </div>
          `;
        } else {
          previewHtml = `
            <div class="suite-preview" data-open-suite="${suite.id}">
              <div class="suite-preview-main">
                ${suiteWorks[0] ? `<img src="${suiteWorks[0].thumb}" alt="${escapeHtml(suiteWorks[0].title)}" loading="lazy" decoding="async" />` : ""}
              </div>
              <div class="suite-preview-stack">
                ${suiteWorks[1] ? `<img src="${suiteWorks[1].thumb}" alt="${escapeHtml(suiteWorks[1].title)}" loading="lazy" decoding="async" />` : ""}
                ${suiteWorks[2] ? `<img src="${suiteWorks[2].thumb}" alt="${escapeHtml(suiteWorks[2].title)}" loading="lazy" decoding="async" />` : ""}
              </div>
            </div>
          `;
        }

        return `
          <article class="suite-card reveal">
            ${previewHtml}
            <div class="suite-body">
              <span class="suite-tag">${escapeHtml(suite.tag)}</span>
              <h3 class="suite-title">${escapeHtml(suite.title)}</h3>
              <p class="suite-subtitle">${escapeHtml(suite.subtitle)}</p>
              <p class="suite-desc">${escapeHtml(suite.description)}</p>
              <div class="suite-chips">
                ${suite.deliverables.map((d) => `<span class="suite-chip">${escapeHtml(d)}</span>`).join("")}
              </div>
              <div class="suite-footer">
                <button type="button" class="suite-open-btn" data-open-suite="${suite.id}">
                  <span>Inspect Suite</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
                <span class="suite-count">${suiteWorks.length} curated pieces</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    el.suitesGrid.querySelectorAll("[data-open-suite]").forEach((node) => {
      node.addEventListener("click", () => {
        const suite = suites.find((s) => s.id === node.dataset.openSuite);
        if (!suite) return;
        const items = suite.workIds
          .map((id) => worksById.get(id))
          .filter(Boolean)
          .map(workToLightboxItem);
        openLightbox(items, 0);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Category Tabs & Gallery Filtering
     -------------------------------------------------------------------------- */
  function countForCategory(catId) {
    return works.filter((w) => {
      const matchCol = state.collection === "all" || w.collection === state.collection;
      const matchCat = catId === "all" || w.category === catId;
      return matchCol && matchCat;
    }).length;
  }

  function renderCategoryTabs() {
    if (!el.categoryTabs) return;
    el.categoryTabs.innerHTML = categories
      .map((cat) => {
        const cnt = countForCategory(cat.id);
        const active = state.category === cat.id ? "is-active" : "";
        return `
          <button type="button" role="tab" aria-selected="${state.category === cat.id}" class="cat-tab ${active}" data-cat="${cat.id}">
            <span>${escapeHtml(cat.label)}</span>
            <span class="count">${cnt}</span>
          </button>
        `;
      })
      .join("");

    el.categoryTabs.querySelectorAll(".cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.category = btn.dataset.cat;
        state.limit = state.category === "all" ? 24 : 200;
        state.showAll = state.category !== "all";
        renderCategoryTabs();
        renderGallery();
      });
    });
  }

  function getFilteredWorks() {
    const q = state.search.trim().toLowerCase();
    return works.filter((w) => {
      if (state.category !== "all" && w.category !== state.category) return false;
      if (state.collection !== "all" && w.collection !== state.collection) return false;
      if (q) {
        const hay = `${w.title} ${w.client} ${w.tools} ${w.collection} ${catLabelById.get(w.category) || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getColumnCount() {
    const width = window.innerWidth;
    if (width <= 720) return 2;
    if (width <= 1140) return 3;
    return 4;
  }

  function createWorkCard(w, onOpen) {
    const card = document.createElement("article");
    card.className = "work-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Inspect ${w.title}`);

    const aspect = `${w.w} / ${w.h}`;
    card.innerHTML = `
      <div class="work-media" style="aspect-ratio: ${aspect};">
        <img src="${w.thumb}" alt="${escapeHtml(w.title)}" width="${w.w}" height="${w.h}" loading="lazy" decoding="async" />
        <div class="work-overlay">
          <div class="work-overlay-top">
            <span class="work-cat-pill">${escapeHtml(catLabelById.get(w.category) || w.category)}</span>
            <span class="work-zoom-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                <line x1="11" y1="8" x2="11" y2="14"></line>
                <line x1="8" y1="11" x2="14" y2="11"></line>
              </svg>
            </span>
          </div>
          <div class="work-overlay-bottom">
            <h4>${escapeHtml(w.title)}</h4>
            <p>${escapeHtml(w.tools)}</p>
          </div>
        </div>
      </div>
      <div class="work-foot">
        <strong>${escapeHtml(w.title)}</strong>
        <span>
          <small>${escapeHtml(w.client)}</small>
          <em>${escapeHtml(w.collection === "Client Work" ? "Client" : w.collection === "University Work" ? "University" : "Studio")}</em>
        </span>
      </div>
    `;

    card.addEventListener("click", onOpen);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpen();
      }
    });
    return card;
  }

  let lastRenderedColCount = getColumnCount();

  function renderGallery() {
    const filtered = getFilteredWorks();
    const isFiltered = state.category !== "all" || state.collection !== "all" || state.search.trim() !== "";
    const visibleCount = state.showAll || state.search.trim() !== "" ? filtered.length : Math.min(state.limit, filtered.length);
    const visible = filtered.slice(0, visibleCount);

    // Status bar
    if (el.galleryCount) {
      el.galleryCount.textContent =
        filtered.length === 0
          ? "0 matching works"
          : `Showing ${visible.length} of ${filtered.length} works${isFiltered ? ` (filtered from ${works.length})` : ""}`;
    }
    if (el.resetFiltersBtn) el.resetFiltersBtn.hidden = !isFiltered;

    // Empty state
    if (filtered.length === 0) {
      el.emptyState.hidden = false;
      el.wideShowcaseWrap.hidden = true;
      el.masonryGrid.innerHTML = "";
      el.galleryFooter.hidden = true;
      return;
    }
    el.emptyState.hidden = true;

    // Split wide-format banners/packaging vs standard portrait/square posters
    const wideWorks = visible.filter((w) => w.isWide);
    const standardWorks = visible.filter((w) => !w.isWide);
    const orderedForLightbox = [...wideWorks, ...standardWorks];
    const lbItems = orderedForLightbox.map(workToLightboxItem);

    // Wide showcase
    if (wideWorks.length > 0) {
      el.wideShowcaseWrap.hidden = false;
      el.wideCount.textContent = `${wideWorks.length} ${wideWorks.length === 1 ? "piece" : "pieces"}`;
      el.wideGrid.innerHTML = "";
      wideWorks.forEach((w, idx) => {
        el.wideGrid.appendChild(createWorkCard(w, () => openLightbox(lbItems, idx)));
      });
    } else {
      el.wideShowcaseWrap.hidden = true;
      el.wideGrid.innerHTML = "";
    }

    // Balanced Masonry Columns (shortest-column greedy placement keeps highest-scored works across the top row!)
    const colCount = getColumnCount();
    lastRenderedColCount = colCount;
    el.masonryGrid.innerHTML = "";

    const cols = [];
    const colHeights = new Array(colCount).fill(0);
    for (let i = 0; i < colCount; i++) {
      const colEl = document.createElement("div");
      colEl.className = "masonry-col";
      el.masonryGrid.appendChild(colEl);
      cols.push(colEl);
    }

    standardWorks.forEach((w, idx) => {
      let shortest = 0;
      for (let i = 1; i < colCount; i++) {
        if (colHeights[i] < colHeights[shortest]) shortest = i;
      }
      const lbIdx = wideWorks.length + idx;
      cols[shortest].appendChild(createWorkCard(w, () => openLightbox(lbItems, lbIdx)));
      colHeights[shortest] += w.h / w.w + 0.28;
    });

    // Load More / View All footer
    const remaining = filtered.length - visible.length;
    if (remaining > 0) {
      el.galleryFooter.hidden = false;
      const nextStep = Math.min(24, remaining);
      el.loadMoreBtn.textContent = `Load ${nextStep} More Works`;
      el.viewAllBtn.textContent = `View All ${filtered.length} Works`;
    } else {
      el.galleryFooter.hidden = true;
    }
  }

  // Collection pills
  el.collectionPills?.querySelectorAll(".pill-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.collection = btn.dataset.collection;
      el.collectionPills.querySelectorAll(".pill-chip").forEach((b) => b.classList.toggle("is-active", b === btn));
      if (state.collection !== "all") {
        state.showAll = true;
      }
      renderCategoryTabs();
      renderGallery();
    });
  });

  // Search input
  el.gallerySearch?.addEventListener("input", () => {
    state.search = el.gallerySearch.value;
    if (el.clearSearch) el.clearSearch.hidden = state.search.length === 0;
    renderGallery();
  });

  el.clearSearch?.addEventListener("click", () => {
    el.gallerySearch.value = "";
    state.search = "";
    el.clearSearch.hidden = true;
    renderGallery();
    el.gallerySearch.focus();
  });

  // Reset filters
  const resetFilters = () => {
    state.category = "all";
    state.collection = "all";
    state.search = "";
    state.limit = 24;
    state.showAll = false;
    if (el.gallerySearch) el.gallerySearch.value = "";
    if (el.clearSearch) el.clearSearch.hidden = true;
    el.collectionPills?.querySelectorAll(".pill-chip").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.collection === "all");
    });
    renderCategoryTabs();
    renderGallery();
  };

  el.resetFiltersBtn?.addEventListener("click", resetFilters);
  el.emptyResetBtn?.addEventListener("click", resetFilters);

  // Pagination buttons
  el.loadMoreBtn?.addEventListener("click", () => {
    state.limit += 24;
    renderGallery();
  });

  el.viewAllBtn?.addEventListener("click", () => {
    state.showAll = true;
    renderGallery();
  });

  // Re-balance masonry cleanly & close mobile drawer when viewport crosses breakpoint
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) closeDrawer();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (getColumnCount() !== lastRenderedColCount) {
        renderGallery();
      }
    }, 180);
  });

  /* --------------------------------------------------------------------------
     Render Certificates
     -------------------------------------------------------------------------- */
  function renderCertificates() {
    if (!el.certsGrid) return;
    const certLbItems = certificates.map((c) => ({
      src: c.image,
      thumb: c.image,
      badge: `${c.role} • ${c.date}`,
      title: c.title,
      meta: `${c.event} — ${c.org}`,
    }));

    el.certsGrid.innerHTML = certificates
      .map(
        (c, idx) => `
        <article class="cert-card reveal" tabindex="0" role="button" data-cert-idx="${idx}" aria-label="View certificate: ${escapeHtml(c.title)}">
          <div class="cert-frame">
            <img src="${c.image}" alt="${escapeHtml(c.title)} Certificate" decoding="async" />
          </div>
          <div class="cert-body">
            <div class="cert-meta-row">
              <span class="cert-role">${escapeHtml(c.role)}</span>
              <span class="cert-date">${escapeHtml(c.date)}</span>
            </div>
            <h3>${escapeHtml(c.title)}</h3>
            <p class="cert-event">&ldquo;${escapeHtml(c.event)}&rdquo;</p>
            <p class="cert-org">${escapeHtml(c.org)}</p>
          </div>
        </article>
      `
      )
      .join("");

    el.certsGrid.querySelectorAll("[data-cert-idx]").forEach((card) => {
      const open = () => openLightbox(certLbItems, Number(card.dataset.certIdx));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Lightbox Modal (Keyboard + Zoom + Swipe + Filmstrip)
     -------------------------------------------------------------------------- */
  function workToLightboxItem(w) {
    const catLabel = catLabelById.get(w.category) || w.category;
    const badge = catLabel.toLowerCase() === w.collection.toLowerCase()
      ? catLabel
      : `${catLabel} • ${w.collection}`;
    return {
      src: w.full,
      thumb: w.thumb,
      badge,
      title: w.title,
      meta: `${w.client}  •  ${w.tools}`,
    };
  }

  function openLightbox(items, startIdx = 0) {
    if (!items || !items.length) return;
    state.lightboxItems = items;
    state.lightboxIndex = Math.max(0, Math.min(startIdx, items.length - 1));
    el.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    el.lightboxMediaWrap.classList.remove("is-zoomed");
    renderLightboxSlide();
    renderLightboxThumbs();
    el.lbCloseBtn?.focus();
  }

  function closeLightbox() {
    el.lightbox.hidden = true;
    document.body.style.overflow = "";
    el.lightboxMediaWrap.classList.remove("is-zoomed");
  }

  function stepLightbox(delta) {
    const len = state.lightboxItems.length;
    if (len <= 1) return;
    state.lightboxIndex = (state.lightboxIndex + delta + len) % len;
    el.lightboxMediaWrap.classList.remove("is-zoomed");
    renderLightboxSlide();
    highlightActiveThumb();
  }

  function renderLightboxSlide() {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item) return;
    el.lightboxImg.src = item.src;
    el.lightboxImg.alt = item.title;
    el.lightboxBadge.textContent = item.badge;
    el.lightboxTitle.textContent = item.title;
    el.lightboxMeta.textContent = item.meta;
    el.lightboxCounter.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length}`;
    const single = state.lightboxItems.length <= 1;
    el.lbPrevBtn.hidden = single;
    el.lbNextBtn.hidden = single;
  }

  function renderLightboxThumbs() {
    const items = state.lightboxItems;
    if (items.length <= 1 || items.length > 40) {
      el.lightboxThumbs.innerHTML = "";
      return;
    }
    el.lightboxThumbs.innerHTML = items
      .map(
        (it, i) => `
        <button type="button" class="lb-thumb ${i === state.lightboxIndex ? "is-active" : ""}" data-lb-idx="${i}" aria-label="View item ${i + 1}">
          <img src="${it.thumb}" alt="" loading="lazy" />
        </button>
      `
      )
      .join("");

    el.lightboxThumbs.querySelectorAll(".lb-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lightboxIndex = Number(btn.dataset.lbIdx);
        el.lightboxMediaWrap.classList.remove("is-zoomed");
        renderLightboxSlide();
        highlightActiveThumb();
      });
    });
  }

  function highlightActiveThumb() {
    el.lightboxThumbs.querySelectorAll(".lb-thumb").forEach((btn, idx) => {
      const isAct = idx === state.lightboxIndex;
      btn.classList.toggle("is-active", isAct);
      if (isAct) btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  }

  el.lbCloseBtn?.addEventListener("click", closeLightbox);
  el.lightboxBackdrop?.addEventListener("click", closeLightbox);
  el.lbPrevBtn?.addEventListener("click", () => stepLightbox(-1));
  el.lbNextBtn?.addEventListener("click", () => stepLightbox(1));

  const toggleZoom = () => el.lightboxMediaWrap.classList.toggle("is-zoomed");
  el.lbZoomBtn?.addEventListener("click", toggleZoom);
  el.lightboxImg?.addEventListener("click", toggleZoom);

  window.addEventListener("keydown", (e) => {
    if (el.lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  // Touch swipe for lightbox
  let touchStartX = 0;
  el.lightbox?.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  el.lightbox?.addEventListener("touchend", (e) => {
    if (el.lightboxMediaWrap.classList.contains("is-zoomed")) return;
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* --------------------------------------------------------------------------
     Copy Buttons & Contact Inquiry Form (WhatsApp / Email)
     -------------------------------------------------------------------------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });

  function buildInquiryPayload() {
    const name = document.getElementById("clientName")?.value.trim();
    const service = document.getElementById("serviceType")?.value.trim();
    const details = document.getElementById("projectDetails")?.value.trim();
    if (!name || !details) {
      showToast("Please enter your name and project details first.");
      return null;
    }
    const whatsappText = [
      "Hello Noor Fatima,",
      "",
      "I came across your portfolio and would like to discuss a potential project with you.",
      "",
      `*Client Name:* ${name}`,
      `*Service Required:* ${service}`,
      "*Project Brief:*",
      details,
      "",
      "Looking forward to hearing about your availability and next steps.",
      "",
      "Best regards,",
      name,
    ].join("\n");

    const emailText = [
      "Dear Noor Fatima,",
      "",
      "I hope this message finds you well. I reviewed your portfolio and would like to inquire about collaborating on a project.",
      "",
      `Client Name: ${name}`,
      `Service Required: ${service}`,
      "",
      "Project Brief:",
      details,
      "",
      "Please let me know your availability, estimated timeline, and next steps.",
      "",
      "Best regards,",
      name,
    ].join("\n");

    return { name, service, details, whatsappText, emailText };
  }

  el.inquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = buildInquiryPayload();
    if (!payload) return;
    const url = `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(payload.whatsappText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp with your project brief...");
  });

  el.sendViaEmailBtn?.addEventListener("click", () => {
    const payload = buildInquiryPayload();
    if (!payload) return;
    const subject = `Project Inquiry: ${payload.service} — ${payload.name}`;
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(payload.emailText)}`;
    window.location.href = mailto;
    showToast("Opening your email app...");
  });

  /* --------------------------------------------------------------------------
     Scroll Reveal Observer
     -------------------------------------------------------------------------- */
  function initReveals() {
    const nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px 140px 0px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* --------------------------------------------------------------------------
     Initialize Application
     -------------------------------------------------------------------------- */
  initHeroMeta();
  renderSuites();
  renderCategoryTabs();
  renderGallery();
  renderCertificates();
  initReveals();
})();
