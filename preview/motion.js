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
     Bold Live 4-Channel Tektronix Oscilloscope Background
     Real 2nd-order PID step-impulses, phosphor persistence & cursor probe
     ------------------------------------------------------------------------ */
  const initBackgroundOscilloscope = (isReducedMotion = false, gsapLib = null) => {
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

    const channelDefs = [
      { id: "CH1", hex: "#2D8CFF", yFrac: 0.19, baseAmpD: 24, baseAmpM: 16, k: 0.0115, omega: 1.55, wn: 8.5, zeta: 0.22, kind: "actuator", gain: 1.1 },
      { id: "CH2", hex: "#F5C400", yFrac: 0.41, baseAmpD: 26, baseAmpM: 17, k: 0.0098, omega: 1.9, wn: 10.2, zeta: 0.20, kind: "pid", gain: 1.25 },
      { id: "CH3", hex: "#22D36B", yFrac: 0.64, baseAmpD: 22, baseAmpM: 15, k: 0.0128, omega: 1.35, wn: 9.0, zeta: 0.25, kind: "encoder", gain: 1.0 },
      { id: "CH4", hex: "#FF3B30", yFrac: 0.84, baseAmpD: 15, baseAmpM: 11, k: 0.0175, omega: 2.35, wn: 12.6, zeta: 0.17, kind: "trigger", gain: 1.45 }
    ].map((c) => ({
      ...c,
      rgb: hexToRgb(c.hex),
      pos: 0,
      vel: 0,
      energy: 0,
      phaseOffset: 0
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;
    let frames = 0;
    let simTime = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY || 0;

    let pointerX = -9999;
    let pointerY = -9999;
    let smoothPX = -9999;
    let smoothPY = -9999;
    let pointerSpeed = 0;
    let pointerActive = false;

    const impulses = [];
    const flashes = [];

    const resize = () => {
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 360);
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnImpulse = (originX, strength, dirMode = 0) => {
      const clamped = Math.max(-1.6, Math.min(1.6, strength));
      if (Math.abs(clamped) < 0.06) return;
      if (dirMode === 0) {
        if (impulses.length >= 14) impulses.shift();
        impulses.push({ x: originX, vx: 520, amp: clamped, age: 0, life: 2.35 });
        if (impulses.length >= 14) impulses.shift();
        impulses.push({ x: originX, vx: -520, amp: clamped, age: 0, life: 2.35 });
      } else {
        if (impulses.length >= 14) impulses.shift();
        impulses.push({ x: originX, vx: dirMode * 460, amp: clamped, age: 0, life: 2.35 });
      }
    };

    const sampleChannelY = (ch, x, phaseShift, activeProbeX, probeActive, probeSpeedBoost) => {
      const baseY = ch.yFrac * height;
      const baseAmp = isMobile ? ch.baseAmpM : ch.baseAmpD;
      const phase = x * ch.k - simTime * ch.omega + phaseShift;

      let carrier = 0;
      if (ch.kind === "actuator") {
        carrier = Math.sin(phase) + 0.34 * Math.sin(2.25 * x * ch.k - 1.45 * simTime * ch.omega + phaseShift);
      } else if (ch.kind === "pid") {
        const cycle = ((x * 0.0024 - simTime * 0.16 + phaseShift * 0.08) % 1 + 1) % 1;
        const ring = cycle < 0.65 ? Math.exp(-3.2 * (cycle * 2.2)) * Math.cos(16 * (cycle * 2.2)) * 0.85 : 0;
        carrier = Math.sin(phase) * 0.62 + ring;
      } else if (ch.kind === "encoder") {
        carrier = Math.sin(phase) + 0.28 * Math.sin(3 * x * ch.k - 2.1 * simTime * ch.omega + phaseShift);
      } else {
        carrier = Math.sin(phase) * 0.55 + 0.4 * Math.sin(2.6 * phase);
      }

      // Strong cursor / scan-probe Gaussian amplification + FM pull
      let localScale = 1;
      let fmPull = 0;
      if (probeActive) {
        const dx = x - activeProbeX;
        const gauss = Math.exp(-(dx * dx) / (2 * 115 * 115));
        const yProx =
          finePointer && pointerActive
            ? Math.max(0.35, 1 - Math.abs(smoothPY - baseY) / (height * 0.48))
            : 0.65;
        localScale += gauss * (0.95 + Math.min(0.45, probeSpeedBoost * 0.35)) * yProx;
        fmPull = Math.sin(dx * 0.055 - simTime * 7.5) * gauss * (isMobile ? 9 : 18) * yProx;
      }

      // Travelling PID step-impulse wave packets
      let impulseY = 0;
      for (let i = 0; i < impulses.length; i++) {
        const imp = impulses[i];
        const dx = x - imp.x;
        const spread = 56 + imp.age * 38;
        const env = Math.exp(-(dx * dx) / (2 * spread * spread));
        if (env > 0.008) {
          const decay = Math.exp(-imp.age * 1.45);
          const u = Math.max(0, 1 - Math.abs(dx) / (spread * 2.4)) * 2.2 + imp.age * 1.8;
          const ring = Math.exp(-1.1 * imp.age) * Math.cos(14 * (dx * 0.025) - simTime * 9);
          impulseY += imp.amp * ch.gain * env * decay * ring * (isMobile ? 22 : 34) + (imp.amp * env * decay * Math.sin(u * 4) * 6);
        }
      }

      const y = baseY + carrier * baseAmp * localScale + ch.pos + fmPull + impulseY;
      return y;
    };

    const drawGraticule = (scrollY) => {
      const pitch = isMobile ? 64 : 84;
      const offY = -((scrollY * 0.06) % pitch);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.052)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += pitch) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = offY; y <= height + pitch; y += pitch) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Authentic 5-subdivision crosshair ticks along center X & center Y axes
      const cx = Math.round(width / 2) + 0.5;
      const cy = Math.round(height / 2) + 0.5;
      const sub = pitch / 5;

      ctx.strokeStyle = "rgba(255, 255, 255, 0.13)";
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, height);
      ctx.moveTo(0, cy);
      ctx.lineTo(width, cy);
      for (let x = 0; x <= width; x += sub) {
        ctx.moveTo(x, cy - 3);
        ctx.lineTo(x, cy + 3);
      }
      for (let y = 0; y <= height; y += sub) {
        ctx.moveTo(cx - 3, y);
        ctx.lineTo(cx + 3, y);
      }
      ctx.stroke();

      // Channel trigger markers along left bezel
      for (let i = 0; i < channelDefs.length; i++) {
        const ch = channelDefs[i];
        const y = Math.round(ch.yFrac * height);
        ctx.fillStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, 0.58)`;
        if (isMobile) {
          ctx.fillRect(0, y - 1, 5, 2);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, y - 4.5);
          ctx.lineTo(7, y);
          ctx.lineTo(0, y + 4.5);
          ctx.closePath();
          ctx.fill();

          ctx.font = '500 9.5px "JetBrains Mono", monospace';
          ctx.textBaseline = "middle";
          ctx.fillText(ch.id, 11, y);
        }
      }
    };

    const renderFrame = (dtSec) => {
      frames += 1;
      const scrollY = window.scrollY || 0;
      const scrollDelta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      if (!isReducedMotion && dtSec > 0) {
        simTime += dtSec;

        // Smooth pointer tracking
        if (pointerActive) {
          if (smoothPX < -500) {
            smoothPX = pointerX;
            smoothPY = pointerY;
          } else {
            const dx = pointerX - smoothPX;
            smoothPX += dx * Math.min(1, dtSec * 14);
            smoothPY += (pointerY - smoothPY) * Math.min(1, dtSec * 14);
            const instSpeed = Math.abs(dx) / Math.max(dtSec, 0.016);
            pointerSpeed += (Math.min(1.5, instSpeed / 900) - pointerSpeed) * Math.min(1, dtSec * 8);
          }
        } else {
          pointerSpeed *= Math.max(0, 1 - dtSec * 4);
        }

        // Scroll-triggered signed PID step-impulses
        if (Math.abs(scrollDelta) > 0.8) {
          const impulseNorm = Math.max(-1.35, Math.min(1.35, scrollDelta / 58));
          for (let i = 0; i < channelDefs.length; i++) {
            const ch = channelDefs[i];
            const kick = Math.max(-260, Math.min(260, scrollDelta * (2.6 * ch.gain)));
            ch.vel = Math.max(-340, Math.min(340, ch.vel + kick));
            ch.energy = Math.min(1, ch.energy + Math.abs(impulseNorm) * 0.42);
          }
          if (Math.abs(scrollDelta) > 6) {
            spawnImpulse(width * (scrollDelta > 0 ? 0.14 : 0.86), impulseNorm, scrollDelta > 0 ? 1 : -1);
          }
        }

        // Step 2nd-order underdamped PID oscillator per channel
        for (let i = 0; i < channelDefs.length; i++) {
          const ch = channelDefs[i];
          const acc = -ch.wn * ch.wn * ch.pos - 2 * ch.zeta * ch.wn * ch.vel;
          ch.vel = Math.max(-340, Math.min(340, ch.vel + acc * dtSec));
          ch.pos = Math.max(-92, Math.min(92, ch.pos + ch.vel * dtSec));
          ch.energy = Math.max(0, ch.energy - dtSec * 0.85);
          if (Math.abs(ch.pos) > 2) {
            ch.energy = Math.min(1, Math.max(ch.energy, Math.min(1, Math.abs(ch.pos) / 48)));
          }
        }

        // Update travelling PID impulse wave-packets
        for (let i = impulses.length - 1; i >= 0; i--) {
          const imp = impulses[i];
          imp.age += dtSec;
          imp.x += imp.vx * dtSec;
          if (imp.age >= imp.life || imp.x < -300 || imp.x > width + 300) {
            impulses.splice(i, 1);
          }
        }

        // Update click/tap trigger flash hairlines
        for (let i = flashes.length - 1; i >= 0; i--) {
          flashes[i].age += dtSec;
          if (flashes[i].age >= flashes[i].life) flashes.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);
      drawGraticule(scrollY);

      // Active probe coordinate: desktop cursor OR smooth autonomous scan sweep on mobile
      let probeActive = false;
      let activeProbeX = -9999;
      if (!isReducedMotion) {
        if (finePointer && pointerActive && smoothPX >= 0 && smoothPX <= width) {
          probeActive = true;
          activeProbeX = smoothPX;
        } else if (isMobile || !finePointer) {
          probeActive = true;
          const sweepFrac = (simTime % 6.5) / 6.5;
          activeProbeX = sweepFrac * width;
        }
      }

      // Vertical dashed measurement cursor line
      if (probeActive) {
        ctx.save();
        ctx.setLineDash([4, 6]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        const px = Math.round(activeProbeX) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
        ctx.restore();
      }

      // Click / tap trigger flash hairlines
      for (let i = 0; i < flashes.length; i++) {
        const fl = flashes[i];
        const t = fl.age / fl.life;
        const alpha = (1 - t) * 0.38;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(fl.x, 0);
        ctx.lineTo(fl.x, height);
        ctx.stroke();
      }

      const stepX = 4;

      // 3-layer phosphor beam rendering per channel
      for (let c = 0; c < channelDefs.length; c++) {
        const ch = channelDefs[c];
        const cursorEnergy = probeActive && finePointer && pointerActive
          ? Math.max(0, 1 - Math.abs(smoothPY - ch.yFrac * height) / (height * 0.36)) * 0.45
          : 0;
        const beamEnergy = Math.min(1, ch.energy + cursorEnergy + (impulses.length ? 0.18 : 0));

        // Pass 1: Persistence afterglow ghost trace (phase-lagged)
        ctx.beginPath();
        for (let x = 0; x <= width; x += stepX) {
          const y = sampleChannelY(ch, x, -0.55, activeProbeX, probeActive, pointerSpeed);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, 0.24)`;
        ctx.lineWidth = 1.15;
        ctx.lineJoin = "round";
        ctx.stroke();

        // Pass 2: Primary phosphor glow halo pass
        ctx.beginPath();
        for (let x = 0; x <= width; x += stepX) {
          const y = sampleChannelY(ch, x, 0, activeProbeX, probeActive, pointerSpeed);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, ${(0.16 + beamEnergy * 0.20).toFixed(3)})`;
        ctx.lineWidth = isMobile ? 4.8 : 6.0;
        ctx.lineJoin = "round";
        ctx.stroke();

        // Pass 3: Razor-sharp core phosphor beam
        ctx.strokeStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, ${(0.68 + beamEnergy * 0.26).toFixed(3)})`;
        ctx.lineWidth = isMobile ? 1.65 : 2.0;
        ctx.stroke();

        // Glowing sample intersection dot + concentric reticle ring at probe X
        if (probeActive) {
          const iy = sampleChannelY(ch, activeProbeX, 0, activeProbeX, probeActive, pointerSpeed);
          ctx.beginPath();
          ctx.arc(activeProbeX, iy, isMobile ? 7.5 : 9.5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, 0.52)`;
          ctx.lineWidth = 1.15;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(activeProbeX, iy, isMobile ? 3.2 : 3.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ch.rgb[0]}, ${ch.rgb[1]}, ${ch.rgb[2]}, 0.96)`;
          ctx.fill();
        }
      }
    };

    resize();
    renderFrame(0);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (isReducedMotion) renderFrame(0);
      }, 160);
    });

    if (!isReducedMotion) {
      if (finePointer) {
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

      window.addEventListener(
        "pointerdown",
        (e) => {
          const x = typeof e.clientX === "number" ? e.clientX : width * 0.5;
          flashes.push({ x, age: 0, life: 0.42 });
          if (flashes.length > 5) flashes.shift();
          spawnImpulse(x, 1.35, 0);
          for (let i = 0; i < channelDefs.length; i++) {
            const ch = channelDefs[i];
            ch.vel = Math.max(-340, Math.min(340, ch.vel + (i % 2 === 0 ? 1 : -1) * (165 * ch.gain)));
            ch.energy = 1;
          }
        },
        { passive: true }
      );
    }

    window.__BG_OSCILLOSCOPE__ = {
      getStats: () => ({
        mode: "oscilloscope",
        channels: 4,
        frames,
        activeImpulses: impulses.length,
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
    initBackgroundOscilloscope(true, null);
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

    // Start bold live 4-channel Tektronix oscilloscope background
    initBackgroundOscilloscope(false, gsapLib);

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
