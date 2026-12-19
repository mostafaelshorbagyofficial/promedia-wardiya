/* ==========================================================================
   NAVIGATION, PROGRESS INDICATOR, INTERSECTION OBSERVER & FULLSCREEN
   Preserves 100% natural vertical & keyboard scrolling (no scroll-snap)
   ========================================================================== */

window.PitchNav = (function () {
  let sections = [];
  let currentIndex = 0;
  let drawerOpen = false;

  const topNav = document.getElementById("topNav");
  const progressBar = document.getElementById("navProgressBar");
  const counterCurrent = document.getElementById("counterCurrent");
  const counterTotal = document.getElementById("counterTotal");
  const currentLabel = document.getElementById("navCurrentLabel");
  const prevBtn = document.getElementById("navPrevBtn");
  const nextBtn = document.getElementById("navNextBtn");
  const menuBtn = document.getElementById("navMenuBtn");
  const drawer = document.getElementById("navDrawer");
  const drawerBackdrop = document.getElementById("navDrawerBackdrop");
  const drawerCloseBtn = document.getElementById("navDrawerCloseBtn");
  const drawerList = document.getElementById("navDrawerList");
  const fullscreenBtn = document.getElementById("navFullscreenBtn");

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function buildDrawer(lang) {
    if (!drawerList || !window.I18N || !window.I18N[lang]) return;
    const names = window.I18N[lang].sections;
    drawerList.innerHTML = "";
    sections.forEach((sec, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-drawer-link" + (idx === currentIndex ? " is-active" : "");
      btn.dataset.index = String(idx);
      btn.innerHTML = `<span class="nav-drawer-num">${pad(idx)}</span><span>${names[idx] || ""}</span>`;
      btn.addEventListener("click", () => {
        goToSection(idx);
        closeDrawer();
      });
      li.appendChild(btn);
      drawerList.appendChild(li);
    });
  }

  function updateUI(lang) {
    const activeLang = lang || window.PitchApp?.getLang?.() || "ar";
    const names = window.I18N[activeLang].sections;
    if (counterCurrent) counterCurrent.textContent = pad(currentIndex + 1);
    if (counterTotal) counterTotal.textContent = pad(sections.length);
    if (currentLabel) currentLabel.textContent = names[currentIndex] || "";

    if (drawerList) {
      drawerList.querySelectorAll(".nav-drawer-link").forEach((el, idx) => {
        el.classList.toggle("is-active", idx === currentIndex);
      });
    }
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex === sections.length - 1;
  }

  function goToSection(idx) {
    if (idx < 0 || idx >= sections.length) return;
    sections[idx].scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openDrawer() {
    drawerOpen = true;
    drawer?.classList.add("is-open");
    drawerBackdrop?.classList.add("is-open");
    drawer?.setAttribute("aria-hidden", "false");
    menuBtn?.setAttribute("aria-expanded", "true");
    drawerCloseBtn?.focus();
  }

  function closeDrawer() {
    drawerOpen = false;
    drawer?.classList.remove("is-open");
    drawerBackdrop?.classList.remove("is-open");
    drawer?.setAttribute("aria-hidden", "true");
    menuBtn?.setAttribute("aria-expanded", "false");
  }

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";
    if (topNav) topNav.classList.toggle("is-scrolled", scrollTop > 24);
  }

  function toggleFullscreen() {
    const doc = document;
    const el = doc.documentElement;
    if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } else {
      if (doc.exitFullscreen) {
        doc.exitFullscreen().catch(() => {});
      } else if (doc.webkitExitFullscreen) {
        doc.webkitExitFullscreen();
      }
    }
  }

  function updateFullscreenLabel() {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const lang = window.PitchApp?.getLang?.() || "ar";
    const dict = window.I18N[lang];
    const span = fullscreenBtn?.querySelector(".btn-label-desktop");
    if (span && dict) {
      span.textContent = isFs ? dict.navExitFullscreenBtn : dict.navFullscreenBtn;
    }
    if (fullscreenBtn && dict) {
      fullscreenBtn.setAttribute("aria-label", isFs ? dict.navExitFullscreenBtn : dict.navFullscreenBtn);
    }
  }

  function init() {
    sections = Array.from(document.querySelectorAll("section[data-section-index]"));
    buildDrawer("ar");
    updateUI("ar");
    updateProgress();

    // IntersectionObserver for active section detection
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          let bestEntry = null;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
                bestEntry = entry;
              }
            }
          });
          if (bestEntry) {
            const idx = Number(bestEntry.target.getAttribute("data-section-index"));
            if (!Number.isNaN(idx) && idx !== currentIndex) {
              currentIndex = idx;
              updateUI();
            }
          }
        },
        {
          rootMargin: "-25% 0px -45% 0px",
          threshold: [0.05, 0.2, 0.45, 0.7]
        }
      );
      sections.forEach((sec) => observer.observe(sec));
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    prevBtn?.addEventListener("click", () => goToSection(currentIndex - 1));
    nextBtn?.addEventListener("click", () => goToSection(currentIndex + 1));
    menuBtn?.addEventListener("click", () => (drawerOpen ? closeDrawer() : openDrawer()));
    drawerCloseBtn?.addEventListener("click", closeDrawer);
    drawerBackdrop?.addEventListener("click", closeDrawer);
    fullscreenBtn?.addEventListener("click", toggleFullscreen);

    document.addEventListener("fullscreenchange", updateFullscreenLabel);
    document.addEventListener("webkitfullscreenchange", updateFullscreenLabel);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawerOpen) {
        closeDrawer();
      }
    });
  }

  return {
    init,
    buildDrawer,
    updateUI,
    updateFullscreenLabel,
    goToSection
  };
})();
