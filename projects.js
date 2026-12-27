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
      src: "assets/spot-fleet-mujoco.webm",
      poster: "assets/spot-fleet-mujoco.png",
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
      src: "assets/granular-mujoco-sim.webm",
      alt: "Live MuJoCo 3D Resistive Force Theory simulation showing real-time telemetry HUD and 3D granular force-vector arrows"
    },
    repoUrl: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    id: "03",
    year: "2025",
    category: "robotics",
    domain: "Science Fair 2025 · Holonomic Robotics",
    title: "Science Fair 2025: Holonomic X-Drive Robot",
    summary:
      "Built a full-scale omnidirectional VEX V5 robot capable of instantaneous 360-degree strafing and zero-radius turning on the workshop floor. Paired the agile chassis with an active rubber-band intake and high-speed dual-flywheel launcher.",
    stack: ["VEX V5", "Holonomic X-Drive", "Intake & Flywheel", "Python", "CAD / DXF"],
    media: {
      type: "video",
      src: "assets/x-drive-robot.webm",
      alt: "Workshop bench test of the Science Fair 2025 VEX V5 holonomic X-Drive robot showing spinning flywheels and omnidirectional chassis motion"
    },
    repoUrl: "https://github.com/HMAmmaar/Science-Fair-2025"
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
      src: "assets/relic-rush-gameplay.webm",
      alt: "Live terminal gameplay capture of Relic Rush running in C11 and ncurses"
    },
    repoUrl: "https://github.com/HMAmmaar/Relic-Rush-Assesment-5"
  },
  {
    id: "05",
    year: "2026",
    category: "hardware",
    domain: "Mechanical CAD · Onshape Assembly",
    title: "F1 Car CAD: Aerodynamic Chassis & Wings",
    summary:
      "Modeled a complete Formula 1 chassis in Onshape with 615K-triangle surface detail across four aerodynamic sub-assemblies. Features multi-element front and rear wings, sculpted sidepods, cockpit halo, and suspension wheel hubs.",
    stack: ["Onshape CAD", "3D Surface Modeling", "STL Assembly", "Aero Packaging"],
    media: {
      type: "image",
      src: "assets/f1-car-cad.png",
      alt: "Studio 3D render of Muhammad Hurzuk's Onshape F1 Car CAD STL model"
    },
    repoUrl: "https://github.com/HMAmmaar/CAD-projects"
  },
  {
    id: "06",
    year: "2026",
    category: "algorithms",
    domain: "Motorsport Simulation · Python & Pygame",
    title: "Python F1 Car Simulator",
    summary:
      "Developed a 120 Hz circuit racing simulator in Python with custom F1 liveries, multi-track selection, and an autonomous AI opponent. Includes pixel-accurate boundary collisions, a zoomed chase camera, live gap telemetry, and a track minimap.",
    stack: ["Python", "Pygame", "Waypoint AI", "Collision Masks", "Telemetry HUD"],
    media: {
      type: "video",
      src: "assets/f1-simulator-gameplay.webm",
      alt: "Live gameplay video of the Python F1 Car Simulator showing F1 cars racing around the circuit with live gap timer and minimap"
    },
    repoUrl: "https://github.com/HMAmmaar/Python-F1-Car-Simulator-"
  },
  {
    id: "07",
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
      src: "assets/karting-line-solver.webm",
      alt: "Dark-obsidian animated telemetry video of the CasADi 3.8.2 and IPOPT minimum-lap-time racing line solver tracing TeamSport Docklands 3D circuit"
    },
    repoUrl: "https://github.com/HMAmmaar/karting-track-line-solver"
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

if (typeof window !== "undefined") {
  window.PORTFOLIO_DATA = { FEATURED_SYSTEMS, REPOSITORY_INDEX };

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Archive domain filter
    const buttons = document.querySelectorAll(".filter-btn");
    const rows = document.querySelectorAll(".archive-row");
    if (buttons.length && rows.length) {
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const filter = btn.dataset.filter || "all";
          buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

          rows.forEach((row) => {
            const matches = filter === "all" || row.dataset.category === filter;
            row.classList.toggle("is-hidden", !matches);
          });

          if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
            window.ScrollTrigger.refresh();
          }
        });
      });
    }

    // 2. Tech Specs hover + click/focus drawer on system cards (zero layout shift)
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const specButtons = document.querySelectorAll(".spec-toggle-btn");

    const setCardSpecs = (card, btn, open) => {
      card.classList.toggle("is-specs-open", open);
      btn.setAttribute("aria-expanded", String(open));
      const overlay = card.querySelector(".system-specs-overlay");
      if (overlay) {
        overlay.setAttribute("aria-hidden", String(!open));
      }
    };

    specButtons.forEach((btn) => {
      const card = btn.closest(".system-card");
      if (!card) return;

      btn.addEventListener("click", () => {
        const nextOpen = !card.classList.contains("is-specs-open");
        card.dataset.specsPinned = nextOpen ? "true" : "false";
        setCardSpecs(card, btn, nextOpen);
      });

      if (isFinePointer) {
        btn.addEventListener("mouseenter", () => {
          setCardSpecs(card, btn, true);
        });
        card.addEventListener("mouseleave", () => {
          if (card.dataset.specsPinned !== "true") {
            setCardSpecs(card, btn, false);
          }
        });
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      specButtons.forEach((btn) => {
        const card = btn.closest(".system-card");
        if (!card) return;
        card.dataset.specsPinned = "false";
        setCardSpecs(card, btn, false);
      });
    });
  });
}
