/* ==========================================================================
   MOTION ENGINE: Luckywebs GSAP + ScrollTrigger + Lenis Architecture
   Muhammad Hurzuk Engineering Portfolio (2026)
   Strictly GPU-composited (transform, opacity, clip-path)
   ========================================================================== */

(function initPortfolioMotion() {
  if (typeof window === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const setStaticFinishedState = () => {
    document.querySelectorAll(".timeline-item").forEach((item) => {
      item.classList.add("is-active");
    });
    const fill = document.getElementById("timeline-fill");
    if (fill) {
      fill.style.transform = "scaleY(1)";
    }
  };

  const boot = () => {
    // Respect prefers-reduced-motion strictly: show finished static state
    if (prefersReducedMotion) {
      setStaticFinishedState();
      return;
    }

    const gsapLib = window.gsap;
    const ScrollTriggerLib = window.ScrollTrigger;
    const LenisLib = window.Lenis;

    if (!gsapLib || !ScrollTriggerLib) {
      setStaticFinishedState();
      return;
    }

    gsapLib.registerPlugin(ScrollTriggerLib);

    // ----------------------------------------------------------------------
    // 0. Lenis Smooth Scroll synced to GSAP Ticker & ScrollTrigger
    // ----------------------------------------------------------------------
    let lenis = null;
    if (typeof LenisLib === "function") {
      lenis = new LenisLib({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.0
      });

      lenis.on("scroll", ScrollTriggerLib.update);

      gsapLib.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsapLib.ticker.lagSmoothing(0);
    }

    // Smooth internal anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -20 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    // ----------------------------------------------------------------------
    // 1. Hero (100vh): Masked Headline Reveal + Hero Zoom on Scroll
    // ----------------------------------------------------------------------
    const heroLines = document.querySelectorAll(".hero-line");
    if (heroLines.length) {
      gsapLib.from(heroLines, {
        yPercent: 108,
        duration: 1.0,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform"
      });
    }

    const heroFadeItems = document.querySelectorAll(
      ".hero-kicker, .hero-lead, .hero-actions, .hero-dossier"
    );
    if (heroFadeItems.length) {
      gsapLib.from(heroFadeItems, {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        delay: 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity"
      });
    }

    const heroSection = document.querySelector(".hero");
    const heroBackdrop = document.querySelector(".hero-backdrop");
    if (heroSection && heroBackdrop) {
      gsapLib.fromTo(
        heroBackdrop,
        { scale: 1.08, opacity: 1 },
        {
          scale: 1.0,
          opacity: 0.12,
          ease: "none",
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            scrub: true
          }
        }
      );
    }

    // ----------------------------------------------------------------------
    // 2. Flagship Showcase: Expanding Image on Scroll (GPU clip-path + scale)
    // ----------------------------------------------------------------------
    const flagshipStage = document.querySelector(".flagship-expand-stage");
    const flagshipFrame = document.querySelector(".flagship-expand-frame");
    const flagshipImg = document.querySelector(".flagship-expand-img");

    if (flagshipStage && flagshipFrame && flagshipImg) {
      const mmFlagship = gsapLib.matchMedia();

      mmFlagship.add("(min-width: 768px)", () => {
        gsapLib.fromTo(
          flagshipFrame,
          { clipPath: "inset(0% 14% 0% 14% round 10px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 2px)",
            ease: "none",
            scrollTrigger: {
              trigger: flagshipStage,
              start: "top 86%",
              end: "top 24%",
              scrub: 0.85
            }
          }
        );

        gsapLib.fromTo(
          flagshipImg,
          { scale: 1.08 },
          {
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: flagshipStage,
              start: "top 86%",
              end: "bottom 30%",
              scrub: 0.85
            }
          }
        );
      });

      mmFlagship.add("(max-width: 767px)", () => {
        gsapLib.fromTo(
          flagshipImg,
          { scale: 1.06 },
          {
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: flagshipStage,
              start: "top 90%",
              end: "bottom 35%",
              scrub: 0.7
            }
          }
        );
      });
    }

    // ----------------------------------------------------------------------
    // 3. Featured Systems: Pinned Horizontal Scroll Gallery + Velocity Skew
    // ----------------------------------------------------------------------
    const pinWrap = document.querySelector(".systems-pin-wrap");
    const track = document.querySelector(".systems-track");
    const trackViewport = document.querySelector(".systems-track-viewport");
    const systemCards = gsapLib.utils.toArray(".system-card");

    if (pinWrap && track && trackViewport && systemCards.length) {
      const mmSystems = gsapLib.matchMedia();

      mmSystems.add("(min-width: 1024px)", () => {
        const getScrollDistance = () => {
          const viewportWidth = trackViewport.clientWidth;
          return Math.max(0, track.scrollWidth - viewportWidth);
        };

        const clampSkew = gsapLib.utils.clamp(-5, 5);
        const quickSkews = systemCards.map((card) =>
          gsapLib.quickTo(card, "skewX", { duration: 0.45, ease: "power3.out" })
        );

        let resetTimer = null;

        gsapLib.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: pinWrap,
            start: "top top",
            end: () => `+=${Math.max(400, getScrollDistance())}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const targetSkew = clampSkew(self.getVelocity() / -360);
              quickSkews.forEach((fn) => fn(targetSkew));

              if (resetTimer) clearTimeout(resetTimer);
              resetTimer = setTimeout(() => {
                quickSkews.forEach((fn) => fn(0));
              }, 110);
            },
            onLeave: () => quickSkews.forEach((fn) => fn(0)),
            onLeaveBack: () => quickSkews.forEach((fn) => fn(0))
          }
        });

        return () => {
          if (resetTimer) clearTimeout(resetTimer);
          gsapLib.set(systemCards, { clearProps: "transform" });
          gsapLib.set(track, { clearProps: "transform" });
        };
      });

      // Tablet & Mobile (< 1024px): clean staggered entrance near viewport
      mmSystems.add("(max-width: 1023px)", () => {
        systemCards.forEach((card) => {
          gsapLib.from(card, {
            y: 26,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              once: true
            }
          });
        });
      });
    }

    // ----------------------------------------------------------------------
    // 4. Experience & Education: Animated Process Timeline (#E8A85A scaleY)
    // ----------------------------------------------------------------------
    const timelineEl = document.getElementById("process-timeline");
    const timelineFill = document.getElementById("timeline-fill");
    const timelineItems = gsapLib.utils.toArray(".timeline-item");

    if (timelineEl && timelineFill) {
      gsapLib.fromTo(
        timelineFill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: timelineEl,
            start: "top 68%",
            end: "bottom 68%",
            scrub: true
          }
        }
      );

      timelineItems.forEach((item) => {
        ScrollTriggerLib.create({
          trigger: item,
          start: "top 68%",
          end: "bottom top",
          onEnter: () => item.classList.add("is-active"),
          onLeaveBack: () => item.classList.remove("is-active")
        });
      });
    }

    // ----------------------------------------------------------------------
    // 5. Repository Index Staggered Reveal + Desktop Magnetic Primary CTAs
    // ----------------------------------------------------------------------
    const archiveList = document.getElementById("archive-list");
    const archiveRows = gsapLib.utils.toArray(".archive-row");
    if (archiveList && archiveRows.length) {
      gsapLib.from(archiveRows, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.055,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: archiveList,
          start: "top 86%",
          once: true
        }
      });
    }

    // Magnetic CTA buttons strictly on fine-pointer desktop devices
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".btn-magnetic").forEach((btn) => {
        const moveX = gsapLib.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
        const moveY = gsapLib.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          const relX = (e.clientX - rect.left - rect.width / 2) * 0.24;
          const relY = (e.clientY - rect.top - rect.height / 2) * 0.24;
          moveX(gsapLib.utils.clamp(-10, 10, relX));
          moveY(gsapLib.utils.clamp(-8, 8, relY));
        });

        btn.addEventListener("mouseleave", () => {
          moveX(0);
          moveY(0);
        });
      });
    }

    // ----------------------------------------------------------------------
    // 6. Lazy Off-Screen Video Playback (IntersectionObserver)
    // ----------------------------------------------------------------------
    const lazyVideos = document.querySelectorAll("video[data-lazy-video]");
    if (lazyVideos.length && "IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const vid = entry.target;
            if (entry.isIntersecting) {
              if (vid.readyState === 0) {
                vid.load();
              }
              const playPromise = vid.play();
              if (playPromise && typeof playPromise.catch === "function") {
                playPromise.catch(() => {});
              }
            } else if (!vid.paused) {
              vid.pause();
            }
          });
        },
        { rootMargin: "240px 0px", threshold: 0.01 }
      );

      lazyVideos.forEach((vid) => videoObserver.observe(vid));
    }

    // Refresh measurements once media and fonts finish loading
    window.addEventListener("load", () => {
      ScrollTriggerLib.refresh();
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
