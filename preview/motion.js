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

  /* ------------------------------------------------------------------------
     Live 4-Channel Interactive PCB Signal-Bus Canvas Background
     ------------------------------------------------------------------------ */
  const initBackgroundCircuit = (isReducedMotion = false, gsapLib = null) => {
    const canvas = document.getElementById("bg-circuit-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hexToRgb = (hex) => {
      const h = hex.replace("#", "");
      return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16)
      ];
    };
    const channelRgb = CHANNELS.map(hexToRgb);

    // Deterministic Mulberry32 PRNG for clean, balanced schematic routes
    const createRng = (seed) => {
      let a = seed >>> 0;
      return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let tileH = 1100;
    let routes = [];
    let packets = [];
    let rings = [];
    let frames = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY || 0;
    let scrollBoost = 1;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;

    const buildScene = () => {
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 360);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 768;
      tileH = Math.max(height * 1.4, 980);
      const rng = createRng(isMobile ? 202607 : 202614);
      const routeCount = isMobile ? 8 : 16;
      routes = [];

      const addRouteMeta = (pts, chIdx) => {
        const cum = [0];
        let total = 0;
        let minX = pts[0][0];
        let maxX = pts[0][0];
        let minY = pts[0][1];
        let maxY = pts[0][1];
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i][0] - pts[i - 1][0];
          const dy = pts[i][1] - pts[i - 1][1];
          total += Math.hypot(dx, dy);
          cum.push(total);
          if (pts[i][0] < minX) minX = pts[i][0];
          if (pts[i][0] > maxX) maxX = pts[i][0];
          if (pts[i][1] < minY) minY = pts[i][1];
          if (pts[i][1] > maxY) maxY = pts[i][1];
        }
        if (total < 120) return;
        routes.push({
          pts,
          cum,
          total,
          chIdx,
          color: CHANNELS[chIdx],
          rgb: channelRgb[chIdx],
          minX,
          maxX,
          minY,
          maxY
        });
      };

      // 1. Vertical-spanning buses biased along left/right gutters and clean mid lanes
      const vertCount = isMobile ? 5 : 9;
      for (let i = 0; i < vertCount; i++) {
        const side = i % 2 === 0 ? 0 : 1;
        let x0;
        if (isMobile) {
          const lanes = [0.055, 0.14, 0.86, 0.945, 0.52];
          x0 = width * lanes[i % lanes.length];
        } else if (i < 6) {
          const frac = side === 0 ? 0.035 + Math.floor(i / 2) * 0.055 : 0.965 - Math.floor(i / 2) * 0.055;
          x0 = width * frac;
        } else {
          x0 = width * (0.28 + ((i - 6) * 0.22));
        }
        const jog1 = (side === 0 ? 1 : -1) * (24 + rng() * (isMobile ? 28 : 56));
        const yA = tileH * (0.14 + rng() * 0.2);
        const yB = yA + Math.abs(jog1);
        const yC = tileH * (0.56 + rng() * 0.16);
        const yD = yC + Math.abs(jog1);
        const pts = [
          [x0, 0],
          [x0, yA],
          [x0 + jog1, yB],
          [x0 + jog1, yC],
          [x0, yD],
          [x0, tileH]
        ];
        addRouteMeta(pts, i % CHANNELS.length);
      }

      // 2. Horizontal 45°-chamfered cross-buses bridging across viewport bands
      const horizCount = routeCount - vertCount;
      for (let j = 0; j < horizCount; j++) {
        const bandY = ((j + 0.55) / horizCount) * tileH;
        const leftToRight = j % 2 === 0;
        const startX = leftToRight ? -10 : width + 10;
        const endX = leftToRight ? width + 10 : -10;
        const dir = leftToRight ? 1 : -1;
        const x1 = width * (leftToRight ? 0.2 + rng() * 0.16 : 0.8 - rng() * 0.16);
        const step = (rng() > 0.5 ? 1 : -1) * (26 + rng() * (isMobile ? 24 : 44));
        const x2 = x1 + dir * Math.abs(step);
        const x3 = width * (leftToRight ? 0.62 + rng() * 0.18 : 0.38 - rng() * 0.18);
        const x4 = x3 + dir * Math.abs(step);
        const pts = [
          [startX, bandY],
          [x1, bandY],
          [x2, bandY + step],
          [x3, bandY + step],
          [x4, bandY],
          [endX, bandY]
        ];
        addRouteMeta(pts, (j + 1) % CHANNELS.length);
      }

      // 3. Seed animated signal packets along routes
      const packetCount = isMobile ? 10 : 18;
      packets = [];
      for (let k = 0; k < packetCount; k++) {
        const routeIdx = k % routes.length;
        const r = routes[routeIdx];
        const dir = k % 3 === 0 ? -1 : 1;
        packets.push({
          routeIdx,
          dist: rng() * r.total,
          prevDist: 0,
          speed: 65 + rng() * 80,
          trail: 64 + rng() * 44,
          dir
        });
        packets[packets.length - 1].prevDist = packets[packets.length - 1].dist;
      }
      rings = [];
    };

    const sampleRoute = (r, d) => {
      const clamped = Math.max(0, Math.min(r.total, d));
      for (let i = 1; i < r.cum.length; i++) {
        if (clamped <= r.cum[i] || i === r.cum.length - 1) {
          const segStart = r.cum[i - 1];
          const segLen = r.cum[i] - segStart || 1;
          const t = (clamped - segStart) / segLen;
          const a = r.pts[i - 1];
          const b = r.pts[i];
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
      }
      return r.pts[0];
    };

    const drawTileLayer = (offsetY, drawPackets, drawRings) => {
      // Resting copper traces & annular vias
      for (let i = 0; i < routes.length; i++) {
        const r = routes[i];
        const rMinY = r.minY + offsetY;
        const rMaxY = r.maxY + offsetY;
        if (rMaxY < -20 || rMinY > height + 20) continue;

        ctx.beginPath();
        ctx.moveTo(r.pts[0][0], r.pts[0][1] + offsetY);
        for (let p = 1; p < r.pts.length; p++) {
          ctx.lineTo(r.pts[p][0], r.pts[p][1] + offsetY);
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.048)";
        ctx.lineWidth = 1;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();

        // Inductive cursor probe coupling (fine pointer desktop only)
        let routeProx = 0;
        if (pointerActive && finePointer && !isReducedMotion) {
          const dx = Math.max(r.minX - pointerX, 0, pointerX - r.maxX);
          const dy = Math.max(rMinY - pointerY, 0, pointerY - rMaxY);
          if (Math.hypot(dx, dy) < 185) {
            for (let p = 1; p < r.pts.length; p++) {
              const ax = r.pts[p - 1][0];
              const ay = r.pts[p - 1][1] + offsetY;
              const bx = r.pts[p][0];
              const by = r.pts[p][1] + offsetY;
              const vx = bx - ax;
              const vy = by - ay;
              const lenSq = vx * vx + vy * vy || 1;
              const proj = Math.max(0, Math.min(1, ((pointerX - ax) * vx + (pointerY - ay) * vy) / lenSq));
              const dist = Math.hypot(pointerX - (ax + vx * proj), pointerY - (ay + vy * proj));
              if (dist < 185) {
                const prox = 1 - dist / 185;
                if (prox > routeProx) routeProx = prox;
                ctx.beginPath();
                ctx.moveTo(ax, ay);
                ctx.lineTo(bx, by);
                ctx.strokeStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${(prox * 0.36).toFixed(3)})`;
                ctx.lineWidth = 1.45;
                ctx.stroke();
              }
            }
          }
        }

        // Annular vias at every interior corner vertex
        for (let v = 1; v < r.pts.length - 1; v++) {
          const vx = r.pts[v][0];
          const vy = r.pts[v][1] + offsetY;
          if (vy < -16 || vy > height + 16) continue;
          let viaProx = 0;
          if (pointerActive && finePointer && !isReducedMotion) {
            const d = Math.hypot(pointerX - vx, pointerY - vy);
            if (d < 185) viaProx = Math.max(viaProx, 1 - d / 185);
          }
          ctx.beginPath();
          ctx.arc(vx, vy, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = "#050608";
          ctx.fill();
          ctx.lineWidth = 1.1;
          if (viaProx > 0.04) {
            ctx.strokeStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${(0.18 + viaProx * 0.6).toFixed(3)})`;
          } else {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
          }
          ctx.stroke();
        }
      }

      // Live signal packets
      if (drawPackets) {
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          const r = routes[pkt.routeIdx];
          const head = sampleRoute(r, pkt.dist);
          const hy = head[1] + offsetY;
          if (hy < -140 || hy > height + 140) continue;

          const tailStart = pkt.dist - pkt.dir * pkt.trail;
          const steps = 6;
          for (let s = 0; s < steps; s++) {
            const d0 = tailStart + (pkt.dir * pkt.trail * s) / steps;
            const d1 = tailStart + (pkt.dir * pkt.trail * (s + 1)) / steps;
            if ((d0 < 0 && d1 < 0) || (d0 > r.total && d1 > r.total)) continue;
            const p0 = sampleRoute(r, d0);
            const p1 = sampleRoute(r, d1);
            const alpha = ((s + 1) / steps) * 0.62;
            ctx.beginPath();
            ctx.moveTo(p0[0], p0[1] + offsetY);
            ctx.lineTo(p1[0], p1[1] + offsetY);
            ctx.strokeStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.65;
            ctx.lineCap = "round";
            ctx.stroke();
          }

          // Subtle probe head + tiny halo
          ctx.beginPath();
          ctx.arc(head[0], hy, 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, 0.18)`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(head[0], hy, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, 0.94)`;
          ctx.fill();
        }
      }

      // Concentric via ping rings
      if (drawRings && rings.length) {
        for (let i = 0; i < rings.length; i++) {
          const rg = rings[i];
          const ry = rg.y + offsetY;
          if (ry < -24 || ry > height + 24) continue;
          const t = rg.age / rg.life;
          const rad = 3 + t * 8;
          const alpha = (1 - t) * 0.5;
          ctx.beginPath();
          ctx.arc(rg.x, ry, rad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rg.rgb[0]}, ${rg.rgb[1]}, ${rg.rgb[2]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    };

    const renderFrame = (dtSec) => {
      frames += 1;
      const scrollY = window.scrollY || 0;
      const scrollDelta = Math.abs(scrollY - lastScrollY);
      lastScrollY = scrollY;
      const targetBoost = Math.min(2.8, 1 + scrollDelta * 0.045);
      scrollBoost += (targetBoost - scrollBoost) * Math.min(1, dtSec * 8);
      scrollBoost += (1 - scrollBoost) * Math.min(1, dtSec * 2.2);

      // Update signal packets & spawn via pings
      if (!isReducedMotion && dtSec > 0) {
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          const r = routes[pkt.routeIdx];
          pkt.prevDist = pkt.dist;
          pkt.dist += pkt.speed * scrollBoost * pkt.dir * dtSec;

          for (let v = 1; v < r.cum.length - 1; v++) {
            const vd = r.cum[v];
            const crossedFwd = pkt.dir > 0 && pkt.prevDist < vd && pkt.dist >= vd;
            const crossedRev = pkt.dir < 0 && pkt.prevDist > vd && pkt.dist <= vd;
            if ((crossedFwd || crossedRev) && rings.length < 32) {
              rings.push({ x: r.pts[v][0], y: r.pts[v][1], rgb: r.rgb, age: 0, life: 0.45 });
            }
          }

          if (pkt.dir > 0 && pkt.dist > r.total + pkt.trail) {
            pkt.dist = -pkt.trail;
            pkt.prevDist = pkt.dist;
          } else if (pkt.dir < 0 && pkt.dist < -pkt.trail) {
            pkt.dist = r.total + pkt.trail;
            pkt.prevDist = pkt.dist;
          }
        }

        for (let i = rings.length - 1; i >= 0; i--) {
          rings[i].age += dtSec;
          if (rings[i].age >= rings[i].life) rings.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle 48px dot-grid substrate drifting at 0.08x scroll
      const pitch = 48;
      const dotOffsetY = -((scrollY * 0.08) % pitch);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      for (let gx = 24; gx < width; gx += pitch) {
        for (let gy = dotOffsetY; gy < height + pitch; gy += pitch) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }

      // 2. Seamless modulo-wrapped PCB route tiles at 0.16x scroll parallax
      const rawOffset = -((scrollY * 0.16) % tileH);
      drawTileLayer(rawOffset, !isReducedMotion, !isReducedMotion);
      drawTileLayer(rawOffset + tileH, !isReducedMotion, !isReducedMotion);
      if (rawOffset > 0) {
        drawTileLayer(rawOffset - tileH, !isReducedMotion, !isReducedMotion);
      }
    };

    buildScene();
    renderFrame(0);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildScene();
        if (isReducedMotion) renderFrame(0);
      }, 180);
    });

    if (finePointer && !isReducedMotion) {
      window.addEventListener(
        "pointermove",
        (e) => {
          pointerX = e.clientX;
          pointerY = e.clientY;
          pointerActive = true;
        },
        { passive: true }
      );
      window.addEventListener("pointerleave", () => {
        pointerActive = false;
      });
    }

    window.__BG_CIRCUIT__ = {
      getStats: () => ({
        routes: routes.length,
        packets: packets.length,
        frames,
        width,
        height
      })
    };

    if (isReducedMotion) return;

    const tick = () => {
      if (document.hidden) {
        lastTime = performance.now();
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderFrame(dt);
    };

    if (gsapLib && gsapLib.ticker) {
      gsapLib.ticker.add(tick);
    } else {
      const rafLoop = () => {
        tick();
        requestAnimationFrame(rafLoop);
      };
      requestAnimationFrame(rafLoop);
    }
  };

  const setStaticFinishedState = () => {
    initBackgroundCircuit(true, null);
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

    // Ensure static filtering and instant Spotlight Modal work under reduced motion
    const modal = document.getElementById("project-modal");
    const modalSheet = modal?.querySelector(".project-modal-sheet");
    const modalMediaSlot = document.getElementById("project-modal-media");
    const modalBody = document.getElementById("project-modal-body");
    const modalCounter = document.getElementById("project-modal-counter");
    const modalPrevBtn = document.getElementById("project-modal-prev");
    const modalNextBtn = document.getElementById("project-modal-next");
    const modalCloseBtn = document.getElementById("project-modal-close");
    const filterButtons = document.querySelectorAll("[data-board-filter]");
    const cards = Array.from(document.querySelectorAll("#projects-board .system-card"));
    const channelHex = { blue: "#2D8CFF", yellow: "#F5C400", green: "#22D36B", red: "#FF3B30" };

    let activeStaticCard = null;
    let staticOriginFrame = null;
    let staticMedia = null;

    const fillStaticModal = (card) => {
      if (!modal || !modalBody) return;
      const visible = cards.filter((c) => !c.classList.contains("is-hidden"));
      const idx = Math.max(0, visible.indexOf(card));
      const ch = channelHex[card.dataset.channel] || "#F5C400";
      if (modalSheet) modalSheet.style.setProperty("--modal-accent", ch);
      if (modalCounter) {
        modalCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(visible.length).padStart(2, "0")}`;
      }
      const year = card.querySelector(".system-card-index")?.textContent?.trim() || "";
      const domain = card.querySelector(".system-card-domain")?.textContent?.trim() || "";
      const title = card.querySelector(".system-card-title")?.textContent?.trim() || "";
      const desc = card.querySelector(".system-card-desc")?.textContent?.trim() || "";
      const metricsHtml = card.querySelector(".system-card-metrics")?.innerHTML || "";
      const stackHtml = card.querySelector(".system-card-stack")?.innerHTML || "";
      const repoUrl = card.querySelector("a[href]")?.getAttribute("href") || "#";
      modalBody.innerHTML = `
        <div class="project-modal-top-meta">
          <span style="color:${ch}">${domain}</span>
          <span class="mono" style="color:var(--text-muted)">${year}</span>
        </div>
        <h3 id="project-modal-title" class="project-modal-title">${title}</h3>
        <p class="project-modal-desc">${desc}</p>
        <div class="project-modal-metrics">${metricsHtml}</div>
        <div class="project-modal-stack">${stackHtml}</div>
        <div class="project-modal-actions">
          <a class="btn btn-primary" href="${repoUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <button type="button" class="btn btn-secondary" data-modal-close-dyn>Close</button>
        </div>
      `;
      modalBody.querySelector("[data-modal-close-dyn]")?.addEventListener("click", closeStaticModal);
    };

    const closeStaticModal = () => {
      if (!modal || !activeStaticCard) return;
      if (staticOriginFrame && staticMedia) staticOriginFrame.appendChild(staticMedia);
      activeStaticCard.classList.remove("is-modal-origin");
      activeStaticCard.setAttribute("aria-expanded", "false");
      modal.hidden = true;
      document.body.style.overflow = "";
      activeStaticCard.focus({ preventScroll: true });
      activeStaticCard = null;
      staticOriginFrame = null;
      staticMedia = null;
    };

    const openStaticModal = (card) => {
      if (!modal || !modalMediaSlot) return;
      if (activeStaticCard) closeStaticModal();
      const frame = card.querySelector(".system-media-frame");
      const media = frame?.querySelector("video, img");
      if (!frame || !media) return;
      activeStaticCard = card;
      staticOriginFrame = frame;
      staticMedia = media;
      card.classList.add("is-modal-origin");
      card.setAttribute("aria-expanded", "true");
      fillStaticModal(card);
      modalMediaSlot.appendChild(media);
      if (media.tagName === "VIDEO") {
        if (media.readyState === 0) media.load();
        media.play().catch(() => {});
      }
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      modalCloseBtn?.focus({ preventScroll: true });
    };

    const stepStaticModal = (dir) => {
      if (!activeStaticCard) return;
      const visible = cards.filter((c) => !c.classList.contains("is-hidden"));
      if (visible.length < 2) return;
      const cur = visible.indexOf(activeStaticCard);
      const next = visible[(cur + dir + visible.length) % visible.length];
      closeStaticModal();
      openStaticModal(next);
    };

    modal?.querySelectorAll("[data-modal-close]").forEach((el) => el.addEventListener("click", closeStaticModal));
    modalPrevBtn?.addEventListener("click", () => stepStaticModal(-1));
    modalNextBtn?.addEventListener("click", () => stepStaticModal(1));
    document.addEventListener("keydown", (e) => {
      if (!modal || modal.hidden) return;
      if (e.key === "Escape") closeStaticModal();
      if (e.key === "ArrowLeft") stepStaticModal(-1);
      if (e.key === "ArrowRight") stepStaticModal(1);
    });

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (activeStaticCard) closeStaticModal();
        const filter = btn.dataset.boardFilter || "all";
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        cards.forEach((card) => {
          const domains = (card.dataset.domain || "").split(/\s+/);
          const show = filter === "all" || domains.includes(filter);
          card.classList.toggle("is-hidden", !show);
          card.style.display = show ? "" : "none";
        });
      });
    });

    cards.forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        openStaticModal(card);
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

    // Start live 4-channel interactive PCB signal-bus background
    initBackgroundCircuit(false, gsapLib);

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
    // 3. Project Board: GSAP Flip Filtering + Shared-Element Spotlight Modal
    // ----------------------------------------------------------------------
    const board = document.getElementById("projects-board");
    const boardFilterBtns = document.querySelectorAll("[data-board-filter]");
    const systemCards = board ? gsapLib.utils.toArray(".system-card", board) : [];

    const modal = document.getElementById("project-modal");
    const modalBackdrop = modal?.querySelector(".project-modal-backdrop");
    const modalSheet = modal?.querySelector(".project-modal-sheet");
    const modalLaser = modal?.querySelector(".project-modal-laser");
    const modalTopbar = modal?.querySelector(".project-modal-topbar");
    const modalMediaSlot = document.getElementById("project-modal-media");
    const modalBody = document.getElementById("project-modal-body");
    const modalCounter = document.getElementById("project-modal-counter");
    const modalPrevBtn = document.getElementById("project-modal-prev");
    const modalNextBtn = document.getElementById("project-modal-next");
    const modalCloseBtn = document.getElementById("project-modal-close");

    if (board && systemCards.length) {
      let currentFilter = "all";
      let activeCard = null;
      let originFrame = null;
      let activeMedia = null;
      let isAnimatingModal = false;

      const CHANNEL_MAP = {
        blue: "#2D8CFF",
        yellow: "#F5C400",
        green: "#22D36B",
        red: "#FF3B30"
      };

      const ensureMediaPlaying = (el) => {
        if (!el || el.tagName !== "VIDEO") return;
        if (el.readyState === 0) el.load();
        const p = el.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      };

      const ensureCardVideoPlaying = (card) => ensureMediaPlaying(card?.querySelector("video"));

      const getVisibleCards = () => systemCards.filter((c) => !c.classList.contains("is-hidden"));

      const populateModalBody = (card, visibleCards) => {
        if (!modalBody || !modalSheet) return;
        const accent = CHANNEL_MAP[card.dataset.channel] || "#F5C400";
        modalSheet.style.setProperty("--modal-accent", accent);

        const idx = Math.max(0, visibleCards.indexOf(card));
        if (modalCounter) {
          modalCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")}`;
        }

        const year = card.querySelector(".system-card-index")?.textContent?.trim() || "";
        const domain = card.querySelector(".system-card-domain")?.textContent?.trim() || "";
        const title = card.querySelector(".system-card-title")?.textContent?.trim() || "";
        const desc = card.querySelector(".system-card-desc")?.textContent?.trim() || "";
        const metricsHtml = card.querySelector(".system-card-metrics")?.innerHTML || "";
        const stackHtml = card.querySelector(".system-card-stack")?.innerHTML || "";
        const repoUrl = card.querySelector("a[href]")?.getAttribute("href") || "#";

        modalBody.innerHTML = `
          <div class="project-modal-top-meta project-modal-stagger">
            <span style="color:${accent}">${domain}</span>
            <span class="mono" style="color:var(--text-muted)">${year}</span>
          </div>
          <h3 id="project-modal-title" class="project-modal-title project-modal-stagger">${title}</h3>
          <p class="project-modal-desc project-modal-stagger">${desc}</p>
          <div class="project-modal-metrics project-modal-stagger">${metricsHtml}</div>
          <div class="project-modal-stack project-modal-stagger">${stackHtml}</div>
          <div class="project-modal-actions project-modal-stagger">
            <a class="btn btn-primary" href="${repoUrl}" target="_blank" rel="noopener noreferrer">
              <span class="btn-content">GitHub <span class="arrow-shift" aria-hidden="true">↗</span></span>
            </a>
            <button type="button" class="btn btn-secondary" data-modal-close-btn>
              <span class="btn-content">Close</span>
            </button>
          </div>
        `;

        modalBody.querySelector("[data-modal-close-btn]")?.addEventListener("click", closeProjectModal);
      };

      const openProjectModal = (card) => {
        if (!modal || !modalMediaSlot || !modalSheet || isAnimatingModal || activeCard === card) return;
        const frameEl = card.querySelector(".system-media-frame");
        const mediaEl = frameEl?.querySelector("video, img");
        if (!frameEl || !mediaEl) return;

        isAnimatingModal = true;
        activeCard = card;
        originFrame = frameEl;
        activeMedia = mediaEl;

        gsapLib.set(card, { rotationX: 0, rotationY: 0, scaleX: 1, scaleY: 1 });
        gsapLib.set(mediaEl, { clearProps: "transform" });

        if (lenis) lenis.stop();
        document.body.style.overflow = "hidden";

        const visibleCards = getVisibleCards();
        populateModalBody(card, visibleCards);

        modal.hidden = false;
        gsapLib.set(modalSheet, { clearProps: "transform,opacity" });
        modalSheet.style.overflow = "visible";
        modalMediaSlot.style.overflow = "visible";

        const state = FlipLib ? FlipLib.getState(mediaEl) : null;

        card.classList.add("is-modal-origin");
        card.setAttribute("aria-expanded", "true");
        modalMediaSlot.appendChild(mediaEl);
        ensureMediaPlaying(mediaEl);

        if (modalBackdrop) {
          gsapLib.fromTo(modalBackdrop, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: "power2.out" });
        }
        gsapLib.fromTo(
          modalSheet,
          {
            backgroundColor: "rgba(11, 14, 19, 0)",
            borderColor: "rgba(255, 255, 255, 0)",
            boxShadow: "0 0 0 rgba(0, 0, 0, 0)"
          },
          {
            backgroundColor: "#0B0E13",
            borderColor: "rgba(255, 255, 255, 0.22)",
            boxShadow: "0 28px 80px rgba(0, 0, 0, 0.78)",
            duration: 0.36,
            ease: "power2.out"
          }
        );
        if (modalTopbar) {
          gsapLib.fromTo(modalTopbar, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, delay: 0.12, ease: "power2.out" });
        }
        if (modalLaser) {
          gsapLib.fromTo(modalLaser, { scaleX: 0 }, { scaleX: 1, duration: 0.5, delay: 0.08, ease: "expo.out" });
        }
        gsapLib.to(board, { opacity: 0.42, scale: 0.985, duration: 0.38, ease: "power3.out", overwrite: "auto" });

        if (modalBody) {
          gsapLib.fromTo(
            modalBody.querySelectorAll(".project-modal-stagger"),
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              delay: 0.16,
              stagger: 0.035,
              ease: "power3.out",
              clearProps: "transform,opacity"
            }
          );
        }

        const finishOpen = () => {
          gsapLib.set(mediaEl, { clearProps: "transform,zIndex" });
          modalSheet.style.overflow = "";
          modalMediaSlot.style.overflow = "";
          isAnimatingModal = false;
          modalCloseBtn?.focus({ preventScroll: true });
        };

        if (FlipLib && state) {
          FlipLib.from(state, {
            duration: 0.54,
            ease: "expo.inOut",
            absolute: true,
            zIndex: 99,
            onComplete: finishOpen
          });
        } else {
          finishOpen();
        }
      };

      const closeProjectModal = () => {
        if (!modal || !activeCard || !originFrame || !activeMedia || isAnimatingModal) return;
        isAnimatingModal = true;

        const r = activeCard.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) {
          activeCard.scrollIntoView({ behavior: "instant", block: "center" });
        }

        modalSheet.style.overflow = "visible";
        modalMediaSlot.style.overflow = "visible";

        if (modalBody) {
          gsapLib.to(modalBody.querySelectorAll(".project-modal-stagger"), {
            opacity: 0,
            y: 10,
            duration: 0.2,
            ease: "power2.in"
          });
        }
        if (modalTopbar) gsapLib.to(modalTopbar, { opacity: 0, duration: 0.2, ease: "power2.in" });
        if (modalLaser) gsapLib.to(modalLaser, { scaleX: 0, duration: 0.22, ease: "power2.in" });
        if (modalBackdrop) gsapLib.to(modalBackdrop, { opacity: 0, duration: 0.34, ease: "power2.out" });
        gsapLib.to(modalSheet, {
          backgroundColor: "rgba(11, 14, 19, 0)",
          borderColor: "rgba(255, 255, 255, 0)",
          boxShadow: "0 0 0 rgba(0, 0, 0, 0)",
          duration: 0.3,
          ease: "power2.out"
        });
        gsapLib.to(board, {
          opacity: 1,
          scale: 1,
          duration: 0.38,
          ease: "power3.out",
          clearProps: "transform,opacity"
        });

        const cardToFinish = activeCard;
        const frameToFinish = originFrame;
        const mediaToFinish = activeMedia;

        const finishClose = () => {
          frameToFinish.appendChild(mediaToFinish);
          gsapLib.set(mediaToFinish, { clearProps: "all" });
          gsapLib.set(modalSheet, { clearProps: "backgroundColor,borderColor,boxShadow,overflow,transform,opacity" });
          if (modalTopbar) gsapLib.set(modalTopbar, { clearProps: "transform,opacity" });
          modalMediaSlot.style.overflow = "";
          modal.hidden = true;
          cardToFinish.classList.remove("is-modal-origin");
          cardToFinish.setAttribute("aria-expanded", "false");
          activeCard = null;
          originFrame = null;
          activeMedia = null;
          isAnimatingModal = false;
          document.body.style.overflow = "";
          if (lenis) lenis.start();
          cardToFinish.focus({ preventScroll: true });
        };

        if (FlipLib && typeof FlipLib.fit === "function") {
          gsapLib.set(mediaToFinish, { zIndex: 99 });
          FlipLib.fit(mediaToFinish, frameToFinish, {
            duration: 0.48,
            ease: "expo.inOut",
            scale: true,
            absolute: true,
            onComplete: finishClose
          });
        } else {
          finishClose();
        }
      };

      const stepModal = (dir) => {
        if (!activeCard || !modal || modal.hidden || isAnimatingModal) return;
        const visibleCards = getVisibleCards();
        if (visibleCards.length < 2) return;

        const curIdx = visibleCards.indexOf(activeCard);
        const nextCard = visibleCards[(curIdx + dir + visibleCards.length) % visibleCards.length];
        const nextFrame = nextCard.querySelector(".system-media-frame");
        const nextMedia = nextFrame?.querySelector("video, img");
        if (!nextFrame || !nextMedia) return;

        isAnimatingModal = true;

        // Return previous media to its slot cleanly
        originFrame.appendChild(activeMedia);
        gsapLib.set(activeMedia, { clearProps: "all" });
        activeCard.classList.remove("is-modal-origin");
        activeCard.setAttribute("aria-expanded", "false");

        // Switch active references
        activeCard = nextCard;
        originFrame = nextFrame;
        activeMedia = nextMedia;
        activeCard.classList.add("is-modal-origin");
        activeCard.setAttribute("aria-expanded", "true");

        populateModalBody(activeCard, visibleCards);
        modalMediaSlot.appendChild(activeMedia);
        ensureMediaPlaying(activeMedia);

        if (modalLaser) {
          gsapLib.fromTo(modalLaser, { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: "expo.out" });
        }

        const startClip = dir > 0 ? "inset(0% 0% 0% 8% round 2px)" : "inset(0% 8% 0% 0% round 2px)";
        gsapLib.fromTo(
          modalMediaSlot,
          { clipPath: startClip, opacity: 0.55 },
          {
            clipPath: "inset(0% 0% 0% 0% round 2px)",
            opacity: 1,
            duration: 0.36,
            ease: "power3.out",
            clearProps: "clipPath,opacity",
            onComplete: () => { isAnimatingModal = false; }
          }
        );

        if (modalBody) {
          gsapLib.fromTo(
            modalBody.querySelectorAll(".project-modal-stagger"),
            { opacity: 0, x: dir * 18 },
            {
              opacity: 1,
              x: 0,
              duration: 0.34,
              stagger: 0.025,
              ease: "power3.out",
              clearProps: "transform,opacity"
            }
          );
        }
      };

      modal?.querySelectorAll("[data-modal-close]").forEach((el) => {
        el.addEventListener("click", closeProjectModal);
      });
      modalPrevBtn?.addEventListener("click", () => stepModal(-1));
      modalNextBtn?.addEventListener("click", () => stepModal(1));
      document.addEventListener("keydown", (e) => {
        if (!modal || modal.hidden) return;
        if (e.key === "Escape") closeProjectModal();
        if (e.key === "ArrowLeft") stepModal(-1);
        if (e.key === "ArrowRight") stepModal(1);
      });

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
          const visible = batch.filter((el) => !el.classList.contains("is-hidden") && !el.classList.contains("is-modal-origin"));
          if (visible.length) gsapLib.set(visible, { opacity: 0, y: -16 });
        },
        onLeaveBack: (batch) => {
          const visible = batch.filter((el) => !el.classList.contains("is-hidden") && !el.classList.contains("is-modal-origin"));
          if (visible.length) gsapLib.set(visible, { opacity: 0, y: 20 });
        }
      });

      // Flip domain filter switching (clean layout slide, zero distortion)
      boardFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (activeCard) closeProjectModal();
          const nextFilter = btn.dataset.boardFilter || "all";
          if (nextFilter === currentFilter) return;
          currentFilter = nextFilter;

          boardFilterBtns.forEach((b) =>
            b.setAttribute("aria-pressed", String(b === btn))
          );

          gsapLib.set(systemCards, { rotationX: 0, rotationY: 0, scaleX: 1, scaleY: 1 });
          const state = FlipLib ? FlipLib.getState(systemCards) : null;

          systemCards.forEach((card) => {
            const domains = (card.dataset.domain || "").split(/\s+/);
            const matches = nextFilter === "all" || domains.includes(nextFilter);
            card.classList.toggle("is-hidden", !matches);
            card.style.display = matches ? "" : "none";
            if (matches) {
              ensureCardVideoPlaying(card);
            }
          });

          if (FlipLib && state) {
            FlipLib.from(state, {
              duration: 0.5,
              ease: "power3.inOut",
              absolute: ".system-card",
              scale: false,
              stagger: 0.03,
              prune: true,
              onEnter: (els) =>
                gsapLib.fromTo(
                  els,
                  { opacity: 0, y: 14 },
                  { opacity: 1, y: 0, duration: 0.38, ease: "power2.out", clearProps: "transform,opacity" }
                ),
              onLeave: (els) =>
                gsapLib.to(els, { opacity: 0, scale: 0.94, duration: 0.24 }),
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

      systemCards.forEach((card) => {
        if (finePointer) {
          card.addEventListener("pointerenter", () => ensureCardVideoPlaying(card));
        }

        card.addEventListener("click", (e) => {
          if (e.target.closest("a")) return;
          openProjectModal(card);
        });

        card.addEventListener("keydown", (e) => {
          if (e.target.closest("a")) return;
          if (e.key === "Enter" || e.key === " ") {
            if (e.target.closest("button")) return;
            e.preventDefault();
            openProjectModal(card);
          }
        });
      });

      window.__PROJECT_BOARD__ = {
        getFilter: () => currentFilter,
        getVisibleCount: () => getVisibleCards().length,
        getExpandedCard: () => activeCard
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
