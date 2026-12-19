/* ==========================================================================
   ACCESSIBLE IMAGE LIGHTBOX
   ========================================================================== */

window.PitchLightbox = (function () {
  const backdrop = document.getElementById("lightboxBackdrop");
  const imgEl = document.getElementById("lightboxImg");
  const captionEl = document.getElementById("lightboxCaption");
  const closeBtn = document.getElementById("lightboxCloseBtn");
  let lastTrigger = null;

  function open(src, caption, trigger) {
    if (!backdrop || !imgEl) return;
    lastTrigger = trigger || null;
    imgEl.src = src;
    imgEl.alt = caption || "";
    if (captionEl) captionEl.textContent = caption || "";
    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  }

  function close() {
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  function init() {
    document.querySelectorAll("[data-lightbox-src]").forEach((el) => {
      el.addEventListener("click", () => {
        const lang = window.PitchApp?.getLang?.() || "ar";
        const src = el.getAttribute("data-lightbox-src");
        const captionKey = el.getAttribute("data-lightbox-caption-key");
        const caption = captionKey && window.I18N?.[lang]?.[captionKey]
          ? window.I18N[lang][captionKey]
          : el.getAttribute("data-lightbox-caption") || "";
        open(src, caption, el);
      });
    });

    closeBtn?.addEventListener("click", close);
    backdrop?.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop?.classList.contains("is-open")) {
        close();
      }
    });
  }

  return { init, open, close };
})();
