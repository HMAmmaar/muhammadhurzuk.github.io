/* ==========================================================================
   PROJECT DATASET, ARCHIVE FILTER & TECH SPECS DRAWER CONTROLLER
   Source: github.com/HMAmmaar & local UCL Robotics Projects
   ========================================================================== */

const FEATURED_SYSTEMS = [
  {
    id: "01",
    year: "2026",
    category: "robotics",
    domain: "Autonomous Fleet · MuJoCo 4.0",
    title: "Highams Park Autonomous Spot Fleet (ECO SWARM)",
    summary:
      "Architected a 1:1 3D MuJoCo 4.0 park simulation for UCL AgentVerse 2026 coordinating five Spot robots to locate, grasp, and sort litter autonomously. Engineered the multi-robot task allocation, vision-language inference pipeline, and live radar dashboard.",
    stack: ["Python", "MuJoCo 4.0", "Modal GPU", "PaliGemma-3B", "Gemma-2", "FastAPI", "ZeroMQ"],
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
    year: "2026",
    category: "robotics",
    domain: "Open-Source Physics Plugin · MuJoCo",
    title: "granular_mujoco: 3D Granular & RFT Simulator",
    summary:
      "Built an open-source granular soil physics engine for MuJoCo that lets any robot model simulate and visualize subsurface sand forces in real time. Validated across five published terramechanics benchmarks to guide hardware design iterations.",
    stack: ["Python", "MuJoCo", "3D RFT", "KKT Solver", "NumPy", "Pytest"],
    media: {
      type: "video",
      src: "../assets/granular-mujoco-sim.webm",
      alt: "Live MuJoCo 3D Resistive Force Theory simulation showing real-time telemetry HUD and 3D granular force-vector arrows"
    },
    repoUrl: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    id: "03",
    year: "2026",
    category: "algorithms",
    wip: true,
    domain: "Optimal Control · CasADi & IPOPT [WIP]",
    title: "Karting Track Line Solver",
    summary:
      "Built a minimum-lap-time trajectory optimizer for TeamSport Docklands that computes the fastest 3D racing line across ground and mezzanine decks. Models warm and cold tyre grip regimes with live speed, lateral G, and elevation telemetry.",
    stack: ["Python", "CasADi", "IPOPT", "NumPy", "Node.js"],
    media: {
      type: "video",
      src: "../assets/karting-line-solver.webm",
      alt: "Live interactive 3D simulation of the CasADi 3.8.2 and IPOPT minimum-lap-time racing line solver tracing TeamSport Docklands circuit"
    },
    repoUrl: "https://github.com/HMAmmaar/karting-track-line-solver"
  },
  {
    id: "04",
    year: "2026",
    category: "algorithms",
    domain: "Systems Programming · C11 & Pathfinding",
    title: "Relic Rush: Fog-Aware Multi-Algorithm Engine",
    summary:
      "Engineered a real-time C11 terminal game pitting human players against autonomous BFS, Dijkstra, and A* bots under limited fog-of-war visibility. Built with strict pedantic compilation, custom ASCII interfaces, and five scaling procedural arenas.",
    stack: ["C11", "ncurses", "A*", "Dijkstra", "BFS", "Makefile"],
    media: {
      type: "video",
      src: "../assets/relic-rush-gameplay.webm",
      alt: "Live terminal gameplay capture of Relic Rush running in C11 and ncurses"
    },
    repoUrl: "https://github.com/HMAmmaar/Relic-Rush-Assesment-5"
  },
  {
    id: "05",
    year: "2025",
    category: "robotics",
    domain: "Science Fair 2025 · Holonomic Robotics",
    title: "Science Fair 2025: Holonomic X-Drive Robot",
    summary:
      "Built a full-scale omnidirectional VEX V5 robot capable of instantaneous 360-degree strafing and zero-radius turning on the workshop floor. Paired the agile chassis with an active rubber-band intake and high-speed dual-flywheel launcher.",
    stack: ["VEX V5", "Holonomic X-Drive", "Intake & Flywheel", "Python", "CAD / DXF"],
    media: {
      type: "video",
      src: "../assets/x-drive-robot.webm",
      alt: "Workshop bench test of the Science Fair 2025 VEX V5 holonomic X-Drive robot showing spinning flywheels and omnidirectional chassis motion"
    },
    repoUrl: "https://github.com/HMAmmaar/Science-Fair-2025"
  },
  {
    id: "06",
    year: "2026",
    category: "hardware",
    domain: "Mechanical CAD · Onshape Assembly",
    title: "F1 Car CAD: Aerodynamic Chassis & Wings",
    summary:
      "Modeled a complete Formula 1 chassis in Onshape with 615K-triangle surface detail across four aerodynamic sub-assemblies. Features multi-element front and rear wings, sculpted sidepods, cockpit halo, and suspension wheel hubs.",
    stack: ["Onshape CAD", "3D Surface Modeling", "STL Assembly", "Aero Packaging"],
    media: {
      type: "image",
      src: "../assets/f1-car-cad.png",
      alt: "Studio 3D render of Muhammad Hurzuk's Onshape F1 Car CAD STL model"
    },
    repoUrl: "https://github.com/HMAmmaar/CAD-projects"
  },
  {
    id: "07",
    year: "2026",
    category: "algorithms",
    domain: "Motorsport Simulation · Python & Pygame",
    title: "Python F1 Car Simulator",
    summary:
      "Developed a 120 Hz circuit racing simulator in Python with custom F1 liveries, multi-track selection, and an autonomous AI opponent. Includes pixel-accurate boundary collisions, a zoomed chase camera, live gap telemetry, and a track minimap.",
    stack: ["Python", "Pygame", "Waypoint AI", "Collision Masks", "Telemetry HUD"],
    media: {
      type: "video",
      src: "../assets/f1-simulator-gameplay.webm",
      alt: "Live gameplay video of the Python F1 Car Simulator showing F1 cars racing around the circuit with live gap timer and minimap"
    },
    repoUrl: "https://github.com/HMAmmaar/Python-F1-Car-Simulator-"
  }
];

const REPOSITORY_INDEX = [
  {
    id: "burrowing-robot-cad",
    shortName: "burrowing-robot-cad",
    year: "2026",
    category: "hardware",
    channel: "yellow",
    pos: { x: 18, y: 16 },
    links: ["granular_mujoco", "CAD-projects"],
    name: "burrowing-robot-cad",
    description:
      "Complete v6.1 CAD & fabrication package for UCL COMP0205: 25 STL parts, Bambu Lab .3mf plates, laser-cut DXF profiles, Fusion 360 Python scripts, and assembly manual.",
    domain: "Mechanical CAD",
    stack: "Fusion 360 · Python · STL · DXF",
    url: "https://github.com/HMAmmaar/burrowing-robot-cad"
  },
  {
    id: "granular_mujoco",
    shortName: "granular_mujoco",
    year: "2026",
    category: "robotics",
    channel: "blue",
    pos: { x: 50, y: 16 },
    links: ["burrowing-robot-cad", "Spot-Litter-Picking-Robot"],
    name: "granular_mujoco (mujoco_sand_sim)",
    description:
      "Open-source 3D Resistive Force Theory (RFT) & KKT granular soil physics plugin for MuJoCo, validated across 5 benchmarks and 22 burrowing iterations.",
    domain: "Terramechanics & Sim",
    stack: "Python · MuJoCo · NumPy · Pytest",
    url: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    id: "CAD-projects",
    shortName: "CAD-projects",
    year: "2026",
    category: "hardware",
    channel: "yellow",
    pos: { x: 82, y: 16 },
    links: ["burrowing-robot-cad", "karting-track-line-solver", "Python-F1-Car-Simulator-"],
    name: "CAD-projects",
    description:
      "Mechanical CAD assemblies and fabrication-ready DXF engineering drawings for the Onshape F1 Car and Holonomic X-Drive robot.",
    domain: "Mechanical CAD",
    stack: "Onshape · STL · DXF",
    url: "https://github.com/HMAmmaar/CAD-projects"
  },
  {
    id: "Science-Fair-2025",
    shortName: "Science-Fair-2025",
    year: "2025",
    category: "robotics",
    channel: "blue",
    pos: { x: 18, y: 40 },
    links: ["Spot-Litter-Picking-Robot", "burrowing-robot-cad"],
    name: "Science-Fair-2025",
    description:
      "Science Fair 2025 holonomic X-Drive robotics hardware & Python control codebase.",
    domain: "Holonomic Robotics",
    stack: "Python · VEX V5 · X-Drive",
    url: "https://github.com/HMAmmaar/Science-Fair-2025"
  },
  {
    id: "Spot-Litter-Picking-Robot",
    shortName: "Spot Litter Fleet",
    year: "2026",
    category: "robotics",
    channel: "blue",
    pos: { x: 50, y: 40 },
    links: ["granular_mujoco", "Science-Fair-2025", "Relic-Rush-Assesment-5", "BuildScout"],
    name: "Spot-Litter-Picking-Robot",
    description:
      "Autonomous 5-robot Boston Dynamics Spot park-cleaning fleet in a 1:1 MuJoCo 4.0 Highams Park digital twin built for UCL AgentVerse 2026.",
    domain: "Legged Robotics & VLM",
    stack: "Python · MuJoCo · Modal · FastAPI · ZMQ",
    url: "https://github.com/HMAmmaar/Spot-Litter-Picking-Robot"
  },
  {
    id: "karting-track-line-solver",
    shortName: "karting-line-solver",
    year: "2026",
    category: "algorithms",
    channel: "green",
    wip: true,
    pos: { x: 82, y: 40 },
    links: ["CAD-projects", "Python-F1-Car-Simulator-"],
    name: "Karting Track Racing Line Solver (karting-track-line-solver)",
    description:
      "3D geometry & CasADi 3.8.2 / IPOPT minimum-lap-time racing line optimizer (N = 416 nodes, 3.5 m mezzanine ramps, 42.18 s warm lap) for TeamSport Docklands.",
    domain: "Optimal Control",
    stack: "Python · CasADi · IPOPT · NumPy · Node.js",
    url: "https://github.com/HMAmmaar/karting-track-line-solver"
  },
  {
    id: "BuildScout",
    shortName: "BuildScout",
    year: "2026",
    category: "software",
    channel: "red",
    pos: { x: 18, y: 66 },
    links: ["allergenscan", "Spot-Litter-Picking-Robot"],
    name: "BuildScout",
    description:
      "Built at UCL Build Night (UCL AI Society × TinyFish): live-web engineering project discovery and personalized build-path generator.",
    domain: "AI Tooling",
    stack: "JavaScript · TinyFish · GitHub Analysis",
    url: "https://github.com/HMAmmaar/BuildScout"
  },
  {
    id: "Relic-Rush-Assesment-5",
    shortName: "Relic Rush (C11)",
    year: "2026",
    category: "algorithms",
    channel: "green",
    pos: { x: 50, y: 66 },
    links: ["Spot-Litter-Picking-Robot", "Python-F1-Car-Simulator-"],
    name: "Relic Rush",
    description:
      "Fog-aware C11 terminal engine comparing BFS, Dijkstra, and trap-weighted A* against human players in ncurses.",
    domain: "Algorithms & C11",
    stack: "C11 · ncurses · GCC · Make",
    url: "https://github.com/HMAmmaar/Relic-Rush-Assesment-5"
  },
  {
    id: "Python-F1-Car-Simulator-",
    shortName: "F1 Car Simulator",
    year: "2026",
    category: "algorithms",
    channel: "green",
    pos: { x: 82, y: 66 },
    links: ["karting-track-line-solver", "Relic-Rush-Assesment-5", "CAD-projects"],
    name: "Python-F1-Car-Simulator-",
    description:
      "Five-iteration Pygame racing simulator featuring AI opponent pathing, boundary collision handling, lap telemetry, and leaderboards.",
    domain: "Simulation",
    stack: "Python · Pygame",
    url: "https://github.com/HMAmmaar/Python-F1-Car-Simulator-"
  },
  {
    id: "allergenscan",
    shortName: "allergenscan",
    year: "2026",
    category: "software",
    channel: "red",
    wip: true,
    pos: { x: 34, y: 86 },
    links: ["BuildScout"],
    name: "Allergen Scan (allergenscan)",
    description:
      "Mobile-first, evidence-based allergen and halal menu verification aid with modular TypeScript architecture.",
    domain: "Applied Software",
    stack: "TypeScript · Next.js · Vitest",
    url: "https://github.com/HMAmmaar/allergenscan"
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
    const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
    const viewButtons = document.querySelectorAll(".view-toggle-btn[data-view-mode]");
    const rows = document.querySelectorAll(".archive-row");
    const mapShell = document.getElementById("repo-map-shell");
    const listEl = document.getElementById("archive-list");
    const mapCanvas = document.getElementById("repo-map-canvas");
    const mapStage = document.getElementById("repo-map-stage");
    const wiresSvg = document.getElementById("repo-map-wires");
    const nodesHost = document.getElementById("repo-map-nodes");
    const inspector = document.getElementById("repo-inspector");

    const zoomInBtn = document.getElementById("map-zoom-in");
    const zoomOutBtn = document.getElementById("map-zoom-out");
    const zoomResetBtn = document.getElementById("map-zoom-reset");

    let activeFilter = "all";
    let selectedId = REPOSITORY_INDEX[0].id;
    let hoveredId = null;
    let scale = 1;
    let panX = 0;
    let panY = 0;

    const repoById = Object.fromEntries(REPOSITORY_INDEX.map((r) => [r.id, r]));

    // Deduplicated undirected edge list
    const edges = [];
    const seenEdge = new Set();
    REPOSITORY_INDEX.forEach((repo) => {
      (repo.links || []).forEach((targetId) => {
        if (!repoById[targetId]) return;
        const key = [repo.id, targetId].sort().join("::");
        if (seenEdge.has(key)) return;
        seenEdge.add(key);
        edges.push({ a: repo, b: repoById[targetId], key });
      });
    });

    const SVG_NS = "http://www.w3.org/2000/svg";
    const edgeEls = [];
    const nodeEls = new Map();

    // Build orthogonal PCB bus wires inside 1000x500 viewBox
    if (wiresSvg) {
      wiresSvg.innerHTML = "";
      edges.forEach((edge, idx) => {
        const x1 = edge.a.pos.x * 10;
        const y1 = edge.a.pos.y * 5;
        const x2 = edge.b.pos.x * 10;
        const y2 = edge.b.pos.y * 5;
        const midX = x1 + (x2 - x1) * (0.48 + ((idx % 3) - 1) * 0.06);
        const d = `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;

        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", "repo-wire");
        path.setAttribute("stroke", CHANNEL_HEX[edge.a.channel] || "#2D8CFF");
        path.setAttribute("stroke-width", "1.6");
        path.setAttribute("stroke-linecap", "square");
        path.setAttribute("stroke-linejoin", "miter");
        path.dataset.from = edge.a.id;
        path.dataset.to = edge.b.id;

        const via = document.createElementNS(SVG_NS, "circle");
        via.setAttribute("cx", String(midX));
        via.setAttribute("cy", String(y2));
        via.setAttribute("r", "3.2");
        via.setAttribute("fill", "#050608");
        via.setAttribute("stroke", CHANNEL_HEX[edge.a.channel] || "#2D8CFF");
        via.setAttribute("stroke-width", "1.4");
        via.setAttribute("class", "repo-wire-via");

        wiresSvg.appendChild(path);
        wiresSvg.appendChild(via);
        edgeEls.push({ edge, path, via });
      });
    }

    // Build spatial interactive repository nodes
    if (nodesHost) {
      nodesHost.innerHTML = "";
      REPOSITORY_INDEX.forEach((repo) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `repo-node repo-node--${repo.channel}`;
        btn.dataset.repoId = repo.id;
        btn.dataset.category = repo.category;
        btn.style.left = `${repo.pos.x}%`;
        btn.style.top = `${repo.pos.y}%`;
        btn.setAttribute("aria-pressed", String(repo.id === selectedId));

        btn.innerHTML = `
          <span class="repo-node-led" style="background:${CHANNEL_HEX[repo.channel]}"></span>
          <span class="repo-node-text">
            <span class="repo-node-name">${repo.shortName}${repo.wip ? ' <span class="repo-node-wip">WIP</span>' : ""}</span>
            <span class="repo-node-meta">${repo.domain} · ${repo.year}</span>
          </span>
        `;

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          selectRepo(repo.id, true);
        });
        btn.addEventListener("pointerenter", () => {
          hoveredId = repo.id;
          syncGraphHighlights();
        });
        btn.addEventListener("pointerleave", () => {
          hoveredId = null;
          syncGraphHighlights();
        });

        nodesHost.appendChild(btn);
        nodeEls.set(repo.id, btn);
      });
    }

    const syncGraphHighlights = () => {
      const focusId = hoveredId || selectedId;
      const focusRepo = repoById[focusId];
      const neighborIds = new Set(focusRepo ? [focusId, ...(focusRepo.links || [])] : []);

      REPOSITORY_INDEX.forEach((repo) => {
        const el = nodeEls.get(repo.id);
        if (!el) return;
        const matchesFilter = activeFilter === "all" || repo.category === activeFilter;
        const isSelected = repo.id === selectedId;
        const isConnected = neighborIds.has(repo.id);

        el.classList.toggle("is-selected", isSelected);
        el.classList.toggle("is-connected", isConnected && !isSelected);
        el.classList.toggle("is-dimmed", !matchesFilter || (!isConnected && hoveredId !== null));
        el.setAttribute("aria-pressed", String(isSelected));
      });

      edgeEls.forEach(({ edge, path, via }) => {
        const touchesFocus = edge.a.id === focusId || edge.b.id === focusId;
        const matchesFilter =
          activeFilter === "all" ||
          edge.a.category === activeFilter ||
          edge.b.category === activeFilter;

        path.classList.toggle("is-active", touchesFocus);
        path.classList.toggle("is-dimmed", !matchesFilter || !touchesFocus);
        via.classList.toggle("is-active", touchesFocus);
        via.classList.toggle("is-dimmed", !matchesFilter || !touchesFocus);
      });
    };

    const renderInspector = (repo, animate = false) => {
      if (!inspector || !repo) return;
      const accent = CHANNEL_HEX[repo.channel] || "#F5C400";
      inspector.style.setProperty("--insp-accent", accent);

      const stackChips = repo.stack
        .split("·")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `<span class="spec-pill">${s}</span>`)
        .join("");

      const connButtons = (repo.links || [])
        .map((id) => repoById[id])
        .filter(Boolean)
        .map(
          (r) =>
            `<button type="button" class="repo-conn-chip" data-jump-repo="${r.id}">
              <span class="conn-dot" style="background:${CHANNEL_HEX[r.channel]}"></span>
              <span>${r.shortName}</span>
            </button>`
        )
        .join("");

      inspector.innerHTML = `
        <div class="repo-insp-inner">
          <div class="repo-insp-top">
            <span class="repo-insp-domain" style="color:${accent}">${repo.domain}</span>
            <span class="repo-insp-year">${repo.year}${repo.wip ? " · WIP" : ""}</span>
          </div>
          <h3 class="serif-heading repo-insp-title">${repo.name}</h3>
          <p class="repo-insp-desc">${repo.description}</p>
          <div class="repo-insp-stack">${stackChips}</div>
          ${
            connButtons
              ? `<div class="repo-insp-conn">
                  <span class="repo-insp-label">Connected repositories</span>
                  <div class="repo-conn-list">${connButtons}</div>
                </div>`
              : ""
          }
          <div class="repo-insp-actions">
            <a class="btn btn-secondary" href="${repo.url}" target="_blank" rel="noopener noreferrer">
              <span class="btn-sweep" aria-hidden="true"></span>
              <span class="btn-content">View on GitHub <span class="arrow-shift" aria-hidden="true">↗</span></span>
            </a>
          </div>
        </div>
      `;

      inspector.querySelectorAll("[data-jump-repo]").forEach((chip) => {
        chip.addEventListener("click", () => {
          selectRepo(chip.dataset.jumpRepo, true);
        });
      });

      if (animate && window.gsap) {
        const inner = inspector.querySelector(".repo-insp-inner");
        if (inner) {
          window.gsap.fromTo(
            inner,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity" }
          );
        }
      }
    };

    const applyMapTransform = () => {
      if (!mapStage) return;
      mapStage.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
    };

    const selectRepo = (id, animate = true) => {
      if (!repoById[id]) return;
      selectedId = id;
      syncGraphHighlights();
      renderInspector(repoById[id], animate);
    };

    // Map drag-to-pan + zoom buttons
    if (mapCanvas && mapStage) {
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
      scale = Math.min(1.5, scale + 0.16);
      applyMapTransform();
    });
    zoomOutBtn?.addEventListener("click", () => {
      scale = Math.max(0.75, scale - 0.16);
      applyMapTransform();
    });
    zoomResetBtn?.addEventListener("click", () => {
      scale = 1;
      panX = 0;
      panY = 0;
      applyMapTransform();
    });

    // Domain filter buttons (highlights map nodes + filters list rows)
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

        rows.forEach((row) => {
          const matches = activeFilter === "all" || row.dataset.category === activeFilter;
          row.classList.toggle("is-hidden", !matches);
        });

        // If current selected node is outside filter, focus first matching repo
        if (activeFilter !== "all" && repoById[selectedId]?.category !== activeFilter) {
          const first = REPOSITORY_INDEX.find((r) => r.category === activeFilter);
          if (first) selectedId = first.id;
          renderInspector(repoById[selectedId], true);
        }

        syncGraphHighlights();

        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
          window.ScrollTrigger.refresh();
        }
      });
    });

    // Map / List view mode switch
    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.viewMode || "map";
        viewButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (mapShell) mapShell.hidden = mode !== "map";
        if (listEl) listEl.hidden = mode !== "list";
        if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
          window.ScrollTrigger.refresh();
        }
      });
    });

    // Initial render
    selectRepo(selectedId, false);
  });
}
