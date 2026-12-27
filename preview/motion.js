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
     4-Scene Section-Adaptive Background Engine (#bg-circuit-canvas)
     Hero/Flagship: 3D LiDAR Terrain
     Projects (#systems): Interactive RFT Vector / Force Field
     Experience (#timeline): Live 4-Channel PCB Signal-Bus
     Repositories & Footer (#archive / #contact): Granular Sand Wake Field
     ------------------------------------------------------------------------ */
  const initAdaptiveBackground = (isReducedMotion = false, gsapLib = null) => {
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

    const smoothstep = (edge0, edge1, x) => {
      const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)));
      return t * t * (3 - 2 * t);
    };

    // 4-channel hypsometric elevation LUT (Blue -> Green -> Yellow -> Red)
    const RAMP = [
      [0.0, 45, 140, 255],
      [0.34, 34, 211, 107],
      [0.72, 245, 196, 0],
      [1.0, 255, 59, 48]
    ];
    const sampleRamp = (t) => {
      const u = Math.max(0, Math.min(1, t));
      for (let i = 1; i < RAMP.length; i++) {
        if (u <= RAMP[i][0]) {
          const a = RAMP[i - 1];
          const b = RAMP[i];
          const f = (u - a[0]) / (b[0] - a[0] || 1);
          return [
            Math.round(a[1] + (b[1] - a[1]) * f),
            Math.round(a[2] + (b[2] - a[2]) * f),
            Math.round(a[3] + (b[3] - a[3]) * f)
          ];
        }
      }
      return [255, 59, 48];
    };
    const COLOR_LUT = Array.from({ length: 65 }, (_, i) => sampleRamp(i / 64));

    // Shared viewport & input state
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = false;
    let frames = 0;
    let simTime = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY || 0;
    let scrollDelta = 0;
    let scrollY = lastScrollY;
    let scrollTilt = 0;

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerNX = 0;
    let pointerNY = 0.55;
    let pointerActive = false;

    const weights = { lidar: 1, vectors: 0, pcb: 0, sand: 0 };
    let dominant = "lidar";

    // Section anchors cached lazily
    const elSystems = document.getElementById("systems");
    const elTimeline = document.getElementById("timeline");
    const elArchive = document.getElementById("archive");

    // --- Scene 0: LiDAR State ---
    let lidarCols = 42;
    let lidarRows = 30;
    const lidarStepX = 1.15;
    const lidarStepZ = 1.25;
    const lidarZNear = 3.2;
    let bufSX = new Float32Array(0);
    let bufSY = new Float32Array(0);
    let bufDepth = new Float32Array(0);
    let bufHNorm = new Float32Array(0);
    let bufScan = new Float32Array(0);
    let bufCursor = new Float32Array(0);
    let bufFade = new Float32Array(0);
    let lidarYaw = 0;
    let lidarPitch = 0.22;
    let probeWX = 0;
    let probeWZ = 14;
    let lastAutoScan = -3.0;
    let lastScrollScan = -10;
    const lidarScans = [];

    // --- Scene 1: RFT Vector Field State ---
    const vecWaves = [];

    // --- Scene 2: PCB Signal-Bus State ---
    let pcbTileH = 1100;
    let pcbRoutes = [];
    let pcbPackets = [];
    let pcbRings = [];
    let pcbBoost = 1;

    // --- Scene 3: Granular Sand Wake State ---
    let grains = [];
    const sandRipples = [];

    const getElevation = (wx, wz, t) => {
      const h1 = Math.sin(wx * 0.21 + wz * 0.14) * 1.35;
      const h2 = Math.cos(wx * 0.13 - wz * 0.24 + t * 0.22) * 0.95;
      const h3 = Math.sin(wx * 0.34 - wz * 0.28 + t * 0.16) * 0.42;
      const h4 = Math.cos(Math.hypot(wx * 0.11, (((wz % 42) + 42) % 42) * 0.09) - t * 0.18) * 0.48;
      return h1 + h2 + h3 + h4;
    };

    const spawnLidarScan = (wx, wz) => {
      if (lidarScans.length >= 4) lidarScans.shift();
      lidarScans.push({ wx, wz, age: 0, life: 3.2, maxR: 36 });
    };

    const buildPcbScene = () => {
      pcbTileH = Math.max(height * 1.4, 980);
      const rng = createRng(isMobile ? 202607 : 202614);
      const routeCount = isMobile ? 8 : 16;
      pcbRoutes = [];

      const addRouteMeta = (pts, chIdx) => {
        const cum = [0];
        let total = 0;
        let minX = pts[0][0];
        let maxX = pts[0][0];
        let minY = pts[0][1];
        let maxY = pts[0][1];
        for (let i = 1; i < pts.length; i++) {
          total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          cum.push(total);
          if (pts[i][0] < minX) minX = pts[i][0];
          if (pts[i][0] > maxX) maxX = pts[i][0];
          if (pts[i][1] < minY) minY = pts[i][1];
          if (pts[i][1] > maxY) maxY = pts[i][1];
        }
        if (total < 120) return;
        pcbRoutes.push({ pts, cum, total, chIdx, rgb: channelRgb[chIdx], minX, maxX, minY, maxY });
      };

      const vertCount = isMobile ? 5 : 9;
      for (let i = 0; i < vertCount; i++) {
        const side = i % 2 === 0 ? 0 : 1;
        let x0;
        if (isMobile) {
          const lanes = [0.055, 0.14, 0.86, 0.945, 0.52];
          x0 = width * lanes[i % lanes.length];
        } else if (i < 6) {
          x0 = width * (side === 0 ? 0.035 + Math.floor(i / 2) * 0.055 : 0.965 - Math.floor(i / 2) * 0.055);
        } else {
          x0 = width * (0.28 + (i - 6) * 0.22);
        }
        const jog = (side === 0 ? 1 : -1) * (24 + rng() * (isMobile ? 28 : 56));
        const yA = pcbTileH * (0.14 + rng() * 0.2);
        const yB = yA + Math.abs(jog);
        const yC = pcbTileH * (0.56 + rng() * 0.16);
        const yD = yC + Math.abs(jog);
        addRouteMeta([[x0, 0], [x0, yA], [x0 + jog, yB], [x0 + jog, yC], [x0, yD], [x0, pcbTileH]], i % CHANNELS.length);
      }

      const horizCount = routeCount - vertCount;
      for (let j = 0; j < horizCount; j++) {
        const bandY = ((j + 0.55) / horizCount) * pcbTileH;
        const leftToRight = j % 2 === 0;
        const dir = leftToRight ? 1 : -1;
        const startX = leftToRight ? -10 : width + 10;
        const endX = leftToRight ? width + 10 : -10;
        const x1 = width * (leftToRight ? 0.2 + rng() * 0.16 : 0.8 - rng() * 0.16);
        const step = (rng() > 0.5 ? 1 : -1) * (26 + rng() * (isMobile ? 24 : 44));
        const x2 = x1 + dir * Math.abs(step);
        const x3 = width * (leftToRight ? 0.62 + rng() * 0.18 : 0.38 - rng() * 0.18);
        const x4 = x3 + dir * Math.abs(step);
        addRouteMeta([[startX, bandY], [x1, bandY], [x2, bandY + step], [x3, bandY + step], [x4, bandY], [endX, bandY]], (j + 1) % CHANNELS.length);
      }

      const packetCount = isMobile ? 10 : 18;
      pcbPackets = [];
      for (let k = 0; k < packetCount; k++) {
        const routeIdx = k % pcbRoutes.length;
        const r = pcbRoutes[routeIdx];
        const dist = rng() * r.total;
        pcbPackets.push({ routeIdx, dist, prevDist: dist, speed: 68 + rng() * 82, trail: 68 + rng() * 44, dir: k % 3 === 0 ? -1 : 1 });
      }
      pcbRings = [];
    };

    const buildSandScene = () => {
      const rng = createRng(isMobile ? 90421 : 90488);
      const count = isMobile ? 95 : 190;
      grains = [];
      for (let i = 0; i < count; i++) {
        const isTracer = rng() < 0.22;
        const chIdx = Math.floor(rng() * CHANNELS.length);
        const baseVx = (rng() - 0.5) * 14;
        const baseVy = 6 + rng() * 14;
        grains.push({
          x: rng() * width,
          y: rng() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          r: isTracer ? 1.7 + rng() * 0.9 : 1.2 + rng() * 1.1,
          isTracer,
          rgb: isTracer ? channelRgb[chIdx] : [186, 198, 214],
          baseAlpha: isTracer ? 0.52 + rng() * 0.24 : 0.28 + rng() * 0.16,
          energy: 0
        });
      }
    };

    const resize = () => {
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 360);
      isMobile = width < 768;

      lidarCols = isMobile ? 24 : 42;
      lidarRows = isMobile ? 24 : 30;
      const vCount = lidarCols * lidarRows;
      bufSX = new Float32Array(vCount);
      bufSY = new Float32Array(vCount);
      bufDepth = new Float32Array(vCount);
      bufHNorm = new Float32Array(vCount);
      bufScan = new Float32Array(vCount);
      bufCursor = new Float32Array(vCount);
      bufFade = new Float32Array(vCount);

      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildPcbScene();
      buildSandScene();
    };

    const computeTargetWeights = () => {
      const mid = height * 0.5;
      const band = Math.max(180, height * 0.28);
      const sysTop = elSystems ? elSystems.getBoundingClientRect().top : height * 3;
      const tlTop = elTimeline ? elTimeline.getBoundingClientRect().top : height * 6;
      const archTop = elArchive ? elArchive.getBoundingClientRect().top : height * 9;

      const wSys = smoothstep(-band, band, mid - sysTop);
      const wTl = smoothstep(-band, band, mid - tlTop);
      const wArch = smoothstep(-band, band, mid - archTop);

      return {
        lidar: Math.max(0, 1 - wSys),
        vectors: Math.max(0, wSys - wTl),
        pcb: Math.max(0, wTl - wArch),
        sand: Math.max(0, wArch)
      };
    };

    // --- Draw Scene 0: 3D LiDAR Terrain ---
    const drawLidarScene = (dtSec, weight) => {
      if (!isReducedMotion && dtSec > 0) {
        const zTravelNow = scrollY * 0.014 + simTime * 0.55;
        if (simTime - lastAutoScan >= 4.2) {
          lastAutoScan = simTime;
          spawnLidarScan(0, zTravelNow + 14);
        }
        if (Math.abs(scrollDelta) > 16 && simTime - lastScrollScan >= 0.65) {
          lastScrollScan = simTime;
          spawnLidarScan(0, zTravelNow + 16);
        }
        for (let i = lidarScans.length - 1; i >= 0; i--) {
          lidarScans[i].age += dtSec;
          if (lidarScans[i].age >= lidarScans[i].life) lidarScans.splice(i, 1);
        }
      }

      const docMax = Math.max(1, document.documentElement.scrollHeight - height);
      const scrollProgress = Math.max(0, Math.min(1, scrollY / docMax));
      const zTravel = scrollY * 0.014 + (isReducedMotion ? 0 : simTime * 0.55);
      const rowOffset = ((zTravel % lidarStepZ) + lidarStepZ) % lidarStepZ;
      const baseRowIdx = Math.floor(zTravel / lidarStepZ);
      const zFar = lidarZNear + (lidarRows - 1) * lidarStepZ;

      const targetYaw = finePointer && pointerActive && !isReducedMotion ? pointerNX * 0.14 : 0;
      const targetPitch = (isMobile ? 0.21 : 0.23) + scrollProgress * 0.14;
      const lerpF = dtSec > 0 ? Math.min(1, dtSec * 4.5) : 1;
      lidarYaw += (targetYaw - lidarYaw) * lerpF;
      lidarPitch += (targetPitch - lidarPitch) * lerpF;

      const targetProbeWX = pointerNX * ((lidarCols - 1) * lidarStepX * 0.44);
      const targetProbeWZ = zTravel + lidarZNear + (1 - Math.max(0.1, Math.min(0.95, pointerNY))) * (zFar - lidarZNear) * 0.78;
      probeWX += (targetProbeWX - probeWX) * lerpF;
      probeWZ += (targetProbeWZ - probeWZ) * lerpF;

      const cosY = Math.cos(lidarYaw);
      const sinY = Math.sin(lidarYaw);
      const cosP = Math.cos(lidarPitch);
      const sinP = Math.sin(lidarPitch);
      const camY = isMobile ? 5.6 : 5.4;
      const focal = isMobile ? width * 1.12 : Math.min(width, height) * 1.08;
      const horizonY = height * (isMobile ? 0.34 : 0.31);
      const halfSpanX = ((lidarCols - 1) * lidarStepX) * 0.5;
      const worldTime = isReducedMotion ? 0 : simTime;

      for (let row = 0; row < lidarRows; row++) {
        const wzRel = lidarZNear + row * lidarStepZ - rowOffset;
        const wz = (baseRowIdx + row) * lidarStepZ + lidarZNear;
        const fade = (1 - smoothstep(zFar * 0.56, zFar * 0.98, wzRel)) * smoothstep(lidarZNear * 0.65, lidarZNear * 1.65, wzRel);
        for (let col = 0; col < lidarCols; col++) {
          const idx = row * lidarCols + col;
          const wx = col * lidarStepX - halfSpanX;
          let h = getElevation(wx, wz, worldTime);
          let scanHit = 0;
          for (let s = 0; s < lidarScans.length; s++) {
            const sc = lidarScans[s];
            const band = Math.abs(Math.hypot(wx - sc.wx, wz - sc.wz) - (sc.age / sc.life) * sc.maxR);
            if (band < 2.1) {
              const hit = (1 - band / 2.1) * (1 - sc.age / sc.life);
              if (hit > scanHit) scanHit = hit;
            }
          }
          let cursorHit = 0;
          if (finePointer && pointerActive && !isReducedMotion) {
            const cdx = wx - probeWX;
            const cdz = wz - probeWZ;
            const cDistSq = cdx * cdx + cdz * cdz;
            if (cDistSq < 33.64) {
              const gauss = Math.exp(-cDistSq / 12.5);
              h += 0.85 * gauss;
              cursorHit = gauss;
            }
          }
          const dy = camY - h;
          const rx = wx * cosY - wzRel * sinY;
          const rz1 = wx * sinY + wzRel * cosY;
          const ry = dy * cosP - rz1 * sinP;
          const pz = dy * sinP + rz1 * cosP;
          if (pz <= 0.4) {
            bufDepth[idx] = -1;
            continue;
          }
          bufSX[idx] = width * 0.5 + (rx / pz) * focal;
          bufSY[idx] = horizonY + (ry / pz) * focal;
          bufDepth[idx] = pz;
          bufHNorm[idx] = Math.max(0, Math.min(1, (h + 2.8) / 5.6));
          bufScan[idx] = scanHit;
          bufCursor[idx] = cursorHit;
          bufFade[idx] = fade;
        }
      }

      ctx.save();
      ctx.globalAlpha = weight;
      const skyGrad = ctx.createRadialGradient(width * 0.5, horizonY + height * 0.08, 20, width * 0.5, horizonY + height * 0.14, width * 0.65);
      skyGrad.addColorStop(0, "rgba(45, 140, 255, 0.075)");
      skyGrad.addColorStop(0.55, "rgba(34, 211, 107, 0.025)");
      skyGrad.addColorStop(1, "rgba(5, 6, 8, 0)");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (let row = lidarRows - 1; row >= 0; row--) {
        for (let col = 0; col < lidarCols - 1; col++) {
          const i0 = row * lidarCols + col;
          const i1 = i0 + 1;
          if (bufDepth[i0] <= 0 || bufDepth[i1] <= 0) continue;
          const fade = (bufFade[i0] + bufFade[i1]) * 0.5;
          if (fade < 0.02) continue;
          const hNorm = (bufHNorm[i0] + bufHNorm[i1]) * 0.5;
          const energy = Math.max((bufScan[i0] + bufScan[i1]) * 0.5, (bufCursor[i0] + bufCursor[i1]) * 0.5);
          const rgb = COLOR_LUT[Math.round(hNorm * 64)];
          ctx.beginPath();
          ctx.moveTo(bufSX[i0], bufSY[i0]);
          ctx.lineTo(bufSX[i1], bufSY[i1]);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(0.9, fade * (0.15 + hNorm * 0.15 + energy * 0.62)).toFixed(3)})`;
          ctx.lineWidth = energy > 0.12 ? 1.55 : 0.95;
          ctx.stroke();
        }
      }
      for (let col = 0; col < lidarCols; col += 2) {
        for (let row = lidarRows - 1; row > 0; row--) {
          const i0 = row * lidarCols + col;
          const i1 = (row - 1) * lidarCols + col;
          if (bufDepth[i0] <= 0 || bufDepth[i1] <= 0) continue;
          const fade = (bufFade[i0] + bufFade[i1]) * 0.5;
          if (fade < 0.03) continue;
          const hNorm = (bufHNorm[i0] + bufHNorm[i1]) * 0.5;
          const energy = Math.max((bufScan[i0] + bufScan[i1]) * 0.5, (bufCursor[i0] + bufCursor[i1]) * 0.5);
          const rgb = COLOR_LUT[Math.round(hNorm * 64)];
          ctx.beginPath();
          ctx.moveTo(bufSX[i0], bufSY[i0]);
          ctx.lineTo(bufSX[i1], bufSY[i1]);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(0.75, fade * (0.075 + hNorm * 0.075 + energy * 0.45)).toFixed(3)})`;
          ctx.lineWidth = energy > 0.16 ? 1.25 : 0.75;
          ctx.stroke();
        }
      }
      for (let row = lidarRows - 1; row >= 0; row--) {
        for (let col = 0; col < lidarCols; col++) {
          const idx = row * lidarCols + col;
          const pz = bufDepth[idx];
          if (pz <= 0 || bufFade[idx] < 0.04) continue;
          const sx = bufSX[idx];
          const sy = bufSY[idx];
          if (sx < -16 || sx > width + 16 || sy < -16 || sy > height + 16) continue;
          const hNorm = bufHNorm[idx];
          const energy = Math.max(bufScan[idx], bufCursor[idx]);
          const rgb = COLOR_LUT[Math.round(hNorm * 64)];
          const r = Math.max(0.95, Math.min(2.35, (focal / pz) * 0.022)) + energy * 1.1;
          const alpha = Math.min(0.96, bufFade[idx] * (0.32 + hNorm * 0.34 + energy * 0.56));
          if (energy > 0.08) {
            ctx.beginPath();
            ctx.arc(sx, sy, r * 2.35, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(alpha * 0.22).toFixed(3)})`;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
      ctx.restore();
    };

    // --- Draw Scene 1: Interactive RFT Vector / Force Field ---
    const drawVectorsScene = (dtSec, weight) => {
      if (!isReducedMotion && dtSec > 0) {
        const targetTilt = Math.max(-0.9, Math.min(0.9, scrollDelta * 0.018));
        scrollTilt += (targetTilt - scrollTilt) * Math.min(1, dtSec * 8);
        scrollTilt *= Math.max(0, 1 - dtSec * 2.5);
        for (let i = vecWaves.length - 1; i >= 0; i--) {
          vecWaves[i].age += dtSec;
          if (vecWaves[i].age >= vecWaves[i].life) vecWaves.splice(i, 1);
        }
      }

      const pitch = isMobile ? 44 : 52;
      const offY = -((scrollY * 0.07) % pitch);
      const t = isReducedMotion ? 0 : simTime;
      const diagLen = width + height;
      const mobileWavePos = ((t % 5.5) / 5.5) * diagLen;

      ctx.save();
      ctx.globalAlpha = weight;
      ctx.lineCap = "round";

      for (let gy = offY - pitch * 0.5; gy <= height + pitch; gy += pitch) {
        for (let gx = pitch * 0.5; gx <= width + pitch * 0.5; gx += pitch) {
          let angle = Math.sin(gx * 0.0042 + t * 0.55) * 1.15 + Math.cos(gy * 0.0048 - t * 0.42) * 1.15 + scrollTilt;
          let energy = 0;

          if (finePointer && pointerActive && !isReducedMotion) {
            const dx = gx - pointerX;
            const dy = gy - pointerY;
            const dist = Math.hypot(dx, dy);
            if (dist < 220) {
              const p = 1 - dist / 220;
              const eased = p * p * (3 - 2 * p);
              const awayAngle = Math.atan2(dy, dx);
              angle = angle * (1 - eased) + awayAngle * eased;
              energy = Math.max(energy, eased);
            }
          } else if (!isReducedMotion) {
            const diagD = Math.abs((gx + gy) - mobileWavePos);
            if (diagD < 140) {
              const w = (1 - diagD / 140) * 0.72;
              energy = Math.max(energy, w);
              angle += w * 0.55;
            }
          }

          for (let w = 0; w < vecWaves.length; w++) {
            const wv = vecWaves[w];
            const ringR = (wv.age / wv.life) * wv.maxR;
            const dx = gx - wv.x;
            const dy = gy - wv.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - ringR);
            if (band < 72) {
              const hit = (1 - band / 72) * (1 - wv.age / wv.life);
              energy = Math.max(energy, hit);
              angle += (Math.atan2(dy, dx) - angle) * hit * 0.85;
            }
          }

          const len = (isMobile ? 10 : 12) + energy * 11;
          const half = len * 0.5;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          const x0 = gx - cosA * half;
          const y0 = gy - sinA * half;
          const x1 = gx + cosA * half;
          const y1 = gy + sinA * half;

          const normAngle = (((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
          const rgb = COLOR_LUT[Math.round(normAngle * 64)];
          const alpha = 0.2 + energy * 0.65;

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = energy > 0.2 ? 1.55 : 1.05;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(x1, y1, energy > 0.25 ? 1.9 : 1.25, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.min(0.95, alpha + 0.14).toFixed(3)})`;
          ctx.fill();
        }
      }
      ctx.restore();
    };

    // --- Draw Scene 2: Live 4-Channel PCB Signal-Bus ---
    const samplePcbRoute = (r, d) => {
      const clamped = Math.max(0, Math.min(r.total, d));
      for (let i = 1; i < r.cum.length; i++) {
        if (clamped <= r.cum[i] || i === r.cum.length - 1) {
          const segStart = r.cum[i - 1];
          const t = (clamped - segStart) / (r.cum[i] - segStart || 1);
          return [
            r.pts[i - 1][0] + (r.pts[i][0] - r.pts[i - 1][0]) * t,
            r.pts[i - 1][1] + (r.pts[i][1] - r.pts[i - 1][1]) * t
          ];
        }
      }
      return r.pts[0];
    };

    const drawPcbScene = (dtSec, weight) => {
      if (!isReducedMotion && dtSec > 0) {
        const targetBoost = Math.min(2.8, 1 + Math.abs(scrollDelta) * 0.045);
        pcbBoost += (targetBoost - pcbBoost) * Math.min(1, dtSec * 8);
        pcbBoost += (1 - pcbBoost) * Math.min(1, dtSec * 2.2);

        for (let i = 0; i < pcbPackets.length; i++) {
          const pkt = pcbPackets[i];
          const r = pcbRoutes[pkt.routeIdx];
          pkt.prevDist = pkt.dist;
          pkt.dist += pkt.speed * pcbBoost * pkt.dir * dtSec;
          for (let v = 1; v < r.cum.length - 1; v++) {
            const vd = r.cum[v];
            if (((pkt.dir > 0 && pkt.prevDist < vd && pkt.dist >= vd) || (pkt.dir < 0 && pkt.prevDist > vd && pkt.dist <= vd)) && pcbRings.length < 32) {
              pcbRings.push({ x: r.pts[v][0], y: r.pts[v][1], rgb: r.rgb, age: 0, life: 0.45 });
            }
          }
          if (pkt.dir > 0 && pkt.dist > r.total + pkt.trail) pkt.dist = pkt.prevDist = -pkt.trail;
          else if (pkt.dir < 0 && pkt.dist < -pkt.trail) pkt.dist = pkt.prevDist = r.total + pkt.trail;
        }
        for (let i = pcbRings.length - 1; i >= 0; i--) {
          pcbRings[i].age += dtSec;
          if (pcbRings[i].age >= pcbRings[i].life) pcbRings.splice(i, 1);
        }
      }

      const drawTile = (offsetY) => {
        for (let i = 0; i < pcbRoutes.length; i++) {
          const r = pcbRoutes[i];
          if (r.maxY + offsetY < -20 || r.minY + offsetY > height + 20) continue;
          ctx.beginPath();
          ctx.moveTo(r.pts[0][0], r.pts[0][1] + offsetY);
          for (let p = 1; p < r.pts.length; p++) ctx.lineTo(r.pts[p][0], r.pts[p][1] + offsetY);
          ctx.strokeStyle = "rgba(255, 255, 255, 0.065)";
          ctx.lineWidth = 1.05;
          ctx.stroke();

          if (pointerActive && finePointer && !isReducedMotion) {
            const dx = Math.max(r.minX - pointerX, 0, pointerX - r.maxX);
            const dy = Math.max(r.minY + offsetY - pointerY, 0, pointerY - (r.maxY + offsetY));
            if (Math.hypot(dx, dy) < 185) {
              for (let p = 1; p < r.pts.length; p++) {
                const ax = r.pts[p - 1][0], ay = r.pts[p - 1][1] + offsetY;
                const bx = r.pts[p][0], by = r.pts[p][1] + offsetY;
                const vx = bx - ax, vy = by - ay;
                const proj = Math.max(0, Math.min(1, ((pointerX - ax) * vx + (pointerY - ay) * vy) / (vx * vx + vy * vy || 1)));
                const dist = Math.hypot(pointerX - (ax + vx * proj), pointerY - (ay + vy * proj));
                if (dist < 185) {
                  ctx.beginPath();
                  ctx.moveTo(ax, ay);
                  ctx.lineTo(bx, by);
                  ctx.strokeStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${((1 - dist / 185) * 0.44).toFixed(3)})`;
                  ctx.lineWidth = 1.6;
                  ctx.stroke();
                }
              }
            }
          }

          for (let v = 1; v < r.pts.length - 1; v++) {
            const vx = r.pts[v][0], vy = r.pts[v][1] + offsetY;
            if (vy < -16 || vy > height + 16) continue;
            let prox = 0;
            if (pointerActive && finePointer && !isReducedMotion) {
              const d = Math.hypot(pointerX - vx, pointerY - vy);
              if (d < 185) prox = 1 - d / 185;
            }
            ctx.beginPath();
            ctx.arc(vx, vy, 2.7, 0, Math.PI * 2);
            ctx.fillStyle = "#050608";
            ctx.fill();
            ctx.lineWidth = 1.15;
            ctx.strokeStyle = prox > 0.04 ? `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${(0.22 + prox * 0.65).toFixed(3)})` : "rgba(255, 255, 255, 0.16)";
            ctx.stroke();
          }
        }

        if (!isReducedMotion) {
          for (let i = 0; i < pcbPackets.length; i++) {
            const pkt = pcbPackets[i];
            const r = pcbRoutes[pkt.routeIdx];
            const head = samplePcbRoute(r, pkt.dist);
            const hy = head[1] + offsetY;
            if (hy < -140 || hy > height + 140) continue;
            const tailStart = pkt.dist - pkt.dir * pkt.trail;
            for (let s = 0; s < 6; s++) {
              const d0 = tailStart + (pkt.dir * pkt.trail * s) / 6;
              const d1 = tailStart + (pkt.dir * pkt.trail * (s + 1)) / 6;
              if ((d0 < 0 && d1 < 0) || (d0 > r.total && d1 > r.total)) continue;
              const p0 = samplePcbRoute(r, d0);
              const p1 = samplePcbRoute(r, d1);
              ctx.beginPath();
              ctx.moveTo(p0[0], p0[1] + offsetY);
              ctx.lineTo(p1[0], p1[1] + offsetY);
              ctx.strokeStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, ${(((s + 1) / 6) * 0.72).toFixed(3)})`;
              ctx.lineWidth = 1.85;
              ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(head[0], hy, 6.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, 0.22)`;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(head[0], hy, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r.rgb[0]}, ${r.rgb[1]}, ${r.rgb[2]}, 0.96)`;
            ctx.fill();
          }
          for (let i = 0; i < pcbRings.length; i++) {
            const rg = pcbRings[i];
            const ry = rg.y + offsetY;
            if (ry < -24 || ry > height + 24) continue;
            const t = rg.age / rg.life;
            ctx.beginPath();
            ctx.arc(rg.x, ry, 3 + t * 9, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${rg.rgb[0]}, ${rg.rgb[1]}, ${rg.rgb[2]}, ${((1 - t) * 0.56).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
      };

      ctx.save();
      ctx.globalAlpha = weight;
      const dotPitch = 48;
      const dotOff = -((scrollY * 0.08) % dotPitch);
      ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
      for (let gx = 24; gx < width; gx += dotPitch) {
        for (let gy = dotOff; gy < height + dotPitch; gy += dotPitch) {
          ctx.fillRect(gx, gy, 1, 1);
        }
      }
      const rawOff = -((scrollY * 0.16) % pcbTileH);
      drawTile(rawOff);
      drawTile(rawOff + pcbTileH);
      if (rawOff > 0) drawTile(rawOff - pcbTileH);
      ctx.restore();
    };

    // --- Draw Scene 3: Granular Sand Wake Field ---
    const drawSandScene = (dtSec, weight) => {
      if (!isReducedMotion && dtSec > 0) {
        for (let i = sandRipples.length - 1; i >= 0; i--) {
          sandRipples[i].age += dtSec;
          if (sandRipples[i].age >= sandRipples[i].life) sandRipples.splice(i, 1);
        }

        const dragY = Math.max(-220, Math.min(220, -scrollDelta * 5.2));
        for (let i = 0; i < grains.length; i++) {
          const g = grains[i];
          g.energy = Math.max(0, g.energy - dtSec * 1.45);
          g.vy += (g.baseVy + dragY * 0.25 - g.vy) * Math.min(1, dtSec * 3.2);
          g.vx += (g.baseVx - g.vx) * Math.min(1, dtSec * 2.8);

          if (finePointer && pointerActive) {
            const dx = g.x - pointerX;
            const dy = g.y - pointerY;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < 120) {
              const f = (1 - d / 120);
              const push = f * f * 420 * dtSec;
              g.vx += (dx / d) * push;
              g.vy += (dy / d) * push;
              g.energy = Math.max(g.energy, f);
            }
          }

          for (let r = 0; r < sandRipples.length; r++) {
            const rp = sandRipples[r];
            const ringR = (rp.age / rp.life) * 130;
            const dx = g.x - rp.x;
            const dy = g.y - rp.y;
            const d = Math.hypot(dx, dy);
            const band = Math.abs(d - ringR);
            if (d > 1 && band < 32) {
              const f = (1 - band / 32) * (1 - rp.age / rp.life);
              g.vx += (dx / d) * f * 240 * dtSec;
              g.vy += (dy / d) * f * 240 * dtSec;
              g.energy = Math.max(g.energy, f);
            }
          }

          g.x += g.vx * dtSec;
          g.y += g.vy * dtSec;
          if (g.x < -8) g.x = width + 8;
          else if (g.x > width + 8) g.x = -8;
          if (g.y < -8) g.y = height + 8;
          else if (g.y > height + 8) g.y = -8;
        }
      }

      ctx.save();
      ctx.globalAlpha = weight;

      // Subtle short local force-chain ticks ONLY between actively displaced wake grains
      const active = [];
      for (let i = 0; i < grains.length; i++) {
        const g = grains[i];
        if (g.energy > 0.22) active.push(g);
        const alpha = Math.min(0.95, g.baseAlpha + g.energy * 0.45);
        if (g.isTracer && g.energy > 0.12) {
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.r * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${g.rgb[0]}, ${g.rgb[1]}, ${g.rgb[2]}, ${(alpha * 0.22).toFixed(3)})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r + g.energy * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${g.rgb[0]}, ${g.rgb[1]}, ${g.rgb[2]}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.lineWidth = 0.85;
      for (let i = 0; i < active.length; i++) {
        const a = active[i];
        for (let j = i + 1; j < active.length; j++) {
          const b = active[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d <= 28) {
            const alpha = (1 - d / 28) * Math.min(a.energy, b.energy) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${a.rgb[0]}, ${a.rgb[1]}, ${a.rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    };

    const renderFrame = (dtSec) => {
      frames += 1;
      scrollY = window.scrollY || 0;
      scrollDelta = scrollY - lastScrollY;
      lastScrollY = scrollY;
      if (!isReducedMotion && dtSec > 0) simTime += dtSec;

      const targetW = computeTargetWeights();
      const lerpF = dtSec > 0 ? Math.min(1, dtSec * 7) : 1;
      weights.lidar += (targetW.lidar - weights.lidar) * lerpF;
      weights.vectors += (targetW.vectors - weights.vectors) * lerpF;
      weights.pcb += (targetW.pcb - weights.pcb) * lerpF;
      weights.sand += (targetW.sand - weights.sand) * lerpF;

      dominant = "lidar";
      let maxW = weights.lidar;
      if (weights.vectors > maxW) { dominant = "vectors"; maxW = weights.vectors; }
      if (weights.pcb > maxW) { dominant = "pcb"; maxW = weights.pcb; }
      if (weights.sand > maxW) { dominant = "sand"; }

      ctx.clearRect(0, 0, width, height);
      if (weights.lidar > 0.015) drawLidarScene(dtSec, weights.lidar);
      if (weights.vectors > 0.015) drawVectorsScene(dtSec, weights.vectors);
      if (weights.pcb > 0.015) drawPcbScene(dtSec, weights.pcb);
      if (weights.sand > 0.015) drawSandScene(dtSec, weights.sand);
    };

    resize();
    spawnLidarScan(0, 14);
    renderFrame(0);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (isReducedMotion) renderFrame(0);
      }, 160);
    });

    if (isReducedMotion) {
      let scrollRedrawQueued = false;
      window.addEventListener("scroll", () => {
        if (scrollRedrawQueued) return;
        scrollRedrawQueued = true;
        requestAnimationFrame(() => {
          scrollRedrawQueued = false;
          renderFrame(0);
        });
      }, { passive: true });
    } else {
      if (finePointer) {
        window.addEventListener("pointermove", (e) => {
          pointerX = e.clientX;
          pointerY = e.clientY;
          pointerNX = (e.clientX / Math.max(width, 1)) * 2 - 1;
          pointerNY = e.clientY / Math.max(height, 1);
          pointerActive = true;
        }, { passive: true });
        window.addEventListener("pointerleave", () => { pointerActive = false; });
      }

      window.addEventListener("pointerdown", (e) => {
        const x = typeof e.clientX === "number" ? e.clientX : width * 0.5;
        const y = typeof e.clientY === "number" ? e.clientY : height * 0.5;
        if (weights.lidar > 0.15) {
          const zTravelNow = (window.scrollY || 0) * 0.014 + simTime * 0.55;
          const nx = (x / Math.max(width, 1)) * 2 - 1;
          const ny = y / Math.max(height, 1);
          spawnLidarScan(nx * ((lidarCols - 1) * lidarStepX * 0.44), zTravelNow + lidarZNear + (1 - Math.max(0.1, Math.min(0.95, ny))) * ((lidarRows - 1) * lidarStepZ) * 0.78);
        }
        if (weights.vectors > 0.15) {
          if (vecWaves.length >= 3) vecWaves.shift();
          vecWaves.push({ x, y, age: 0, life: 1.4, maxR: Math.max(width, height) * 0.65 });
        }
        if (weights.pcb > 0.15) {
          pcbBoost = 2.8;
          if (pcbRoutes.length && pcbRings.length < 32) {
            const rr = pcbRoutes[Math.floor((frames % pcbRoutes.length))];
            pcbRings.push({ x, y, rgb: rr.rgb, age: 0, life: 0.48 });
          }
        }
        if (weights.sand > 0.15) {
          if (sandRipples.length >= 3) sandRipples.shift();
          sandRipples.push({ x, y, age: 0, life: 0.85 });
        }
      }, { passive: true });
    }

    window.__BG_ADAPTIVE__ = {
      getStats: () => ({
        mode: "adaptive-4",
        dominant,
        weights: {
          lidar: Number(weights.lidar.toFixed(3)),
          vectors: Number(weights.vectors.toFixed(3)),
          pcb: Number(weights.pcb.toFixed(3)),
          sand: Number(weights.sand.toFixed(3))
        },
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
    initAdaptiveBackground(true, null);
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

    // Start 4-scene scroll-adaptive background (LiDAR -> RFT Vectors -> PCB Bus -> Sand Wake)
    initAdaptiveBackground(false, gsapLib);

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
