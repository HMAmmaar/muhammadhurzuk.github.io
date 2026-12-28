/* ==========================================================================
   ARCHIVE FILTER CONTROLLER — Obsidian Documentary Preview (v19)
   ========================================================================== */

(function initArchiveFilter() {
  if (typeof window === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    const buttons = Array.from(document.querySelectorAll(".archive-controls .filter-btn[data-filter]"));
    const rows = Array.from(document.querySelectorAll("#archive-list .archive-row"));
    if (!buttons.length || !rows.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter || "all";
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

        const shown = [];
        rows.forEach((row) => {
          const matches = filter === "all" || row.dataset.category === filter;
          row.classList.toggle("is-hidden", !matches);
          if (matches) shown.push(row);
        });

        if (window.gsap && !prefersReducedMotion && shown.length) {
          window.gsap.fromTo(
            shown,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.34,
              stagger: 0.03,
              ease: "power2.out",
              clearProps: "transform,opacity"
            }
          );
        }

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
          window.ScrollTrigger.refresh();
        }
        window.__LENIS__?.resize?.();
      });
    });
  });
})();
