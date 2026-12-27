/* ==========================================================================
   VERIFIED PROJECT DATASET & ARCHIVE FILTER CONTROLLER
   Source: github.com/HMAmmaar & local UCL Robotics Projects
   100% real verified project renders, photos, and gameplay/sim videos
   ========================================================================== */

const FEATURED_SYSTEMS = [
  {
    id: "01",
    year: "2026",
    category: "robotics",
    domain: "Autonomous Fleet · MuJoCo 4.0",
    title: "Highams Park Autonomous Spot Fleet (ECO SWARM)",
    summary:
      "Full-scale 1:1 3D MuJoCo 4.0 simulation of Highams Park (630 m × 1004 m) built for UCL AgentVerse 2026, generated from OpenStreetMap and DEFRA 1 m LiDAR DTM. Runs an N ≥ 5 Boston Dynamics Spot fleet under strict Fog-of-War optical discovery (±45° / 15 m FOV), Hungarian multi-robot triage, 2-stage PaliGemma-3B + Gemma-2-2B-IT cloud/edge inference, and a live FastAPI + ZeroMQ SSE tactical radar dashboard.",
    stack: ["Python", "MuJoCo 4.0", "Modal GPU", "PaliGemma-3B", "Gemma-2", "FastAPI", "ZeroMQ"],
    media: {
      type: "video",
      src: "assets/spot-fleet-mujoco.webm",
      poster: "assets/spot-fleet-mujoco.png",
      alt: "Live MuJoCo 4.0 simulation of a Boston Dynamics Spot robot with custom 5-item back basket and 7-DOF arm trotting across Highams Park 3D terrain"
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
      "Standalone, robot-agnostic 3D Resistive Force Theory (RFT) and KKT equality-constrained implicit damping physics engine for MuJoCo in Python. Load any MJCF/XML mechanism to simulate, inspect live 3D force-vector arrows, and benchmark motion through dry or cohesive granular media, validated against Goldman Lab Science (2013) and PRL terramechanics benchmarks.",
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
    domain: "Science Fair 2025 · Holonomic X-Drive",
    title: "Science Fair 2025: Holonomic X-Drive Robot",
    summary:
      "Full-scale VEX V5 holonomic X-drive robot built for Science Fair 2025, combining a 45° omnidirectional chassis (simultaneous 3-DOF translation and zero-radius rotation) with a multi-stage rubber-band intake and dual-flywheel mechanism. Includes full assembly CAD, DXF fabrication profiles, and physical workshop drive & mechanism testing.",
    stack: ["VEX V5", "Holonomic X-Drive", "Intake & Flywheel", "Python", "CAD / DXF"],
    media: {
      type: "video",
      src: "assets/x-drive-robot.webm",
      alt: "Workshop bench test of the full-scale Science Fair 2025 VEX V5 holonomic X-Drive robot with active intake and flywheel mechanism"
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
      "Real-time terminal pathfinding engine written in strict C11 (-Wall -Wextra -Wpedantic) with ncurses. Implements selectable BFS, Dijkstra, and trap-weighted A* planners with fog-of-war frontier exploration, collision avoidance, dynamic 5-level procedural arena scaling, custom ASCII title art, and non-blocking audio feedback.",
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
      "Full 3D Formula 1 chassis assembly modeled in Onshape (615,524-triangle high-resolution STL mesh) featuring multi-element front wing endplates, sculpted sidepods, cockpit halo/airbox intake, rear wing assembly, and suspension wheel hubs.",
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
      "Five-iteration Pygame circuit racing simulator featuring multi-track selection, custom F1 car liveries, waypoint-following AI opponent racing, pixel-mask boundary collision handling, live lap-time and gap telemetry HUD, zoomed chase camera, and minimap.",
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
      "Satellite-calibrated 3D geometry and CasADi 3.8.2 / IPOPT minimum-lap-time Nonlinear Optimal Control solver for TeamSport Docklands (N = 416 nodes, 3.5 m mezzanine ramps, 42.18 s warm and 45.27 s cold lap regimes) with live speed, lateral G, and elevation telemetry.",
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
      "General-purpose 3D Resistive Force Theory (RFT) & KKT equality-constrained granular soil mechanics plugin for MuJoCo, driving 22 burrowing robot iterations.",
    domain: "Terramechanics / Sim",
    stack: "Python · MuJoCo · NumPy · Pytest",
    url: "https://github.com/HMAmmaar/mujoco_sand_sim"
  },
  {
    year: "2026",
    category: "robotics",
    name: "Spot-Litter-Picking-Robot",
    description:
      "Multi-robot Boston Dynamics Spot park-cleaning fleet: MuJoCo 4.0 Highams Park 1:1 digital twin built for UCL AgentVerse 2026.",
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
      "Satellite-calibrated 3D geometry & CasADi 3.8.2 / IPOPT minimum-lap-time Nonlinear Optimal Control solver (N = 416 nodes, 3.5 m mezzanine ramps, 42.18 s warm / 45.27 s cold lap regimes) for TeamSport Docklands with interactive telemetry visualizer.",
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
    const buttons = document.querySelectorAll(".filter-btn");
    const rows = document.querySelectorAll(".archive-row");
    if (!buttons.length || !rows.length) return;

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
  });
}
