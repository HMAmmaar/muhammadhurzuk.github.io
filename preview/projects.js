/* ==========================================================================
   PROJECT DATASET, INTERACTIVE VIDEO PROJECT MAP & ARCHIVE FILTER
   Source: github.com/HMAmmaar & local UCL Robotics Projects
   ========================================================================== */

const FEATURED_SYSTEMS = [
  {
    id: "01",
    shortName: "Spot Litter Fleet",
    year: "2026",
    category: "robotics",
    domains: ["robotics", "simulation"],
    channel: "blue",
    pos: { x: 20, y: 19 },
    links: ["02", "05", "04"],
    domain: "Autonomous Fleet · MuJoCo 4.0",
    title: "Highams Park Autonomous Spot Fleet (ECO SWARM)",
    summary:
      "Architected a 1:1 3D MuJoCo 4.0 park simulation for UCL AgentVerse 2026 coordinating five Spot robots to locate, grasp, and sort litter autonomously. Engineered the multi-robot task allocation, vision-language inference pipeline, and live radar dashboard.",
    metrics: [
      { k: "Terrain", v: "630 × 1004 m" },
      { k: "Fleet", v: "5 robots · 15 m" },
      { k: "Telemetry", v: "15 Hz ZMQ" }
    ],
    stack: ["Python", "MuJoCo 4.0", "Modal GPU", "PaliGemma-3B", "FastAPI", "ZeroMQ"],
    media: {
      type: "video",
      src: "../assets/spot-fleet-mujoco.webm",
      poster: "../assets/spot-fleet-mujoco.png",
      alt: "Live MuJoCo 4.0 simulation of five Boston Dynamics Spot robots patrolling Highams Park and grasping litter with a 7-DOF arm"
    },
    repoUrl: "https://github.com/HMAmmaar/Spot-Litter-Picking-Robot"
  },
  {
    id: "02",
    shortName: "granular_mujoco",
    year: "2026",
    category: "robotics",
    domains: ["simulation", "robotics"],
    channel: "yellow",
    pos: { x: 52, y: 19 },
    links: ["01", "03"],
    domain: "Open-Source Physics Plugin · MuJoCo",
    title: "granular_mujoco: 3D Granular & RFT Simulator",
    summary:
      "Built an open-source granular soil physics engine for MuJoCo that lets any robot model simulate and visualize subsurface sand forces in real time. Validated across five published terramechanics benchmarks to guide hardware design iterations.",
    metrics: [
      { k: "Validation", v: "5/5 benchmarks" },
      { k: "Efficiency", v: "COT 4.05" },
      { k: "Peak torque", v: "0.57 N·m" }
    ],
    stack: ["Python", "MuJoCo", "3D RFT", "KKT Solver", "NumPy", "Pytest"],
    media: {
      type: "video",
      src: "../assets/granular-mujoco-sim.webm",
      alt: "Live MuJoCo 3D Resistive Force Theory simulation showing real-time telemetry HUD and 3D granular force-vector arrows"
    },
    repoUrl: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    id: "06",
    shortName: "F1 Car CAD",
    year: "2026",
    category: "hardware",
    domains: ["cad"],
    channel: "yellow",
    pos: { x: 82, y: 19 },
    links: ["03", "07"],
    domain: "Mechanical CAD · Onshape Assembly",
    title: "F1 Car CAD: Aerodynamic Chassis & Wings",
    summary:
      "Modeled a complete Formula 1 chassis in Onshape with 615K-triangle surface detail across four aerodynamic sub-assemblies. Features multi-element front and rear wings, sculpted sidepods, cockpit halo, and suspension wheel hubs.",
    metrics: [
      { k: "Mesh", v: "615k triangles" },
      { k: "Platform", v: "Onshape 3D" },
      { k: "Aero", v: "4 sub-assemblies" }
    ],
    stack: ["Onshape CAD", "3D Surface Modeling", "STL Assembly", "Aero Packaging"],
    media: {
      type: "image",
      src: "../assets/f1-car-cad.png",
      alt: "Studio 3D render of Muhammad Hurzuk's Onshape F1 Car CAD STL model"
    },
    repoUrl: "https://github.com/HMAmmaar/CAD-projects"
  },
  {
    id: "05",
    shortName: "X-Drive Robot",
    year: "2025",
    category: "robotics",
    domains: ["robotics"],
    channel: "blue",
    pos: { x: 20, y: 52 },
    links: ["01"],
    domain: "Science Fair 2025 · Holonomic Robotics",
    title: "Holonomic X-Drive Robot",
    summary:
      "Built a full-scale omnidirectional VEX V5 robot capable of instantaneous 360-degree strafing and zero-radius turning on the workshop floor. Paired the agile chassis with an active rubber-band intake and high-speed dual-flywheel launcher.",
    metrics: [
      { k: "Geometry", v: "45° X-Drive" },
      { k: "Drive", v: "4 omni wheels" },
      { k: "Motion", v: "3-DOF planar" }
    ],
    stack: ["VEX V5", "Holonomic X-Drive", "Intake & Flywheel", "Python", "CAD / DXF"],
    media: {
      type: "video",
      src: "../assets/x-drive-robot.webm",
      alt: "Workshop bench test of the Science Fair 2025 VEX V5 holonomic X-Drive robot showing spinning flywheels and omnidirectional chassis motion"
    },
    repoUrl: "https://github.com/HMAmmaar/Science-Fair-2025"
  },
  {
    id: "03",
    shortName: "Karting Line Solver",
    year: "2026",
    category: "algorithms",
    domains: ["simulation", "software"],
    channel: "green",
    wip: true,
    pos: { x: 52, y: 52 },
    links: ["02", "06", "07"],
    domain: "Optimal Control · CasADi & IPOPT",
    title: "Karting Track Line Solver",
    summary:
      "Built a minimum-lap-time trajectory optimizer for TeamSport Docklands that computes the fastest 3D racing line across ground and mezzanine decks. Models warm and cold tyre grip regimes with live speed, lateral G, and elevation telemetry.",
    metrics: [
      { k: "Solver", v: "CasADi IPOPT" },
      { k: "Optimal lap", v: "42.18 s warm" },
      { k: "Discretization", v: "416 nodes · 3D" }
    ],
    stack: ["Python", "CasADi", "IPOPT", "NumPy", "Node.js"],
    media: {
      type: "video",
      src: "../assets/karting-line-solver.webm",
      alt: "Live interactive 3D simulation of the CasADi 3.8.2 and IPOPT minimum-lap-time racing line solver tracing TeamSport Docklands circuit"
    },
    repoUrl: "https://github.com/HMAmmaar/karting-track-line-solver"
  },
  {
    id: "07",
    shortName: "F1 Car Simulator",
    year: "2026",
    category: "algorithms",
    domains: ["simulation", "software"],
    channel: "green",
    pos: { x: 82, y: 52 },
    links: ["03", "06", "04"],
    domain: "Motorsport Simulation · Python & Pygame",
    title: "Python F1 Car Simulator",
    summary:
      "Developed a 120 Hz circuit racing simulator in Python with custom F1 liveries, multi-track selection, and an autonomous AI opponent. Includes pixel-accurate boundary collisions, a zoomed chase camera, live gap telemetry, and a track minimap.",
    metrics: [
      { k: "Release", v: "v5 final" },
      { k: "Tick rate", v: "120 Hz" },
      { k: "Features", v: "AI + minimap" }
    ],
    stack: ["Python", "Pygame", "Waypoint AI", "Collision Masks", "Telemetry HUD"],
    media: {
      type: "video",
      src: "../assets/f1-simulator-gameplay.webm",
      alt: "Live gameplay video of the Python F1 Car Simulator showing F1 cars racing around the circuit with live gap timer and minimap"
    },
    repoUrl: "https://github.com/HMAmmaar/Python-F1-Car-Simulator-"
  },
  {
    id: "04",
    shortName: "Relic Rush (C11)",
    year: "2026",
    category: "algorithms",
    domains: ["software"],
    channel: "red",
    pos: { x: 52, y: 84 },
    links: ["01", "07"],
    domain: "Systems Programming · C11 & Pathfinding",
    title: "Relic Rush: Fog-Aware Multi-Algorithm Engine",
    summary:
      "Engineered a real-time C11 terminal game pitting human players against autonomous BFS, Dijkstra, and A* bots under limited fog-of-war visibility. Built with strict pedantic compilation, custom ASCII interfaces, and five scaling procedural arenas.",
    metrics: [
      { k: "Planners", v: "BFS, Dijkstra, A*" },
      { k: "Standard", v: "C11 pedantic" },
      { k: "Arenas", v: "5 dynamic" }
    ],
    stack: ["C11", "ncurses", "A*", "Dijkstra", "BFS", "Makefile"],
    media: {
      type: "video",
      src: "../assets/relic-rush-gameplay.webm",
      alt: "Live terminal gameplay capture of Relic Rush running in C11 and ncurses"
    },
    repoUrl: "https://github.com/HMAmmaar/Relic-Rush-Assesment-5"
  }
];

const REPOSITORY_INDEX = [
  {
    year: "2026",
    category: "hardware",
    name: "burrowing-robot-cad",
    description:
      "Complete v6.1 CAD & fabrication package for UCL COMP0205: 25 STL parts, Bambu Lab .3mf plates, laser-cut DXF profiles, Fusion 360 Python scripts, and assembly manual.",
    domain: "Mechanical CAD / v6.1",
    stack: "Fusion 360 · Python · STL · DXF",
    url: "https://github.com/HMAmmaar/burrowing-robot-cad"
  },
  {
    year: "2026",
    category: "robotics",
    name: "granular_mujoco (mujoco_sand_sim)",
    description:
      "Open-source 3D Resistive Force Theory (RFT) & KKT granular soil physics plugin for MuJoCo, validated across 5 benchmarks and 22 burrowing iterations.",
    domain: "Terramechanics / Sim",
    stack: "Python · MuJoCo · NumPy · Pytest",
    url: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    year: "2026",
    category: "robotics",
    name: "Spot-Litter-Picking-Robot",
    description:
      "Autonomous 5-robot Boston Dynamics Spot park-cleaning fleet in a 1:1 MuJoCo 4.0 Highams Park digital twin built for UCL AgentVerse 2026.",
    domain: "Legged Robotics / VLM",
    stack: "Python · MuJoCo · Modal · FastAPI · ZMQ",
    url: "https://github.com/HMAmmaar/Spot-Litter-Picking-Robot"
  },
  {
    year: "2026",
    category: "algorithms",
    name: "Karting Track Racing Line Solver (karting-track-line-solver)",
    wip: true,
    description:
      "3D geometry & CasADi 3.8.2 / IPOPT minimum-lap-time racing line optimizer (N = 416 nodes, 3.5 m mezzanine ramps, 42.18 s warm lap) for TeamSport Docklands.",
    domain: "Optimal Control / OCP",
    stack: "Python · CasADi · IPOPT · NumPy · Node.js",
    url: "https://github.com/HMAmmaar/karting-track-line-solver"
  },
  {
    year: "2026",
    category: "algorithms",
    name: "Relic Rush",
    description:
      "Fog-aware C11 terminal engine comparing BFS, Dijkstra, and trap-weighted A* against human players in ncurses.",
    domain: "Algorithms / C11",
    stack: "C11 · ncurses · GCC · Make",
    url: "https://github.com/HMAmmaar/Relic-Rush-Assesment-5"
  },
  {
    year: "2026",
    category: "software",
    name: "Allergen Scan (allergenscan)",
    wip: true,
    description:
      "Mobile-first, evidence-based allergen and halal menu verification aid with modular TypeScript architecture.",
    domain: "Applied Software",
    stack: "TypeScript · Next.js · Vitest",
    url: "https://github.com/HMAmmaar/allergenscan"
  },
  {
    year: "2026",
    category: "software",
    name: "BuildScout",
    description:
      "Built at UCL Build Night (UCL AI Society × TinyFish): live-web engineering project discovery and personalized build-path generator.",
    domain: "AI Tooling / Hackathon",
    stack: "JavaScript · TinyFish · GitHub Analysis",
    url: "https://github.com/HMAmmaar/BuildScout"
  },
  {
    year: "2026",
    category: "hardware",
    name: "CAD-projects",
    description:
      "Mechanical CAD assemblies and fabrication-ready DXF engineering drawings for the Onshape F1 Car and Holonomic X-Drive robot.",
    domain: "Mechanical CAD",
    stack: "Onshape · STL · DXF",
    url: "https://github.com/HMAmmaar/CAD-projects"
  },
  {
    year: "2026",
    category: "algorithms",
    name: "Python-F1-Car-Simulator-",
    description:
      "Five-iteration Pygame racing simulator featuring AI opponent pathing, boundary collision handling, lap telemetry, and leaderboards.",
    domain: "Simulation / Python",
    stack: "Python · Pygame",
    url: "https://github.com/HMAmmaar/Python-F1-Car-Simulator-"
  },
  {
    year: "2025",
    category: "robotics",
    name: "Science-Fair-2025",
    description:
      "Science Fair 2025 holonomic X-Drive robotics hardware & Python control codebase.",
    domain: "Holonomic Robotics",
    stack: "Python · VEX V5 · X-Drive",
    url: "https://github.com/HMAmmaar/Science-Fair-2025"
  }
];

const CHANNEL_HEX = {
  blue: "#2D8CFF",
  yellow: "#F5C400",
  green: "#22D36B",
  red: "#FF3B30"
};

if (typeof window !== "undefined") {
  window.PORTFOLIO_DATA = { FEATURED_SYSTEMS, REPOSITORY_INDEX };

  document.addEventListener("DOMContentLoaded", () => {
    // ======================================================================
    // 1. Archive Table Domain Filter (clean 10-row list at bottom)
    // ======================================================================
    const archiveButtons = document.querySelectorAll(".archive-controls .filter-btn[data-filter]");
    const archiveRows = document.querySelectorAll("#archive-list .archive-row");
    if (archiveButtons.length && archiveRows.length) {
      archiveButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const filter = btn.dataset.filter || "all";
          archiveButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          archiveRows.forEach((row) => {
            const matches = filter === "all" || row.dataset.category === filter;
            row.classList.toggle("is-hidden", !matches);
          });
          if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
            window.ScrollTrigger.refresh();
          }
        });
      });
    }

    // ======================================================================
    // 2. Interactive 2D Video Project Map (#systems)
    // ======================================================================
    const mapShell = document.getElementById("systems-map-shell");
    const gridBoard = document.getElementById("projects-board");
    const viewButtons = document.querySelectorAll("[data-systems-view]");
    const filterButtons = document.querySelectorAll("[data-board-filter]");
    const mapCanvas = document.getElementById("systems-map-canvas");
    const mapStage = document.getElementById("systems-map-stage");
    const wiresSvg = document.getElementById("systems-map-wires");
    const nodesHost = document.getElementById("systems-map-nodes");
    const inspector = document.getElementById("systems-inspector");
    const zoomInBtn = document.getElementById("sys-zoom-in");
    const zoomOutBtn = document.getElementById("sys-zoom-out");
    const zoomResetBtn = document.getElementById("sys-zoom-reset");

    if (!mapCanvas || !nodesHost || !inspector) return;

    let activeFilter = "all";
    let selectedId = FEATURED_SYSTEMS[0].id;
    let hoveredId = null;
    let scale = 1;
    let panX = 0;
    let panY = 0;

    const sysById = Object.fromEntries(FEATURED_SYSTEMS.map((s) => [s.id, s]));

    // Deduplicated undirected edge list
    const edges = [];
    const seen = new Set();
    FEATURED_SYSTEMS.forEach((sys) => {
      (sys.links || []).forEach((tid) => {
        if (!sysById[tid]) return;
        const key = [sys.id, tid].sort().join("::");
        if (seen.has(key)) return;
        seen.add(key);
        edges.push({ a: sys, b: sysById[tid], key });
      });
    });

    const SVG_NS = "http://www.w3.org/2000/svg";
    const edgeEls = [];
    const nodeEls = new Map();

    // Orthogonal 4-channel PCB bus wires inside 1000x540 viewBox
    if (wiresSvg) {
      wiresSvg.innerHTML = "";
      edges.forEach((edge, idx) => {
        const x1 = edge.a.pos.x * 10;
        const y1 = edge.a.pos.y * 5.4;
        const x2 = edge.b.pos.x * 10;
        const y2 = edge.b.pos.y * 5.4;
        const midX = x1 + (x2 - x1) * (0.5 + ((idx % 3) - 1) * 0.05);
        const d = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;

        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "repo-wire");
        path.setAttribute("stroke", CHANNEL_HEX[edge.a.channel] || "#2D8CFF");
        path.setAttribute("stroke-width", "1.7");
        path.setAttribute("stroke-linecap", "square");
        path.setAttribute("stroke-linejoin", "miter");

        const via = document.createElementNS(SVG_NS, "circle");
        via.setAttribute("cx", String(midX));
        via.setAttribute("cy", String(y2));
        via.setAttribute("r", "3.4");
        via.setAttribute("fill", "#050608");
        via.setAttribute("stroke", CHANNEL_HEX[edge.a.channel] || "#2D8CFF");
        via.setAttribute("stroke-width", "1.5");
        via.setAttribute("class", "repo-wire-via");

        wiresSvg.appendChild(path);
        wiresSvg.appendChild(via);
        edgeEls.push({ edge, path, via });
      });
    }

    // Build visual thumbnail project nodes
    nodesHost.innerHTML = "";
    FEATURED_SYSTEMS.forEach((sys) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sys-node repo-node repo-node--${sys.channel}`;
      btn.dataset.sysId = sys.id;
      btn.style.left = `${sys.pos.x}%`;
      btn.style.top = `${sys.pos.y}%`;
      btn.setAttribute("aria-pressed", String(sys.id === selectedId));

      const thumbHtml =
        sys.media.type === "video"
          ? `<video class="sys-node-thumb" src="${sys.media.src}"${sys.media.poster ? ` poster="${sys.media.poster}"` : ""} muted playsinline preload="metadata" aria-hidden="true"></video>`
          : `<img class="sys-node-thumb" src="${sys.media.src}" alt="" loading="lazy">`;

      btn.innerHTML = `
        <span class="sys-node-media">${thumbHtml}</span>
        <span class="repo-node-text">
          <span class="sys-node-head">
            <span class="repo-node-led" style="background:${CHANNEL_HEX[sys.channel]}"></span>
            <span class="repo-node-name">${sys.shortName}${sys.wip ? ' <span class="repo-node-wip">WIP</span>' : ""}</span>
          </span>
          <span class="repo-node-meta">${sys.year} · ${sys.domains.join(" / ")}</span>
        </span>
      `;

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectSystem(sys.id, true);
      });
      btn.addEventListener("pointerenter", () => {
        hoveredId = sys.id;
        syncHighlights();
      });
      btn.addEventListener("pointerleave", () => {
        hoveredId = null;
        syncHighlights();
      });

      nodesHost.appendChild(btn);
      nodeEls.set(sys.id, btn);
    });

    const matchesFilter = (sys) => activeFilter === "all" || sys.domains.includes(activeFilter);

    const syncHighlights = () => {
      const focusId = hoveredId || selectedId;
      const focusSys = sysById[focusId];
      const neighbors = new Set(focusSys ? [focusId, ...(focusSys.links || [])] : []);

      FEATURED_SYSTEMS.forEach((sys) => {
        const el = nodeEls.get(sys.id);
        if (!el) return;
        const ok = matchesFilter(sys);
        const isSel = sys.id === selectedId;
        const isConn = neighbors.has(sys.id);

        el.classList.toggle("is-selected", isSel);
        el.classList.toggle("is-connected", isConn && !isSel);
        el.classList.toggle("is-dimmed", !ok || (!isConn && hoveredId !== null));
        el.setAttribute("aria-pressed", String(isSel));
      });

      edgeEls.forEach(({ edge, path, via }) => {
        const touches = edge.a.id === focusId || edge.b.id === focusId;
        const ok = matchesFilter(edge.a) || matchesFilter(edge.b);
        path.classList.toggle("is-active", touches);
        path.classList.toggle("is-dimmed", !ok || !touches);
        via.classList.toggle("is-active", touches);
        via.classList.toggle("is-dimmed", !ok || !touches);
      });
    };

    const renderInspector = (sys, animate = false) => {
      const accent = CHANNEL_HEX[sys.channel] || "#F5C400";
      inspector.style.setProperty("--insp-accent", accent);

      const mediaHtml =
        sys.media.type === "video"
          ? `<video class="sys-insp-video" src="${sys.media.src}"${sys.media.poster ? ` poster="${sys.media.poster}"` : ""} autoplay muted loop playsinline preload="auto" aria-label="${sys.media.alt}"></video>`
          : `<img class="sys-insp-video" src="${sys.media.src}" alt="${sys.media.alt}">`;

      const metricsHtml = (sys.metrics || [])
        .map(
          (m) => `
          <div class="sys-insp-metric">
            <span class="system-metric-k">${m.k}</span>
            <span class="system-metric-v">${m.v}</span>
          </div>`
        )
        .join("");

      const stackHtml = (sys.stack || [])
        .map((s) => `<span class="spec-pill">${s}</span>`)
        .join("");

      const connHtml = (sys.links || [])
        .map((id) => sysById[id])
        .filter(Boolean)
        .map(
          (r) => `
          <button type="button" class="repo-conn-chip" data-jump-sys="${r.id}">
            <span class="conn-dot" style="background:${CHANNEL_HEX[r.channel]}"></span>
            <span>${r.shortName}</span>
          </button>`
        )
        .join("");

      inspector.innerHTML = `
        <div class="repo-insp-inner">
          <div class="sys-insp-media">${mediaHtml}</div>
          <div class="repo-insp-top">
            <span class="repo-insp-domain" style="color:${accent}">${sys.domain}</span>
            <span class="repo-insp-year">${sys.year}${sys.wip ? " · WIP" : ""}</span>
          </div>
          <h3 class="serif-heading repo-insp-title">${sys.title}</h3>
          <p class="repo-insp-desc">${sys.summary}</p>
          <div class="sys-insp-metrics">${metricsHtml}</div>
          <div class="repo-insp-stack">${stackHtml}</div>
          ${
            connHtml
              ? `<div class="repo-insp-conn">
                  <span class="repo-insp-label">Connected projects</span>
                  <div class="repo-conn-list">${connHtml}</div>
                </div>`
              : ""
          }
          <div class="repo-insp-actions">
            <a class="btn btn-secondary" href="${sys.repoUrl}" target="_blank" rel="noopener noreferrer">
              <span class="btn-sweep" aria-hidden="true"></span>
              <span class="btn-content">GitHub <span class="arrow-shift" aria-hidden="true">↗</span></span>
            </a>
          </div>
        </div>
      `;

      const vid = inspector.querySelector("video");
      if (vid) {
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }

      inspector.querySelectorAll("[data-jump-sys]").forEach((chip) => {
        chip.addEventListener("click", () => selectSystem(chip.dataset.jumpSys, true));
      });

      if (animate && window.gsap) {
        const inner = inspector.querySelector(".repo-insp-inner");
        if (inner) {
          window.gsap.fromTo(
            inner,
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" }
          );
        }
      }
    };

    const applyMapTransform = () => {
      if (!mapStage) return;
      mapStage.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
    };

    const selectSystem = (id, animate = true) => {
      if (!sysById[id]) return;
      selectedId = id;
      syncHighlights();
      renderInspector(sysById[id], animate);
    };

    // Drag-to-pan + Zoom controls
    if (mapStage) {
      let panning = false;
      let startX = 0;
      let startY = 0;
      let basePanX = 0;
      let basePanY = 0;

      mapCanvas.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button, a")) return;
        panning = true;
        startX = e.clientX;
        startY = e.clientY;
        basePanX = panX;
        basePanY = panY;
        mapCanvas.classList.add("is-panning");
        mapCanvas.setPointerCapture?.(e.pointerId);
      });
      mapCanvas.addEventListener("pointermove", (e) => {
        if (!panning) return;
        panX = Math.max(-220, Math.min(220, basePanX + (e.clientX - startX)));
        panY = Math.max(-160, Math.min(160, basePanY + (e.clientY - startY)));
        applyMapTransform();
      });
      const stopPan = () => {
        panning = false;
        mapCanvas.classList.remove("is-panning");
      };
      mapCanvas.addEventListener("pointerup", stopPan);
      mapCanvas.addEventListener("pointercancel", stopPan);
    }

    zoomInBtn?.addEventListener("click", () => {
      scale = Math.min(1.45, scale + 0.15);
      applyMapTransform();
    });
    zoomOutBtn?.addEventListener("click", () => {
      scale = Math.max(0.75, scale - 0.15);
      applyMapTransform();
    });
    zoomResetBtn?.addEventListener("click", () => {
      scale = 1;
      panX = 0;
      panY = 0;
      applyMapTransform();
    });

    // Sync #systems domain filters with the Map highlight
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.boardFilter || "all";
        if (activeFilter !== "all" && !matchesFilter(sysById[selectedId])) {
          const first = FEATURED_SYSTEMS.find(matchesFilter);
          if (first) {
            selectedId = first.id;
            renderInspector(first, true);
          }
        }
        syncHighlights();
      });
    });

    // Map / Grid toggle inside #systems
    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.systemsView || "map";
        viewButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (mapShell) mapShell.hidden = mode !== "map";
        if (gridBoard) gridBoard.hidden = mode !== "grid";
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
          window.ScrollTrigger.refresh();
        }
      });
    });

    selectSystem(selectedId, false);
  });
}
