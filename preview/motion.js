/* ==========================================================================
   MOTION ENGINE: GSAP 3.15.0 + Flip + SplitText + DrawSVG + ScrambleText + Lenis
   Muhammad Hurzuk Engineering Portfolio (2026)
   GPU-composited (transform, opacity, clip-path) + reduced-motion safe
   ========================================================================== */

(function initPortfolioMotion() {
  if (typeof window === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const CHANNELS = ["#2D8CFF", "#F5C400", "#22D36B", "#FF3B30"];

  const setStaticFinishedState = () => {
    document.querySelectorAll(".timeline-item").forEach((item) => {
      item.classList.add("is-active");
    });
    const fill = document.getElementById("timeline-fill");
    if (fill) {
      fill.style.transform = "scaleY(1)";
    }
    document.querySelectorAll(".pcb-via, .hero-trace-via").forEach((via) => {
      via.style.opacity = "1";
    });
    document.querySelectorAll(".archive-row, .stack-col, .system-card").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });

    // Ensure static filtering still works under reduced motion
    const boardEl = document.getElementById("projects-board");
    const filterButtons = document.querySelectorAll("[data-board-filter]");
    const cards = Array.from(document.querySelectorAll("#projects-board .system-card"));
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.boardFilter || "all";
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        cards.forEach((card) => {
          const domains = (card.dataset.domain || "").split(/\s+/);
          const show = filter === "all" || domains.includes(filter);
          card.classList.toggle("is-hidden", !show);
          card.style.display = show ? "" : "none";
          if (!show) {
            card.classList.remove("is-expanded");
            card.setAttribute("aria-expanded", "false");
            const expandBtn = card.querySelector("[data-expand-toggle]");
            if (expandBtn) {
              expandBtn.textContent = "Expand +";
              expandBtn.setAttribute("aria-expanded", "false");
            }
          }
        });
        if (boardEl) {
          boardEl.classList.toggle("has-active", !!boardEl.querySelector(".system-card.is-expanded"));
        }
      });
    });

    cards.forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const willExpand = !card.classList.contains("is-expanded");
        cards.forEach((c) => {
          c.classList.remove("is-expanded");
          c.setAttribute("aria-expanded", "false");
          const btn = c.querySelector("[data-expand-toggle]");
          if (btn) {
            btn.textContent = "Expand +";
            btn.setAttribute("aria-expanded", "false");
          }
        });
        if (willExpand) {
          card.classList.add("is-expanded");
          card.setAttribute("aria-expanded", "true");
          const btn = card.querySelector("[data-expand-toggle]");
          if (btn) {
            btn.textContent = "Close −";
            btn.setAttribute("aria-expanded", "true");
          }
        }
        if (boardEl) {
          boardEl.classList.toggle("has-active", willExpand);
        }
      });
    });
  };

  /* Fallback character-by-character scramble if ScrambleTextPlugin is absent */
  const runFallbackScramble = (el, finalText, durationMs = 650, chars = "01ABCDEF#+-/.") => {
    if (!el) return;
    if (el.__scrambleTimer) {
      clearInterval(el.__scrambleTimer);
      el.__scrambleTimer = null;
    }
    const start = performance.now();
    const len = finalText.length;
    el.__scrambleTimer = setInterval(() => {
      const progress = Math.min(1, (performance.now() - start) / durationMs);
      const revealed = Math.floor(progress * len);
      let out = "";
      for (let i = 0; i < len; i++) {
        const ch = finalText[i];
        if (i < revealed || ch === " ") {
          out += ch;
        } else {
          out += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      el.textContent = out;
      if (progress >= 1) {
        clearInterval(el.__scrambleTimer);
        el.__scrambleTimer = null;
        el.textContent = finalText;
      }
    }, 30);
  };

  /* Manual span splitter fallback if SplitText is unavailable */
  const splitElementChars = (el, charClass) => {
    const text = el.textContent;
    if (!text) return [];
    const frag = document.createDocumentFragment();
    const chars = [];
    for (const ch of text) {
      const span = document.createElement("span");
      span.className = charClass;
      span.style.display = "inline-block";
      span.textContent = ch === " " ? "\u00A0" : ch;
      frag.appendChild(span);
      chars.push(span);
    }
    el.textContent = "";
    el.appendChild(frag);
    return chars;
  };

  const boot = () => {
    // Respect prefers-reduced-motion strictly: show finished static state
    if (prefersReducedMotion) {
      setStaticFinishedState();
      return;
    }

    const gsapLib = window.gsap;
    const ScrollTriggerLib = window.ScrollTrigger;
    const SplitTextLib = window.SplitText;
    const DrawSVGPluginLib = window.DrawSVGPlugin;
    const ScrambleTextPluginLib = window.ScrambleTextPlugin;
    const FlipLib = window.Flip;
    const LenisLib = window.Lenis;

    if (!gsapLib || !ScrollTriggerLib) {
      setStaticFinishedState();
      return;
    }

    const pluginsToRegister = [ScrollTriggerLib];
    if (SplitTextLib) pluginsToRegister.push(SplitTextLib);
    if (DrawSVGPluginLib) pluginsToRegister.push(DrawSVGPluginLib);
    if (ScrambleTextPluginLib) pluginsToRegister.push(ScrambleTextPluginLib);
    if (FlipLib) pluginsToRegister.push(FlipLib);
    gsapLib.registerPlugin(...pluginsToRegister);

    // Expose registration status for inspection
    window.__MOTION_PLUGINS__ = {
      gsap: gsapLib.version || "3.x",
      ScrollTrigger: !!ScrollTriggerLib,
      SplitText: !!SplitTextLib,
      DrawSVGPlugin: !!DrawSVGPluginLib,
      ScrambleTextPlugin: !!ScrambleTextPluginLib,
      Flip: !!FlipLib,
      Lenis: typeof LenisLib === "function"
    };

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
    window.__LENIS__ = lenis;

    // ----------------------------------------------------------------------
    // 0b. Continuous 4-Channel Scroll Progress Rail + Active Nav Tracking
    // ----------------------------------------------------------------------
    const scrollBar = document.getElementById("scroll-progress-bar");
    if (scrollBar) {
      gsapLib.fromTo(
        scrollBar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15
          }
        }
      );
    }

    const navLinks = gsapLib.utils.toArray('.nav-link[href^="#"]');
    navLinks.forEach((link) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      ScrollTriggerLib.create({
        trigger: target,
        start: "top 45%",
        end: "bottom 45%",
        toggleClass: { targets: link, className: "is-active" }
      });
    });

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
    // 1. Hero (100vh): Kinetic SplitText 3D Chars + Hover Wave + Trace Draw
    // ----------------------------------------------------------------------
    const heroHeading = document.getElementById("hero-heading");
    const heroMasks = document.querySelectorAll(".hero-line-mask");
    let heroChars = [];

    if (heroHeading) {
      const heroLines = heroHeading.querySelectorAll(".hero-line");
      heroLines.forEach((line) => {
        const em = line.querySelector("em");
        const targets = em ? [em] : [line];
        targets.forEach((t) => {
          if (SplitTextLib) {
            try {
              const split = SplitTextLib.create(t, { type: "chars", charsClass: "hero-char" });
              if (split.chars && split.chars.length) {
                heroChars.push(...split.chars);
                return;
              }
            } catch {
              // Fallback below
            }
          }
          heroChars.push(...splitElementChars(t, "hero-char"));
        });
      });
    }

    if (heroChars.length) {
      gsapLib.set(heroChars, {
        display: "inline-block",
        transformPerspective: 650,
        transformOrigin: "50% 85%"
      });

      const playHeroChars = () => {
        heroMasks.forEach((m) => {
          m.style.overflow = "hidden";
        });
        gsapLib.fromTo(
          heroChars,
          { yPercent: 105, rotationX: -68, opacity: 0 },
          {
            yPercent: 0,
            rotationX: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.022,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "opacity",
            onComplete: () => {
              heroMasks.forEach((m) => {
                m.style.overflow = "visible";
              });
            }
          }
        );
      };
      playHeroChars();

      // Replay hero name wave on click or scrolling back up to hero
      heroHeading.style.cursor = "pointer";
      heroHeading.setAttribute("title", "Click to replay");
      heroHeading.addEventListener("click", () => {
        playHeroChars();
        if (typeof window.__REPLAY_HERO_TRACE__ === "function") {
          window.__REPLAY_HERO_TRACE__();
        }
      });

      // Interactive pointer-proximity letter wave (fine pointer desktop only)
      if (finePointer && heroHeading) {
        const baseColors = heroChars.map((ch) => getComputedStyle(ch).color);
        const charLiftY = heroChars.map((ch) =>
          gsapLib.quickTo(ch, "y", { duration: 0.28, ease: "power3.out" })
        );
        const charRot = heroChars.map((ch) =>
          gsapLib.quickTo(ch, "rotation", { duration: 0.3, ease: "power3.out" })
        );

        const activeTints = heroChars.map(() => false);
        const radius = 128;

        heroHeading.addEventListener("pointermove", (e) => {
          heroChars.forEach((ch, idx) => {
            const rect = ch.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.hypot(e.clientX - cx, e.clientY - cy);

            if (dist < radius) {
              const t = 1 - dist / radius;
              const eased = t * t * (3 - 2 * t);
              charLiftY[idx](-9 * eased);
              charRot[idx]((e.clientX - cx) * -0.028 * eased);
              if (!activeTints[idx] && t > 0.22) {
                activeTints[idx] = true;
                gsapLib.to(ch, {
                  color: CHANNELS[idx % CHANNELS.length],
                  duration: 0.16,
                  overwrite: "auto"
                });
              }
            } else {
              charLiftY[idx](0);
              charRot[idx](0);
              if (activeTints[idx]) {
                activeTints[idx] = false;
                gsapLib.to(ch, {
                  color: baseColors[idx],
                  duration: 0.35,
                  overwrite: "auto"
                });
              }
            }
          });
        });

        heroHeading.addEventListener("pointerleave", () => {
          heroChars.forEach((ch, idx) => {
            charLiftY[idx](0);
            charRot[idx](0);
            if (activeTints[idx]) {
              activeTints[idx] = false;
              gsapLib.to(ch, {
                color: baseColors[idx],
                duration: 0.42,
                ease: "power2.out",
                overwrite: "auto"
              });
            }
          });
        });
      }
    }

    // 4-channel hero accent SVG trace drawn immediately on load
    const heroTrace = document.querySelector(".hero-trace-svg");
    if (heroTrace) {
      const tracePaths = heroTrace.querySelectorAll(".hero-trace-path");
      const traceVias = heroTrace.querySelectorAll(".hero-trace-via");
      if (tracePaths.length) {
        const playHeroTrace = (delay = 0.25) => {
          if (DrawSVGPluginLib) {
            gsapLib.set(tracePaths, { drawSVG: "0% 0%" });
          } else {
            tracePaths.forEach((p) => {
              const len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 600;
              p.style.strokeDasharray = `${len}`;
              p.style.strokeDashoffset = `${len}`;
            });
          }
          gsapLib.set(traceVias, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });

          const heroTl = gsapLib.timeline({ delay });
          if (DrawSVGPluginLib) {
            heroTl.to(tracePaths, {
              drawSVG: "0% 100%",
              duration: 0.85,
              stagger: 0.07,
              ease: "power2.inOut"
            });
          } else {
            heroTl.to(tracePaths, {
              strokeDashoffset: 0,
              duration: 0.85,
              stagger: 0.07,
              ease: "power2.inOut"
            });
          }
          if (traceVias.length) {
            heroTl.to(
              traceVias,
              {
                opacity: 1,
                scale: 1,
                duration: 0.3,
                stagger: 0.05,
                ease: "back.out(2.2)"
              },
              "-=0.4"
            );
          }
        };
        window.__REPLAY_HERO_TRACE__ = () => playHeroTrace(0);
        playHeroTrace(0.32);
      }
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
        delay: 0.24,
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

      // Replay hero name & trace entrance whenever returning to the top
      if (heroChars.length) {
        ScrollTriggerLib.create({
          trigger: heroSection,
          start: "top 65%",
          end: "bottom 20%",
          onEnterBack: () => {
            heroMasks.forEach((m) => { m.style.overflow = "hidden"; });
            gsapLib.fromTo(
              heroChars,
              { yPercent: 105, rotationX: -68, opacity: 0 },
              {
                yPercent: 0,
                rotationX: 0,
                opacity: 1,
                duration: 0.65,
                stagger: 0.018,
                ease: "power3.out",
                overwrite: "auto",
                clearProps: "opacity",
                onComplete: () => {
                  heroMasks.forEach((m) => { m.style.overflow = "visible"; });
                }
              }
            );
            if (typeof window.__REPLAY_HERO_TRACE__ === "function") {
              window.__REPLAY_HERO_TRACE__();
            }
          }
        });
      }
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
          flagshipFrame,
          { clipPath: "inset(0% 5% 0% 5% round 6px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 2px)",
            ease: "none",
            scrollTrigger: {
              trigger: flagshipStage,
              start: "top 92%",
              end: "top 38%",
              scrub: 0.65
            }
          }
        );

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

    // Smooth open reveal for flagship Engineering Notes drawer
    const engNotes = document.querySelector(".eng-notes");
    if (engNotes) {
      engNotes.addEventListener("toggle", () => {
        if (engNotes.open) {
          const grid = engNotes.querySelector(".eng-notes-grid");
          if (grid) {
            gsapLib.fromTo(
              grid,
              { opacity: 0, y: -8 },
              { opacity: 1, y: 0, duration: 0.34, ease: "power2.out", clearProps: "transform,opacity" }
            );
          }
        }
        ScrollTriggerLib.refresh();
        if (lenis) lenis.resize();
      });
    }

    // ----------------------------------------------------------------------
    // 3. Interactive 2D Project Board: GSAP Flip Filtering + Click-to-Expand
    // ----------------------------------------------------------------------
    const board = document.getElementById("projects-board");
    const boardFilterBtns = document.querySelectorAll("[data-board-filter]");
    const systemCards = board ? gsapLib.utils.toArray(".system-card", board) : [];

    if (board && systemCards.length) {
      let currentFilter = "all";

      const setCardExpandedUI = (card, expanded) => {
        card.classList.toggle("is-expanded", expanded);
        card.setAttribute("aria-expanded", String(expanded));
        const toggleBtn = card.querySelector("[data-expand-toggle]");
        if (toggleBtn) {
          toggleBtn.textContent = expanded ? "Close −" : "Expand +";
          toggleBtn.setAttribute("aria-expanded", String(expanded));
        }
      };

      const ensureCardVideoPlaying = (card) => {
        const vid = card.querySelector("video");
        if (!vid) return;
        if (vid.readyState === 0) vid.load();
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };

      // Replayable staggered entrance on scroll
      gsapLib.set(systemCards, { opacity: 0, y: 24 });
      ScrollTriggerLib.batch(systemCards, {
        start: "top 92%",
        end: "bottom 6%",
        onEnter: (batch) => {
          const visible = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (!visible.length) return;
          gsapLib.to(visible, {
            opacity: 1,
            y: 0,
            duration: 0.56,
            stagger: 0.06,
            ease: "power3.out",
            overwrite: "auto"
          });
        },
        onEnterBack: (batch) => {
          const visible = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (!visible.length) return;
          gsapLib.to(visible, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.05,
            ease: "power3.out",
            overwrite: "auto"
          });
        },
        onLeave: (batch) => {
          const visible = batch.filter((el) => !el.classList.contains("is-hidden") && !el.classList.contains("is-expanded"));
          if (visible.length) gsapLib.set(visible, { opacity: 0, y: -16 });
        },
        onLeaveBack: (batch) => {
          const visible = batch.filter((el) => !el.classList.contains("is-hidden") && !el.classList.contains("is-expanded"));
          if (visible.length) gsapLib.set(visible, { opacity: 0, y: 20 });
        }
      });

      // Flip domain filter switching
      boardFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextFilter = btn.dataset.boardFilter || "all";
          if (nextFilter === currentFilter) return;
          currentFilter = nextFilter;

          boardFilterBtns.forEach((b) =>
            b.setAttribute("aria-pressed", String(b === btn))
          );

          // Reset active tilt/proximity transforms so Flip measures clean rects
          gsapLib.set(systemCards, { rotationX: 0, rotationY: 0, scaleX: 1, scaleY: 1 });
          const state = FlipLib ? FlipLib.getState(systemCards) : null;

          systemCards.forEach((card) => {
            const domains = (card.dataset.domain || "").split(/\s+/);
            const matches = nextFilter === "all" || domains.includes(nextFilter);
            if (!matches && card.classList.contains("is-expanded")) {
              setCardExpandedUI(card, false);
            }
            card.classList.toggle("is-hidden", !matches);
            card.style.display = matches ? "" : "none";
            if (matches) {
              ensureCardVideoPlaying(card);
            }
          });
          board.classList.toggle("has-active", !!board.querySelector(".system-card.is-expanded:not(.is-hidden)"));

          if (FlipLib && state) {
            FlipLib.from(state, {
              duration: 0.56,
              ease: "power3.inOut",
              absolute: ".system-card",
              scale: true,
              stagger: 0.03,
              prune: true,
              onEnter: (els) =>
                gsapLib.fromTo(
                  els,
                  { opacity: 0, scale: 0.92 },
                  { opacity: 1, scale: 1, duration: 0.4, ease: "power2.out" }
                ),
              onLeave: (els) =>
                gsapLib.to(els, { opacity: 0, scale: 0.92, duration: 0.25 }),
              onComplete: () => {
                systemCards.forEach((c) => {
                  if (!c.classList.contains("is-hidden")) {
                    gsapLib.set(c, { clearProps: "opacity" });
                  }
                });
                ScrollTriggerLib.refresh();
                if (lenis) lenis.resize();
              }
            });
          } else {
            ScrollTriggerLib.refresh();
            if (lenis) lenis.resize();
          }
        });
      });

      // Click-to-focus Flip grow/shrink (swaps cleanly when clicking another)
      const toggleExpandCard = (card) => {
        const visibleCards = systemCards.filter((c) => !c.classList.contains("is-hidden"));
        const willExpand = !card.classList.contains("is-expanded");

        // Clear tilt & proximity scale before measuring Flip state
        gsapLib.set(visibleCards, { rotationX: 0, rotationY: 0, scaleX: 1, scaleY: 1 });
        const flipTargets = [
          ...visibleCards,
          ...visibleCards.map((c) => c.querySelector(".system-media-frame")).filter(Boolean)
        ];
        const state = FlipLib ? FlipLib.getState(flipTargets, { props: "opacity" }) : null;

        visibleCards.forEach((c) => {
          setCardExpandedUI(c, c === card ? willExpand : false);
        });
        board.classList.toggle("has-active", willExpand);

        if (willExpand) {
          ensureCardVideoPlaying(card);
        }

        if (FlipLib && state) {
          FlipLib.from(state, {
            duration: 0.62,
            ease: "power3.inOut",
            absolute: ".system-card",
            nested: true,
            scale: true,
            prune: true,
            onComplete: () => {
              ScrollTriggerLib.refresh();
              if (lenis) lenis.resize();
            }
          });
        } else {
          ScrollTriggerLib.refresh();
          if (lenis) lenis.resize();
        }

        if (willExpand) {
          const stackPills = card.querySelectorAll(".system-card-stack .spec-pill");
          if (stackPills.length) {
            gsapLib.fromTo(
              stackPills,
              { opacity: 0, y: 6 },
              {
                opacity: 1,
                y: 0,
                duration: 0.28,
                delay: 0.16,
                stagger: 0.03,
                ease: "power2.out",
                clearProps: "transform,opacity"
              }
            );
          }

          requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            if (rect.top < 84 || rect.top > window.innerHeight * 0.72) {
              if (lenis) {
                lenis.scrollTo(card, { offset: -96, duration: 0.55 });
              } else {
                card.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }
            }
          });
        }
      };

      systemCards.forEach((card) => {
        if (finePointer) {
          card.addEventListener("pointerenter", () => ensureCardVideoPlaying(card));
        }

        card.addEventListener("click", (e) => {
          // Never hijack direct repository links
          if (e.target.closest("a")) return;
          toggleExpandCard(card);
        });

        card.addEventListener("keydown", (e) => {
          if (e.target.closest("a")) return;
          if (e.key === "Enter" || e.key === " ") {
            if (e.target.closest("button")) return;
            e.preventDefault();
            toggleExpandCard(card);
          }
        });
      });

      window.__PROJECT_BOARD__ = {
        getFilter: () => currentFilter,
        getVisibleCount: () => systemCards.filter((c) => !c.classList.contains("is-hidden")).length,
        getExpandedCard: () => board.querySelector(".system-card.is-expanded")
      };
    }

    // ----------------------------------------------------------------------
    // 4. Experience & Education: Animated Process Timeline (scaleY + nodes)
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
        gsapLib.set(item, { opacity: 0.38, x: 18 });
        ScrollTriggerLib.create({
          trigger: item,
          start: "top 72%",
          end: "bottom top",
          onEnter: () => {
            item.classList.add("is-active");
            gsapLib.to(item, { opacity: 1, x: 0, duration: 0.52, ease: "power3.out", overwrite: "auto" });
          },
          onLeaveBack: () => {
            item.classList.remove("is-active");
            gsapLib.to(item, { opacity: 0.38, x: 18, duration: 0.36, ease: "power2.out", overwrite: "auto" });
          }
        });
      });
    }

    // ----------------------------------------------------------------------
    // 5. SplitText Rolling Text on Hover
    // ----------------------------------------------------------------------
    const initRollingText = () => {
      document.querySelectorAll("[data-rolling-text]").forEach((host) => {
        if (host.dataset.rollingReady === "true") return;
        const target = host.querySelector(".rolling-target") || host;
        if (target === host && host.children.length > 0) return;

        const rawText = target.textContent.trim();
        if (!rawText) return;

        host.dataset.rollingReady = "true";

        const wrap = document.createElement("span");
        wrap.className = "rolling-wrap";
        wrap.setAttribute("aria-label", rawText);

        const primary = document.createElement("span");
        primary.className = "rolling-line rolling-primary";
        primary.textContent = rawText;

        const clone = document.createElement("span");
        clone.className = "rolling-line rolling-clone";
        clone.setAttribute("aria-hidden", "true");
        clone.textContent = rawText;

        wrap.appendChild(primary);
        wrap.appendChild(clone);

        target.textContent = "";
        target.appendChild(wrap);

        wrap.style.position = "relative";
        wrap.style.display = "inline-flex";
        wrap.style.overflow = "hidden";
        wrap.style.lineHeight = "1.15";
        wrap.style.verticalAlign = "bottom";
        primary.style.display = "inline-block";
        clone.style.position = "absolute";
        clone.style.left = "0";
        clone.style.top = "100%";
        clone.style.display = "inline-block";
        clone.style.width = "100%";

        let primaryChars = [primary];
        let cloneChars = [clone];

        if (SplitTextLib) {
          try {
            const s1 = SplitTextLib.create(primary, { type: "chars" });
            const s2 = SplitTextLib.create(clone, { type: "chars" });
            if (s1.chars.length && s1.chars.length === s2.chars.length) {
              primaryChars = s1.chars;
              cloneChars = s2.chars;
            }
          } catch {
            // Fallback to line-level roll if SplitText rejects element
          }
        }

        const rollIn = () => {
          gsapLib.to(primaryChars, {
            yPercent: -100,
            duration: 0.36,
            stagger: 0.016,
            ease: "power3.out",
            overwrite: "auto"
          });
          gsapLib.to(cloneChars, {
            yPercent: -100,
            duration: 0.36,
            stagger: 0.016,
            ease: "power3.out",
            overwrite: "auto"
          });
        };

        const rollOut = () => {
          gsapLib.to(primaryChars, {
            yPercent: 0,
            duration: 0.32,
            stagger: 0.012,
            ease: "power2.out",
            overwrite: "auto"
          });
          gsapLib.to(cloneChars, {
            yPercent: 0,
            duration: 0.32,
            stagger: 0.012,
            ease: "power2.out",
            overwrite: "auto"
          });
        };

        host.addEventListener("pointerenter", rollIn);
        host.addEventListener("pointerleave", rollOut);
        host.addEventListener("focus", rollIn);
        host.addEventListener("blur", rollOut);
      });
    };
    initRollingText();

    // ----------------------------------------------------------------------
    // 6. Button FX: Directional Sweep + Magnetic Pull + Detent + Micro-Ring
    // ----------------------------------------------------------------------
    let rippleChannelIdx = 0;

    const getEntryVector = (rect, x, y) => {
      const dx = x - (rect.left + rect.width / 2);
      const dy = y - (rect.top + rect.height / 2);
      const nx = dx / (rect.width / 2 || 1);
      const ny = dy / (rect.height / 2 || 1);
      if (Math.abs(nx) >= Math.abs(ny)) {
        return { xPercent: nx < 0 ? -105 : 105, yPercent: 0 };
      }
      return { xPercent: 0, yPercent: ny < 0 ? -105 : 105 };
    };

    document.querySelectorAll(".btn").forEach((btn) => {
      // Ensure .btn-sweep and .btn-content exist even for dynamically added buttons
      let sweep = btn.querySelector(".btn-sweep");
      if (!sweep) {
        sweep = document.createElement("span");
        sweep.className = "btn-sweep";
        sweep.setAttribute("aria-hidden", "true");
        btn.prepend(sweep);
      }

      let content = btn.querySelector(".btn-content");
      if (!content) {
        content = document.createElement("span");
        content.className = "btn-content";
        while (sweep.nextSibling) {
          content.appendChild(sweep.nextSibling);
        }
        btn.appendChild(content);
      }

      gsapLib.set(sweep, { xPercent: -105, yPercent: 0, opacity: 0 });

      if (finePointer) {
        btn.addEventListener("pointerenter", (e) => {
          const entry = getEntryVector(btn.getBoundingClientRect(), e.clientX, e.clientY);
          gsapLib.fromTo(
            sweep,
            { xPercent: entry.xPercent, yPercent: entry.yPercent, opacity: 1 },
            { xPercent: 0, yPercent: 0, opacity: 1, duration: 0.34, ease: "power2.out", overwrite: "auto" }
          );
        });

        btn.addEventListener("pointerleave", (e) => {
          const exit = getEntryVector(btn.getBoundingClientRect(), e.clientX, e.clientY);
          gsapLib.to(sweep, {
            xPercent: exit.xPercent,
            yPercent: exit.yPercent,
            opacity: 0,
            duration: 0.3,
            ease: "power2.in",
            overwrite: "auto"
          });
        });
      }

      // Tactile click detent (scaleX/scaleY 0.96 -> 1)
      const detentSX = gsapLib.quickTo(btn, "scaleX", { duration: 0.14, ease: "power2.out" });
      const detentSY = gsapLib.quickTo(btn, "scaleY", { duration: 0.14, ease: "power2.out" });

      btn.addEventListener("pointerdown", () => {
        detentSX(0.96);
        detentSY(0.96);
      });

      const releaseDetent = () => {
        gsapLib.to(btn, {
          scaleX: 1,
          scaleY: 1,
          duration: 0.38,
          ease: "elastic.out(1, 0.45)",
          overwrite: "auto"
        });
      };
      btn.addEventListener("pointerup", releaseDetent);
      btn.addEventListener("pointerleave", releaseDetent);
      btn.addEventListener("pointercancel", releaseDetent);

      // Expanding 4-channel micro-ring pulse
      btn.addEventListener("click", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
        const color = CHANNELS[rippleChannelIdx % CHANNELS.length];
        rippleChannelIdx += 1;

        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.setAttribute("aria-hidden", "true");
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.borderColor = color;
        ripple.style.pointerEvents = "none";
        btn.appendChild(ripple);

        gsapLib.fromTo(
          ripple,
          { xPercent: -50, yPercent: -50, scale: 0, opacity: 0.85 },
          {
            xPercent: -50,
            yPercent: -50,
            scale: 2.8,
            opacity: 0,
            duration: 0.56,
            ease: "power2.out",
            onComplete: () => ripple.remove()
          }
        );
      });

      // Magnetic pull on .btn-magnetic (fine pointer only)
      if (finePointer && btn.classList.contains("btn-magnetic")) {
        const moveX = gsapLib.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
        const moveY = gsapLib.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
        const innerX = gsapLib.quickTo(content, "x", { duration: 0.35, ease: "power3.out" });
        const innerY = gsapLib.quickTo(content, "y", { duration: 0.35, ease: "power3.out" });

        btn.addEventListener("pointermove", (e) => {
          const rect = btn.getBoundingClientRect();
          const cx = gsapLib.utils.clamp(-10, 10, (e.clientX - rect.left - rect.width / 2) * 0.24);
          const cy = gsapLib.utils.clamp(-8, 8, (e.clientY - rect.top - rect.height / 2) * 0.24);
          moveX(cx);
          moveY(cy);
          innerX(cx * 0.4);
          innerY(cy * 0.4);
        });

        btn.addEventListener("pointerleave", () => {
          gsapLib.to(btn, {
            x: 0,
            y: 0,
            duration: 0.55,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto"
          });
          gsapLib.to(content, {
            x: 0,
            y: 0,
            duration: 0.55,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto"
          });
        });
      }
    });

    // ----------------------------------------------------------------------
    // 7. Scrubbed DrawSVG Scroll-Triggered PCB Trace Reveals
    // ----------------------------------------------------------------------
    document.querySelectorAll(".pcb-trace-divider").forEach((divider) => {
      const paths = divider.querySelectorAll(".pcb-trace-path");
      const vias = divider.querySelectorAll(".pcb-via");
      if (!paths.length) return;

      if (DrawSVGPluginLib) {
        gsapLib.set(paths, { drawSVG: "0% 0%" });
      } else {
        paths.forEach((p) => {
          const len = typeof p.getTotalLength === "function" ? p.getTotalLength() : 1600;
          p.style.strokeDasharray = `${len}`;
          p.style.strokeDashoffset = `${len}`;
        });
      }
      gsapLib.set(vias, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });

      const tl = gsapLib.timeline({
        scrollTrigger: {
          trigger: divider,
          start: "top 95%",
          end: "top 30%",
          scrub: 0.55
        }
      });

      if (DrawSVGPluginLib) {
        tl.to(paths, {
          drawSVG: "0% 100%",
          duration: 1,
          stagger: 0.08,
          ease: "none"
        });
      } else {
        tl.to(paths, {
          strokeDashoffset: 0,
          duration: 1,
          stagger: 0.08,
          ease: "none"
        });
      }

      if (vias.length) {
        tl.to(
          vias,
          {
            opacity: 1,
            scale: 1,
            duration: 0.25,
            stagger: 0.05,
            ease: "back.out(2.2)"
          },
          "-=0.25"
        );
      }
    });

    // ----------------------------------------------------------------------
    // 7b. Masked SplitText Section Headings + Scrubbed Reading Highlight
    // ----------------------------------------------------------------------
    document.querySelectorAll(".section-title, .footer-headline").forEach((heading) => {
      if (!SplitTextLib) return;
      try {
        const split = SplitTextLib.create(heading, {
          type: "words",
          wordsClass: "split-word"
        });
        if (!split.words || !split.words.length) return;
        split.words.forEach((w) => {
          if (w.parentElement && w.parentElement.classList.contains("split-word-mask")) return;
          const mask = document.createElement("span");
          mask.className = "split-word-mask";
          w.parentNode.insertBefore(mask, w);
          mask.appendChild(w);
        });
        gsapLib.fromTo(
          split.words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.04,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 88%",
              toggleActions: "play none none reverse"
            }
          }
        );
      } catch {
        // Keep heading visible if SplitText rejects nested markup
      }
    });

    document.querySelectorAll(".flagship-summary, .timeline-aside-note").forEach((para) => {
      if (!SplitTextLib) return;
      try {
        const split = SplitTextLib.create(para, {
          type: "words",
          wordsClass: "read-word"
        });
        if (!split.words || !split.words.length) return;
        gsapLib.fromTo(
          split.words,
          { opacity: 0.26 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: para,
              start: "top 88%",
              end: "top 46%",
              scrub: 0.45
            }
          }
        );
      } catch {
        // Keep copy readable if SplitText fails
      }
    });

    // ----------------------------------------------------------------------
    // 7c. Velocity Skew + Subtle Desktop Scrubbed Parallax Depth
    // ----------------------------------------------------------------------
    const skewTargets = gsapLib.utils.toArray(".flagship-expand-frame, .timeline-list, .stack-grid");
    if (skewTargets.length) {
      const skewSetters = skewTargets.map((el) =>
        gsapLib.quickTo(el, "skewY", { duration: 0.4, ease: "power3.out" })
      );
      let skewResetTimer = null;
      ScrollTriggerLib.create({
        onUpdate: (self) => {
          const skew = gsapLib.utils.clamp(-2.4, 2.4, self.getVelocity() / -520);
          skewSetters.forEach((fn) => fn(skew));
          if (skewResetTimer) clearTimeout(skewResetTimer);
          skewResetTimer = setTimeout(() => {
            skewSetters.forEach((fn) => fn(0));
          }, 120);
        }
      });
    }

    const mmDepth = gsapLib.matchMedia();
    mmDepth.add("(min-width: 1024px)", () => {
      const parallaxSpecs = [
        { sel: ".hero-dossier", from: 0, to: -26, trigger: ".hero", start: "top top", end: "bottom top" },
        { sel: ".flagship-metrics-panel", from: 24, to: -18, trigger: ".flagship-details-grid", start: "top 90%", end: "bottom 20%" },
        { sel: ".timeline-aside", from: 14, to: -14, trigger: "#timeline", start: "top 85%", end: "bottom 25%" }
      ];
      parallaxSpecs.forEach(({ sel, from, to, trigger, start, end }) => {
        const el = document.querySelector(sel);
        const trig = document.querySelector(trigger);
        if (!el || !trig) return;
        gsapLib.fromTo(
          el,
          { y: from },
          {
            y: to,
            ease: "none",
            scrollTrigger: { trigger: trig, start, end, scrub: 0.5 }
          }
        );
      });
    });

    // ----------------------------------------------------------------------
    // 8. Proximity Scale Grid + 3D Cursor Tilt (±5deg)
    // ----------------------------------------------------------------------
    if (finePointer) {
      const setupTilt = (cards, maxTilt = 5) => {
        cards.forEach((card) => {
          gsapLib.set(card, { transformPerspective: 900, transformStyle: "preserve-3d" });
          const rx = gsapLib.quickTo(card, "rotationX", { duration: 0.35, ease: "power3.out" });
          const ry = gsapLib.quickTo(card, "rotationY", { duration: 0.35, ease: "power3.out" });

          card.addEventListener("pointermove", (e) => {
            if (card.classList.contains("is-expanded")) {
              rx(0);
              ry(0);
              return;
            }
            const rect = card.getBoundingClientRect();
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            ry(gsapLib.utils.clamp(-maxTilt, maxTilt, nx * maxTilt * 2));
            rx(gsapLib.utils.clamp(-maxTilt, maxTilt, -ny * maxTilt * 2));
          });

          card.addEventListener("pointerleave", () => {
            rx(0);
            ry(0);
          });
        });
      };

      const tiltTargets = gsapLib.utils.toArray(".system-card, .stack-col");
      setupTilt(tiltTargets, 5);

      const setupProximityScale = (gridSelector, itemSelector, maxScale = 1.028) => {
        const grid = document.querySelector(gridSelector);
        if (!grid) return;
        const items = gsapLib.utils.toArray(itemSelector, grid);
        if (!items.length) return;

        const scalers = items.map((el) => ({
          sx: gsapLib.quickTo(el, "scaleX", { duration: 0.32, ease: "power3.out" }),
          sy: gsapLib.quickTo(el, "scaleY", { duration: 0.32, ease: "power3.out" })
        }));

        grid.addEventListener("pointermove", (e) => {
          const radius = 340;
          items.forEach((el, idx) => {
            if (el.classList.contains("is-hidden") || el.classList.contains("is-expanded")) {
              scalers[idx].sx(1);
              scalers[idx].sy(1);
              return;
            }
            const r = el.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const d = Math.hypot(e.clientX - cx, e.clientY - cy);
            const t = Math.max(0, 1 - d / radius);
            const s = 1 + t * (maxScale - 1);
            scalers[idx].sx(s);
            scalers[idx].sy(s);
          });
        });

        grid.addEventListener("pointerleave", () => {
          scalers.forEach(({ sx, sy }) => {
            sx(1);
            sy(1);
          });
        });
      };

      setupProximityScale(".stack-grid", ".stack-col", 1.028);
      setupProximityScale(".projects-board", ".system-card", 1.016);

      // MacOS dock-style proximity scale on filter bars
      const setupFilterDock = (barSelector) => {
        const bar = document.querySelector(barSelector);
        if (!bar) return;
        const btns = gsapLib.utils.toArray(".filter-btn", bar);
        if (!btns.length) return;
        const scalers = btns.map((el) => ({
          sx: gsapLib.quickTo(el, "scaleX", { duration: 0.24, ease: "power3.out" }),
          sy: gsapLib.quickTo(el, "scaleY", { duration: 0.24, ease: "power3.out" })
        }));
        bar.addEventListener("pointermove", (e) => {
          btns.forEach((el, idx) => {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const t = Math.max(0, 1 - d / 140);
            const s = 1 + t * 0.07;
            scalers[idx].sx(s);
            scalers[idx].sy(s);
          });
        });
        bar.addEventListener("pointerleave", () => {
          scalers.forEach(({ sx, sy }) => {
            sx(1);
            sy(1);
          });
        });
      };
      setupFilterDock(".projects-board-controls");
      setupFilterDock(".archive-controls");

      // Cursor-tracking live media preview for #archive-list (desktop fine pointer)
      const previewEl = document.getElementById("archive-cursor-preview");
      const archiveListEl = document.getElementById("archive-list");
      const repoIndex = window.PORTFOLIO_DATA?.REPOSITORY_INDEX || [];
      if (previewEl && archiveListEl && repoIndex.length && window.matchMedia("(min-width: 960px)").matches) {
        const repoByKey = Object.fromEntries(repoIndex.map((r) => [r.key, r]));
        const channelMap = {
          blue: "#2D8CFF",
          yellow: "#F5C400",
          green: "#22D36B",
          red: "#FF3B30"
        };
        const moveX = gsapLib.quickTo(previewEl, "x", { duration: 0.28, ease: "power3.out" });
        const moveY = gsapLib.quickTo(previewEl, "y", { duration: 0.28, ease: "power3.out" });
        const tiltRot = gsapLib.quickTo(previewEl, "rotation", { duration: 0.35, ease: "power3.out" });
        let lastX = 0;
        let currentKey = null;

        const hidePreview = () => {
          currentKey = null;
          const v = previewEl.querySelector("video");
          if (v) v.pause();
          gsapLib.to(previewEl, {
            autoAlpha: 0,
            scale: 0.88,
            duration: 0.2,
            ease: "power2.in",
            overwrite: "auto"
          });
        };

        archiveListEl.addEventListener("pointermove", (e) => {
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          moveX(e.clientX + 20);
          moveY(e.clientY - 78);
          tiltRot(gsapLib.utils.clamp(-7, 7, dx * 0.14));
        });

        archiveListEl.addEventListener("pointerleave", hidePreview);

        archiveListEl.querySelectorAll(".archive-row[data-repo-key]").forEach((row) => {
          row.addEventListener("pointerenter", (e) => {
            const key = row.dataset.repoKey;
            const repo = repoByKey[key];
            if (!repo) return;
            if (currentKey !== key) {
              currentKey = key;
              const accent = channelMap[repo.channel] || "#F5C400";
              previewEl.style.setProperty("--preview-accent", accent);
              const mediaHtml = repo.media
                ? repo.media.type === "video"
                  ? `<div class="archive-cursor-preview-media"><video src="${repo.media.src}"${repo.media.poster ? ` poster="${repo.media.poster}"` : ""} autoplay muted loop playsinline preload="metadata"></video></div>`
                  : `<div class="archive-cursor-preview-media"><img src="${repo.media.src}" alt=""></div>`
                : "";
              previewEl.innerHTML = `${mediaHtml}<div class="archive-cursor-preview-meta"><span class="archive-cursor-preview-title">${repo.name}</span><span class="archive-cursor-preview-sub">${repo.domain} · ${repo.year}</span></div>`;
              const v = previewEl.querySelector("video");
              if (v) {
                const p = v.play();
                if (p && typeof p.catch === "function") p.catch(() => {});
              }
            }
            lastX = e.clientX;
            gsapLib.set(previewEl, { x: e.clientX + 20, y: e.clientY - 78 });
            gsapLib.to(previewEl, {
              autoAlpha: 1,
              scale: 1,
              duration: 0.22,
              ease: "power3.out",
              overwrite: "auto"
            });
          });
        });
      }
    }

    // ----------------------------------------------------------------------
    // 9. ScrambleText Decode on Hover / Scroll
    // ----------------------------------------------------------------------
    const scrambleChars = "01ABCDEF#+-/.";
    const runScramble = (el, duration = 0.8) => {
      const orig = el.dataset.scrambleOrig || el.textContent.trim();
      el.dataset.scrambleOrig = orig;
      if (ScrambleTextPluginLib) {
        gsapLib.to(el, {
          duration,
          scrambleText: {
            text: orig,
            chars: scrambleChars,
            revealDelay: 0.08,
            speed: 0.55
          },
          ease: "none",
          overwrite: "auto"
        });
      } else {
        runFallbackScramble(el, orig, duration * 1000, scrambleChars);
      }
    };

    document.querySelectorAll("[data-scramble]").forEach((el) => {
      el.dataset.scrambleOrig = el.textContent.trim();
      ScrollTriggerLib.create({
        trigger: el,
        start: "top 92%",
        end: "bottom 8%",
        onEnter: () => runScramble(el, 0.8),
        onEnterBack: () => runScramble(el, 0.72)
      });
      if (finePointer) {
        el.addEventListener("pointerenter", () => runScramble(el, 0.52));
      }
    });

    // ----------------------------------------------------------------------
    // 10. ScrollTrigger.batch() Replayable Staggered Reveals
    // ----------------------------------------------------------------------
    const batchTargets = [
      { selector: ".archive-row", y: 18, stagger: 0.04, duration: 0.5 },
      { selector: ".stack-col", y: 22, stagger: 0.06, duration: 0.56 }
    ];

    batchTargets.forEach(({ selector, y, stagger, duration }) => {
      const els = gsapLib.utils.toArray(selector);
      if (!els.length) return;

      gsapLib.set(els, { opacity: 0, y });

      ScrollTriggerLib.batch(els, {
        start: "top 94%",
        end: "bottom 4%",
        onEnter: (batch) => {
          const vis = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (!vis.length) return;
          gsapLib.to(vis, {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            ease: "power3.out",
            overwrite: "auto"
          });
        },
        onEnterBack: (batch) => {
          const vis = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (!vis.length) return;
          gsapLib.to(vis, {
            opacity: 1,
            y: 0,
            duration: duration * 0.9,
            stagger,
            ease: "power3.out",
            overwrite: "auto"
          });
        },
        onLeave: (batch) => {
          const vis = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (vis.length) gsapLib.set(vis, { opacity: 0, y: -12 });
        },
        onLeaveBack: (batch) => {
          const vis = batch.filter((el) => !el.classList.contains("is-hidden"));
          if (vis.length) gsapLib.set(vis, { opacity: 0, y });
        }
      });
    });

    // Guarantee newly un-hidden filtered archive rows are immediately visible
    document.querySelectorAll(".filter-btn[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        requestAnimationFrame(() => {
          document.querySelectorAll(".archive-row:not(.is-hidden)").forEach((row) => {
            if (parseFloat(getComputedStyle(row).opacity) < 0.99) {
              gsapLib.to(row, {
                opacity: 1,
                y: 0,
                duration: 0.35,
                ease: "power2.out",
                clearProps: "transform,opacity"
              });
            }
          });
        });
      });
    });

    // ----------------------------------------------------------------------
    // 11. Subtle 4-Channel Electronics Cursor Trail (pointer: fine only)
    // ----------------------------------------------------------------------
    const trailLayer = document.getElementById("cursor-trail");
    if (trailLayer && finePointer) {
      const DOT_COUNT = 8;
      const dots = [];
      const points = [];
      let pointerX = -100;
      let pointerY = -100;
      let active = false;
      let idleTimer = null;

      for (let i = 0; i < DOT_COUNT; i++) {
        const dot = document.createElement("span");
        dot.className = "trail-dot";
        const color = CHANNELS[i % CHANNELS.length];
        dot.style.backgroundColor = color;
        dot.style.opacity = "0";
        trailLayer.appendChild(dot);
        dots.push(dot);
        points.push({ x: -100, y: -100 });
      }

      const fadeOut = () => {
        active = false;
        dots.forEach((d) => {
          d.style.opacity = "0";
        });
      };

      window.addEventListener(
        "pointermove",
        (e) => {
          pointerX = e.clientX;
          pointerY = e.clientY;
          if (!active) {
            points.forEach((p) => {
              p.x = pointerX;
              p.y = pointerY;
            });
          }
          active = true;
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(fadeOut, 480);
        },
        { passive: true }
      );

      window.addEventListener("pointerleave", fadeOut);

      gsapLib.ticker.add(() => {
        if (!active) return;
        let leadX = pointerX;
        let leadY = pointerY;
        for (let i = 0; i < DOT_COUNT; i++) {
          const p = points[i];
          const ease = i === 0 ? 0.34 : 0.28;
          p.x += (leadX - p.x) * ease;
          p.y += (leadY - p.y) * ease;
          const scale = 1 - i / (DOT_COUNT + 2);
          const alpha = (1 - i / DOT_COUNT) * 0.55;
          const dot = dots[i];
          dot.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
          dot.style.opacity = alpha.toFixed(2);
          leadX = p.x;
          leadY = p.y;
        }
      });
    }

    // ----------------------------------------------------------------------
    // 12. Lazy Off-Screen Video Playback (IntersectionObserver)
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
