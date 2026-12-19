/* ==========================================================================
   WARDIYA — MAIN APPLICATION CONTROLLER
   Language Switching (AR RTL / EN LTR), Interactive 5-Stage Shift Timeline,
   Photo-Backed 13-Episode Explorer + Modal, Video Player, and Scroll Reveals
   ========================================================================== */

window.PitchApp = (function () {
  let currentLang = "ar";
  let activeStageIndex = 0;
  let activeShiftFilter = "all";
  let activeEpisodeId = null;

  const langBtn = document.getElementById("navLangBtn");
  const timelineTabs = document.getElementById("timelineTabs");
  const timelineDetailNum = document.getElementById("timelineDetailNum");
  const timelineDetailTime = document.getElementById("timelineDetailTime");
  const timelineDetailTitle = document.getElementById("timelineDetailTitle");
  const timelineDetailDesc = document.getElementById("timelineDetailDesc");

  const episodesGrid = document.getElementById("episodesGrid");
  const filterButtons = document.querySelectorAll("[data-ep-filter]");

  const epModalBackdrop = document.getElementById("episodeModalBackdrop");
  const epModalCloseBtn = document.getElementById("epModalCloseBtn");
  const epModalBannerImg = document.getElementById("epModalBannerImg");
  const epModalNum = document.getElementById("epModalNum");
  const epModalShift = document.getElementById("epModalShift");
  const epModalTitle = document.getElementById("epModalTitle");
  const epModalSubtitle = document.getElementById("epModalSubtitle");
  const epModalQuestion = document.getElementById("epModalQuestion");
  const epModalStory = document.getElementById("epModalStory");
  const epModalVision = document.getElementById("epModalVision");
  const epModalSequence = document.getElementById("epModalSequence");
  const epModalPrevBtn = document.getElementById("epModalPrevBtn");
  const epModalNextBtn = document.getElementById("epModalNextBtn");

  function getLang() {
    return currentLang;
  }

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    const dict = window.I18N[currentLang];
    const html = document.documentElement;
    html.lang = currentLang;
    html.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key] !== undefined) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    if (langBtn) {
      langBtn.textContent = dict.navLangBtn;
      langBtn.setAttribute("aria-label", dict.navLangAria);
    }

    renderTimeline();
    renderEpisodes();
    if (activeEpisodeId !== null) {
      populateEpisodeModal(activeEpisodeId);
    }

    window.PitchNav?.buildDrawer(currentLang);
    window.PitchNav?.updateUI(currentLang);
    window.PitchNav?.updateFullscreenLabel();
  }

  function renderTimeline() {
    const stages = window.I18N[currentLang].timelineStages;
    if (!timelineTabs || !stages) return;

    timelineTabs.innerHTML = "";
    stages.forEach((stage, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "timeline-step-btn" + (idx === activeStageIndex ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", idx === activeStageIndex ? "true" : "false");
      btn.innerHTML = `<span class="timeline-step-num">${stage.num}</span><span class="timeline-step-name">${stage.name}</span>`;
      btn.addEventListener("click", () => {
        activeStageIndex = idx;
        renderTimeline();
      });
      timelineTabs.appendChild(btn);
    });

    const active = stages[activeStageIndex] || stages[0];
    if (timelineDetailNum) timelineDetailNum.textContent = active.num;
    if (timelineDetailTime) timelineDetailTime.textContent = active.time;
    if (timelineDetailTitle) timelineDetailTitle.textContent = active.name;
    if (timelineDetailDesc) timelineDetailDesc.textContent = active.desc;
  }

  function renderEpisodes() {
    if (!episodesGrid || !window.EPISODES_DATA) return;
    const dict = window.I18N[currentLang];
    episodesGrid.innerHTML = "";

    const filtered = window.EPISODES_DATA.filter((ep) =>
      activeShiftFilter === "all" ? true : ep.shift === activeShiftFilter
    );

    filtered.forEach((ep) => {
      const data = ep[currentLang];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "episode-card has-photo";
      card.dataset.epId = String(ep.id);
      card.innerHTML = `
        <div class="episode-card-media">
          <img src="${ep.image}" alt="${data.title}" loading="lazy">
          <div class="ep-media-overlay">
            <span class="ep-num-badge">${dict.s07EpPrefix} ${ep.num}</span>
            <span class="ep-era-tag">${data.shiftLabel}</span>
          </div>
        </div>
        <div class="episode-card-body">
          <div>
            <h3 class="ep-title">${data.title}</h3>
            <div class="ep-subtitle">${data.subtitle}</div>
            <p class="ep-excerpt">${data.excerpt}</p>
          </div>
          <span class="ep-card-cta">
            <span>${dict.s07ReadMore}</span>
            <span aria-hidden="true">${currentLang === "ar" ? "←" : "→"}</span>
          </span>
        </div>
      `;
      card.addEventListener("click", () => openEpisodeModal(ep.id));
      episodesGrid.appendChild(card);
    });
  }

  function populateEpisodeModal(epId) {
    const ep = window.EPISODES_DATA.find((item) => item.id === epId);
    if (!ep) return;
    const data = ep[currentLang];
    const dict = window.I18N[currentLang];

    if (epModalBannerImg) {
      epModalBannerImg.src = ep.image;
      epModalBannerImg.alt = data.title;
    }
    if (epModalNum) epModalNum.textContent = `${dict.s07EpPrefix} ${ep.num} / 13`;
    if (epModalShift) epModalShift.textContent = data.shiftLabel;
    if (epModalTitle) epModalTitle.textContent = data.title;
    if (epModalSubtitle) epModalSubtitle.textContent = data.subtitle;
    if (epModalQuestion) epModalQuestion.textContent = data.question;
    if (epModalStory) epModalStory.textContent = data.story;
    if (epModalVision) epModalVision.textContent = data.vision;

    if (epModalSequence) {
      epModalSequence.innerHTML = "";
      data.sequence.forEach((step, idx) => {
        const li = document.createElement("li");
        li.className = "ep-sequence-item";
        li.innerHTML = `<span class="ep-sequence-idx">${idx + 1}</span><span>${step}</span>`;
        epModalSequence.appendChild(li);
      });
    }

    if (epModalPrevBtn) epModalPrevBtn.disabled = epId <= 1;
    if (epModalNextBtn) epModalNextBtn.disabled = epId >= window.EPISODES_DATA.length;
  }

  function openEpisodeModal(epId) {
    activeEpisodeId = epId;
    populateEpisodeModal(epId);
    epModalBackdrop?.classList.add("is-open");
    epModalBackdrop?.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    epModalCloseBtn?.focus();
  }

  function closeEpisodeModal() {
    activeEpisodeId = null;
    epModalBackdrop?.classList.remove("is-open");
    epModalBackdrop?.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initVideoPlayer() {
    const video = document.getElementById("showreelVideo");
    const overlay = document.getElementById("videoOverlayPlay");
    const overlayBtn = document.getElementById("videoOverlayBtn");
    const playToggle = document.getElementById("videoPlayToggle");
    const muteToggle = document.getElementById("videoMuteToggle");
    const fsToggle = document.getElementById("videoFsToggle");
    if (!video) return;

    function togglePlay() {
      if (video.paused || video.ended) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    overlayBtn?.addEventListener("click", togglePlay);
    playToggle?.addEventListener("click", togglePlay);

    video.addEventListener("play", () => overlay?.classList.add("is-hidden"));
    video.addEventListener("pause", () => {
      if (video.currentTime === 0 || video.ended) overlay?.classList.remove("is-hidden");
    });
    video.addEventListener("ended", () => overlay?.classList.remove("is-hidden"));
    muteToggle?.addEventListener("click", () => { video.muted = !video.muted; });
    fsToggle?.addEventListener("click", () => {
      if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });
  }

  function initScrollReveals() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  function init() {
    langBtn?.addEventListener("click", () => {
      applyLanguage(currentLang === "ar" ? "en" : "ar");
    });

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeShiftFilter = btn.getAttribute("data-ep-filter") || "all";
        filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderEpisodes();
      });
    });

    epModalCloseBtn?.addEventListener("click", closeEpisodeModal);
    epModalBackdrop?.addEventListener("click", (e) => {
      if (e.target === epModalBackdrop) closeEpisodeModal();
    });
    epModalPrevBtn?.addEventListener("click", () => {
      if (activeEpisodeId && activeEpisodeId > 1) openEpisodeModal(activeEpisodeId - 1);
    });
    epModalNextBtn?.addEventListener("click", () => {
      if (activeEpisodeId && activeEpisodeId < window.EPISODES_DATA.length) openEpisodeModal(activeEpisodeId + 1);
    });

    document.addEventListener("keydown", (e) => {
      if (activeEpisodeId === null) return;
      if (e.key === "Escape") closeEpisodeModal();
    });

    document.getElementById("startPresentationBtn")?.addEventListener("click", () => {
      window.PitchNav?.goToSection(1);
    });
    document.getElementById("exploreEpisodesBtn")?.addEventListener("click", () => {
      window.PitchNav?.goToSection(7);
    });
    document.getElementById("restartPresentationBtn")?.addEventListener("click", () => {
      window.PitchNav?.goToSection(0);
    });

    window.PitchNav?.init();
    window.PitchLightbox?.init();
    initVideoPlayer();
    initScrollReveals();
    applyLanguage("ar");
  }

  document.addEventListener("DOMContentLoaded", init);

  return { getLang, applyLanguage, openEpisodeModal };
})();
