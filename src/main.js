import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { createGlobe } from "./globe.js";
import { createSun } from "./sun.js";
import { createMercury } from "./mercury.js";
import { createVenus } from "./venus.js";
import { createMars } from "./mars.js";
import { createJupiter } from "./jupiter.js";
import { createSaturn } from "./saturn.js";
import { createUranus } from "./uranus.js";
import { createNeptune } from "./neptune.js";
import { createAsteroidBelt } from "./asteroids.js";
import { createMoon } from "./moon.js";


// --- SETUP ---
const container = document.getElementById("app");
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setClearColor(0x000000, 1);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 400000);
camera.position.set(0, 800, 2700);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxDistance = 50000;

const sunLight = new THREE.PointLight(0xffffff, 5.0, 0, 0);
scene.add(sunLight);
scene.add(new THREE.AmbientLight(0xffffff, 0.1));

// --- STATE MANAGEMENT ---
const planets = [];
const orbitLines = [];
let focusedPlanet = null;
let globalRotationMultiplier = 1.0;
let isDetailOpen = false; // State for the new Explore feature

// --- RICH DATA MERGED FROM REACT PROJECT ---
const planetDescriptions = {
    "Sun": {
        name: "THE SUN",
        subtitle: "THE STAR",
        description: "The heart of our solar system, a yellow dwarf star that holds 99.8% of the solar system's mass. Without its energy, life on Earth would not exist.",
        orbitalSpeed: "0 km/s",
        distanceFromSun: "0 km",
        gravity: "274 m/s²",
        details: {
            surface: "The Sun doesn't have a solid surface. The visible part is the photosphere. Above that are the chromosphere and the corona.",
            atmosphere: "Composed primarily of hydrogen (74.9%) and helium (23.8%). In the core, temperatures reach 15 million °C."
        },
        missions: [
            { name: "Parker Probe", org: "NASA", status: "Active", color: "#4ade80" },
            { name: "SOHO", org: "ESA/NASA", status: "Active", color: "#4ade80" },
            { name: "Solar Orbiter", org: "ESA", status: "Active", color: "#4ade80" }
        ]
    },
    "Mercury": {
        name: "MERCURY",
        subtitle: "THE SWIFT PLANET",
        description: "The smallest planet in our solar system and nearest to the Sun. It has a solid, cratered surface, much like the Earth's moon.",
        orbitalSpeed: "47.36 km/s",
        distanceFromSun: "57.9 M km",
        gravity: "3.7 m/s²",
        details: {
            surface: "Mercury's surface resembles that of the Moon, scarred by many impact craters from meteoroids and comets.",
            atmosphere: "A thin exosphere made up of atoms blasted off the surface by solar winds. Contains oxygen, sodium, and hydrogen."
        },
        missions: [
            { name: "BepiColombo", org: "ESA/JAXA", status: "En Route", color: "#facc15" },
            { name: "MESSENGER", org: "NASA", status: "Completed", color: "#9ca3af" }
        ]
    },
    "Venus": {
        name: "VENUS",
        subtitle: "THE HOTTEST PLANET",
        description: "Venus spins slowly in the opposite direction. Its thick atmosphere traps heat in a runaway greenhouse effect.",
        orbitalSpeed: "35.02 km/s",
        distanceFromSun: "108.2 M km",
        gravity: "8.87 m/s²",
        details: {
            surface: "A rocky, dusty, waterless expanse of mountains, canyons, and plains, with a 200-mile river of hardened lava.",
            atmosphere: "Thick and toxic, consisting mainly of carbon dioxide (96%) with clouds of sulfuric acid droplets."
        },
        missions: [
            { name: "Akatsuki", org: "JAXA", status: "Active", color: "#4ade80" },
            { name: "Parker Probe", org: "NASA", status: "Flyby", color: "#60a5fa" }
        ]
    },
    "Earth": {
        name: "EARTH",
        subtitle: "THE BLUE PLANET",
        description: "Our home planet is the third planet from the Sun, and the only place we know of so far that's inhabited by living things.",
        orbitalSpeed: "29.78 km/s",
        distanceFromSun: "149.6 M km",
        gravity: "9.81 m/s²",
        details: {
            surface: "A dynamic surface of mountains, canyons, and plains. 70% of the surface is covered in water.",
            atmosphere: "The perfect balance to breathe and live: 78% nitrogen, 21% oxygen, and 1% other gases."
        },
        missions: [
            { name: "ISS Station", org: "Intl", status: "Occupied", color: "#4ade80" },
            { name: "Hubble", org: "NASA/ESA", status: "Active", color: "#4ade80" },
            { name: "Artemis", org: "NASA", status: "In Progress", color: "#facc15" }
        ]
    },
    "Moon": {
        name: "THE MOON",
        subtitle: "EARTH'S SATELLITE",
        description: "Earth's only natural satellite. It stabilizes our planet's wobble and creates the tides.",
        orbitalSpeed: "1.02 km/s",
        distanceFromSun: "384,400 km",
        gravity: "1.62 m/s²",
        details: {
            surface: "Covered in dead volcanoes, impact craters, and lava flows. The dark areas are called 'maria'.",
            atmosphere: "Extremely thin and tenuous, technically an exosphere. It cannot support life or trap heat."
        },
        missions: [
            { name: "Chandrayaan-3", org: "ISRO", status: "Success", color: "#4ade80" },
            { name: "Artemis II", org: "NASA", status: "Planned", color: "#facc15" }
        ]
    },
    "Mars": {
        name: "MARS",
        subtitle: "THE RED PLANET",
        description: "A dusty, cold, desert world with a very thin atmosphere. There is strong evidence that Mars was once wetter and warmer.",
        orbitalSpeed: "24.13 km/s",
        distanceFromSun: "227.9 M km",
        gravity: "3.71 m/s²",
        details: {
            surface: "Red due to iron oxide (rust). Features include Olympus Mons (largest volcano) and Valles Marineris.",
            atmosphere: "Very thin, composed mostly of carbon dioxide, nitrogen, and argon. The sky appears hazy and red."
        },
        missions: [
            { name: "Perseverance", org: "NASA", status: "Active", color: "#4ade80" },
            { name: "Curiosity", org: "NASA", status: "Active", color: "#4ade80" },
            { name: "Hope Orbiter", org: "UAE", status: "Active", color: "#4ade80" }
        ]
    },
    "Jupiter": {
        name: "JUPITER",
        subtitle: "THE GAS GIANT",
        description: "Twice as massive as all the other planets combined. Jupiter's Great Red Spot is a giant storm bigger than Earth.",
        orbitalSpeed: "13.07 km/s",
        distanceFromSun: "778.5 M km",
        gravity: "24.79 m/s²",
        details: {
            surface: "Jupiter is a gas giant and does not have a true solid surface. Mostly swirling gases and liquids.",
            atmosphere: "The largest planetary atmosphere, mostly hydrogen and helium with bands of clouds."
        },
        missions: [
            { name: "Juno", org: "NASA", status: "Active", color: "#4ade80" },
            { name: "Juice", org: "ESA", status: "En Route", color: "#facc15" }
        ]
    },
    "Saturn": {
        name: "SATURN",
        subtitle: "THE RINGED JEWEL",
        description: "Adorned with a dazzling, complex system of icy rings, Saturn is unique in our solar system.",
        orbitalSpeed: "9.68 km/s",
        distanceFromSun: "1.4 B km",
        gravity: "10.44 m/s²",
        details: {
            surface: "Like Jupiter, Saturn is a gas giant and lacks a solid surface. Its core is likely rocky.",
            atmosphere: "Mostly hydrogen and helium. Winds in the upper atmosphere reach 1,800 km/h."
        },
        missions: [
            { name: "Cassini", org: "NASA/ESA", status: "Completed", color: "#9ca3af" },
            { name: "Dragonfly", org: "NASA", status: "Planned", color: "#facc15" }
        ]
    },
    "Uranus": {
        name: "URANUS",
        subtitle: "THE ICE GIANT",
        description: "Uranus is the only planet that spins on its side. It is an ice giant, composed of flowing icy materials.",
        orbitalSpeed: "6.81 km/s",
        distanceFromSun: "2.9 B km",
        gravity: "8.69 m/s²",
        details: {
            surface: "No true surface. The fluid interior consists mainly of 'ices'—water, methane, and ammonia.",
            atmosphere: "Hydrogen and helium, with methane giving it the signature blue-green color."
        },
        missions: [
            { name: "Voyager 2", org: "NASA", status: "Flyby", color: "#9ca3af" }
        ]
    },
    "Neptune": {
        name: "NEPTUNE",
        subtitle: "THE WINDY PLANET",
        description: "Dark, cold, and whipped by supersonic winds. Neptune is the most distant major planet orbiting our Sun.",
        orbitalSpeed: "5.43 km/s",
        distanceFromSun: "4.5 B km",
        gravity: "11.15 m/s²",
        details: {
            surface: "An ice giant without a solid surface. The mantle is an ocean of water, salts, and ammonia.",
            atmosphere: "Hydrogen, helium, and methane. Fastest winds in the solar system, reaching 2,000 km/h."
        },
        missions: [
            { name: "Voyager 2", org: "NASA", status: "Flyby", color: "#9ca3af" },
            { name: "Trident", org: "NASA", status: "Proposed", color: "#60a5fa" }
        ]
    }
};

function createOrbitPath(radius, color) {
    const points = [];
    for (let i = 0; i <= 256; i++) {
        const theta = (i / 256) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.1 });
    return new THREE.LineLoop(geometry, material);
}

// Planets Initialization
const sunGroup = createSun();
sunGroup.userData = { name: "Sun", zoomDist: 6000, angle: 0, radius: 0, rotationSpeed: 0.2 };
scene.add(sunGroup);
planets.push(sunGroup);

const mercuryGroup = createMercury();
mercuryGroup.userData = { name: "Mercury", zoomDist: 100, angle: 0, radius: 1500, rotationSpeed: 0.6 };
scene.add(mercuryGroup);
orbitLines.push(createOrbitPath(1500, 0x888888));
planets.push(mercuryGroup);

const venusGroup = createVenus();
venusGroup.userData = { name: "Venus", zoomDist: 310, angle: 0, radius: 2100, rotationSpeed: 0.3 };
scene.add(venusGroup);
orbitLines.push(createOrbitPath(2100, 0xaa8800));
planets.push(venusGroup);

const globeGroup = createGlobe();
globeGroup.userData = { name: "Earth", zoomDist: 280, angle: 9, radius: 2800, rotationSpeed: 0.3 };
const moonGroup = createMoon();
moonGroup.userData = { name: "Moon", zoomDist: 150 };
globeGroup.add(moonGroup);
scene.add(globeGroup);
orbitLines.push(createOrbitPath(2800, 0x004488));
planets.push(globeGroup);

const marsGroup = createMars();
marsGroup.userData = { name: "Mars", zoomDist: 200, angle: 5, radius: 3600, rotationSpeed: 0.7 };
scene.add(marsGroup);
orbitLines.push(createOrbitPath(3600, 0xff4400));
planets.push(marsGroup);

const asteroidBelt = createAsteroidBelt(400);
scene.add(asteroidBelt);

const jupiterGroup = createJupiter();
jupiterGroup.userData = { name: "Jupiter", zoomDist: 1000, angle: 5, radius: 7300, rotationSpeed: 1.0 };
scene.add(jupiterGroup);
orbitLines.push(createOrbitPath(7300, 0xbf8f3d));
planets.push(jupiterGroup);

const saturnGroup = createSaturn();
saturnGroup.userData = { name: "Saturn", zoomDist: 1000, angle: 5, radius: 9000, rotationSpeed: 1.1 };
scene.add(saturnGroup);
orbitLines.push(createOrbitPath(9000, 0xe2bf7d));
planets.push(saturnGroup);

const uranusGroup = createUranus();
uranusGroup.userData = { name: "Uranus", zoomDist: 600, angle: 5, radius: 10500, rotationSpeed: 0.6 };
scene.add(uranusGroup);
orbitLines.push(createOrbitPath(10500, 0xbbe1e4));
planets.push(uranusGroup);

const neptuneGroup = createNeptune();
neptuneGroup.userData = { name: "Neptune", zoomDist: 550, angle: 9, radius: 12000, rotationSpeed: 0.6 };
scene.add(neptuneGroup);
orbitLines.push(createOrbitPath(12000, 0x6081ff));
planets.push(neptuneGroup);

orbitLines.forEach(l => scene.add(l));

// --- LOGIC: FOCUS AND DATA POPULATION ---
function focusOnPlanet(name) {
    // Reset Details View if active
    if (isDetailOpen) closeDetails();

    focusedPlanet = null;
    planets.forEach(p => {
        p.visible = true;
        p.children.forEach(child => child.visible = true);
    });
    orbitLines.forEach(l => l.visible = true);
    asteroidBelt.visible = true;
    moonGroup.visible = true;

    if (name === "Reset") {
        controls.minDistance = 2500;
        controls.maxDistance = 400000;
        planetInfoUI.classList.remove('active');
        planetDetailsUI.classList.remove('active');
        mainTitleUI.classList.add('active');
        return;
    }

    const description = planetDescriptions[name];
    if (description) {
        // Update Left Panel
        document.getElementById('planet-subtitle').innerText = description.subtitle || "";
        document.getElementById('planet-name').innerText = description.name;
        document.getElementById('planet-description').innerText = description.description;

        // Update Right Panel (Technical)
        document.getElementById('orbital-speed').innerText = description.orbitalSpeed;
        document.getElementById('distance-from-sun').innerText = description.distanceFromSun;
        document.getElementById('gravity').innerText = description.gravity;

        // Update Detail Overlay (The "Explore" Data)
        populateDetailOverlay(description);

        mainTitleUI.classList.remove('active');
        planetInfoUI.classList.add('active');
        planetDetailsUI.classList.add('active');
    }

    // Camera Logic
    if (name === "Sun") {
        controls.minDistance = 2500;
        controls.maxDistance = 400000;
        return;
    }

    if (name === "Moon") {
        focusedPlanet = moonGroup;
        planets.forEach(p => {
            if (p.userData.name === "Earth") {
                p.visible = true;
                p.children.forEach(child => {
                    if (child !== moonGroup) child.visible = false;
                });
            } else {
                p.visible = false;
            }
        });
        orbitLines.forEach(l => l.visible = false);
        asteroidBelt.visible = false;
        controls.minDistance = 50;
        controls.maxDistance = 2000;
        camera.position.set(200, 50, 200);
        return;
    }

    const p = planets.find(item => item.userData.name === name);
    if (p) {
        focusedPlanet = p;
        planets.forEach(item => { item.visible = (item === p); });
        orbitLines.forEach(l => l.visible = false);
        asteroidBelt.visible = false;
        moonGroup.visible = (name === "Earth");

        const sizes = { "Mercury": 150, "Venus": 240, "Earth": 200, "Mars": 110, "Jupiter": 500, "Saturn": 500, "Uranus": 300, "Neptune": 290 };
        const planetRadius = sizes[name] || 200;

        controls.minDistance = planetRadius * 1.1;
        controls.maxDistance = planetRadius * 15;
        camera.position.set(p.userData.zoomDist * 0.8, p.userData.zoomDist * 0.3, p.userData.zoomDist * 0.8);
    }
}

// --- NEW FEATURE: EXPLORE DATA & SCROLL LOGIC ---

function openDetails() {
    isDetailOpen = true;
    document.getElementById('detailed-overlay-ui').classList.add('active');
    // Hide standard UI elements to focus on the sheet
    planetDetailsUI.style.opacity = '0';
    ui.style.opacity = '0';
    controlsUI.style.opacity = '0';

    if (window.speakText && window.isVoiceEnabled && focusedPlanet) {
        let name = focusedPlanet.userData.name;
        if(planetDescriptions[name]){
           window.speakText(`Exploring databanks for ${name}. ${planetDescriptions[name].description}`);
        }
    }
}

function closeDetails() {
    isDetailOpen = false;
    document.getElementById('detailed-overlay-ui').classList.remove('active');
    // Restore standard UI
    planetDetailsUI.style.opacity = '1';
    ui.style.opacity = '1';
    controlsUI.style.opacity = '1';
}

function populateDetailOverlay(data) {
    const container = document.getElementById('detail-content');

    // Construct Missions HTML
    let missionsHTML = '';
    if (data.missions) {
        data.missions.forEach(m => {
            missionsHTML += `
                <div class="mission-row">
                    <div>
                        <div style="font-weight: bold; font-size: 14px; color: #fff;">${m.name}</div>
                        <div style="font-size: 10px; color: #9ca3af; letter-spacing: 1px;">${m.org}</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <span style="font-size: 10px; font-weight: bold; color: ${m.color}">${m.status}</span>
                        <div style="width: 6px; height: 6px; border-radius: 50%; background: ${m.color}; box-shadow: 0 0 5px ${m.color};"></div>
                    </div>
                </div>
            `;
        });
    }

    // Inject HTML
    container.innerHTML = `
        <div class="glass-sheet">
            <h1 class="sheet-title">${data.name}</h1>
            <div class="sheet-grid">
                <div class="sheet-left">
                    <h3 class="section-header">QUICK FACTS</h3>
                    <div class="stats-grid">
                        <div class="stat-box"><div class="stat-label">Velocity</div><div class="stat-val">${data.orbitalSpeed}</div></div>
                        <div class="stat-box"><div class="stat-label">Distance</div><div class="stat-val">${data.distanceFromSun}</div></div>
                        <div class="stat-box"><div class="stat-label">Gravity</div><div class="stat-val">${data.gravity}</div></div>
                    </div>

                    <div class="details-split">
                        <div class="detail-block">
                            <h4 class="block-title">SURFACE</h4>
                            <p class="block-text">${data.details?.surface || 'Data analyzing...'}</p>
                        </div>
                        <div class="detail-block">
                            <h4 class="block-title">ATMOSPHERE</h4>
                            <p class="block-text">${data.details?.atmosphere || 'Data analyzing...'}</p>
                        </div>
                    </div>
                </div>
                
                <div class="sheet-right">
                     <p class="big-desc">${data.description}</p>
                     <div class="mission-log">
                        <p class="section-header" style="margin-bottom: 15px;">MISSION LOG</p>
                        <div class="missions-list">${missionsHTML}</div>
                     </div>
                </div>
            </div>
        </div>
    `;
}

// Global Scroll Handler
window.addEventListener('wheel', (e) => {
    // Only trigger if we are focused on a planet and details aren't open yet
    if (focusedPlanet && !isDetailOpen) {
        if (e.deltaY > 30) {
            openDetails();
        }
    }
});


// --- STYLES ---
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700&family=Space+Grotesk:wght@300;500;700&display=swap';
document.head.appendChild(fontLink);

const style = document.createElement('style');
style.textContent = `
    body { margin: 0; overflow: hidden; background: #000; }
    #planet-info-ui, #planet-details-ui, #main-title-ui {
        opacity: 0;
        pointer-events: none;
        transition: all 0.8s cubic-bezier(0.19, 1, 0.22, 1);
    }
    #planet-info-ui.active, #planet-details-ui.active, #main-title-ui.active { opacity: 1; pointer-events: auto; transform: translateY(-50%) translateX(0); }
    
    .detail-card {
        background: rgba(255, 255, 255, 0.03);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 20px;
        border-radius: 15px;
        margin-bottom: 15px;
    }

    .niche-slider {
        -webkit-appearance: none; width: 100px; height: 2px;
        background: rgba(255,255,255,0.2); outline: none; margin: 0 10px;
    }
    .niche-slider::-webkit-slider-thumb {
        -webkit-appearance: none; width: 10px; height: 10px;
        background: #fff; border-radius: 50%; cursor: pointer;
    }

    /* --- NEW OVERLAY STYLES (Adapted from React Code) --- */
    #detailed-overlay-ui {
        position: fixed; inset: 0; z-index: 200;
        overflow-y: auto;
        transform: translateY(100%);
        transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }
    #detailed-overlay-ui.active { transform: translateY(0%); }
    
    /* Spacer to push content down so we can see planet initially */
    .spacer { height: 50vh; width: 100%; pointer-events: none; }

    .glass-sheet {
        min-height: 100vh;
        background: rgba(0,0,0,0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-top: 1px solid rgba(255,255,255,0.1);
        color: white;
        padding: 40px 80px;
        position: relative;
        box-shadow: 0 -10px 40px rgba(0,0,0,0.8);
    }
    
    .sheet-title {
        font-size: 8rem; font-family: 'Space Grotesk', serif;
        margin: -100px 0 20px 0; position: relative; z-index: 10;
        text-shadow: 0 10px 30px rgba(0,0,0,0.5);
    }
    .sheet-grid {
        display: grid; grid-template-columns: 2fr 1fr; gap: 60px;
        font-family: 'Outfit', sans-serif;
    }
    .section-header {
        font-size: 1.5rem; font-weight: bold; color: #bfdbfe;
        margin-bottom: 30px; display: flex; align-items: center; gap: 10px;
    }
    .section-header::before {
        content: ''; width: 8px; height: 8px; background: #3b82f6;
        border-radius: 50%; box-shadow: 0 0 10px #3b82f6;
    }
    
    /* Stats Grid */
    .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 40px; }
    .stat-box {
        background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
        padding: 20px; border-radius: 12px; transition: 0.3s;
    }
    .stat-box:hover { background: rgba(255,255,255,0.1); border-color: rgba(59,130,246,0.5); }
    .stat-label { font-size: 10px; color: #93c5fd; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 5px; }
    .stat-val { font-size: 1.8rem; font-family: 'Space Grotesk', monospace; font-weight: 300; }

    /* Text Blocks */
    .details-split { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
    .detail-block { background: rgba(255,255,255,0.05); padding: 30px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); }
    .block-title { font-size: 1.1rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; margin-bottom: 15px; margin-top: 0; }
    .block-text { color: #9ca3af; line-height: 1.6; font-size: 0.95rem; }

    /* Right Col */
    .big-desc { font-size: 1.5rem; font-weight: 300; line-height: 1.6; border-left: 2px solid #3b82f6; padding-left: 25px; margin-top: 0; }
    .mission-log { background: rgba(30, 58, 138, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); padding: 25px; border-radius: 12px; margin-top: 40px; }
    .mission-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.05); padding: 12px 0; }
    .mission-row:last-child { border-bottom: none; }

    .explore-btn {
        margin-top: 30px;
        padding: 12px 30px; background: #fff; color: #000;
        border: none; border-radius: 30px; font-weight: bold; font-family: 'Space Grotesk';
        cursor: pointer; transition: transform 0.2s;
    }
    .explore-btn:hover { transform: scale(1.05); }
    
    /* Scrollbar Hide */
    ::-webkit-scrollbar { width: 0px; background: transparent; }
`;
document.head.appendChild(style);

// --- DOM ELEMENTS ---

// 1. MAIN TITLE
const mainTitleUI = document.createElement('div');
mainTitleUI.id = 'main-title-ui';
mainTitleUI.className = 'active';
mainTitleUI.style.cssText = `
    position: fixed; top: 50%; left: 60px; transform: translateY(-50%);
    z-index: 100; color: white; font-family: 'Space Grotesk', sans-serif;
    width: 500px; text-shadow: 0 10px 30px rgba(0,0,0,0.5);
`;
mainTitleUI.innerHTML = `
    <h1 style="font-size: 5em; margin: 0; font-weight: 700; letter-spacing: 5px; line-height: 0.9; text-transform: uppercase;">Solar System</h1>
    <div style="width: 80px; height: 2px; background: #fff; margin: 25px 0; opacity: 0.3;"></div>
    <p style="font-size: 1.1em; line-height: 1.6; opacity: 0.6; font-weight: 300; font-family: 'Outfit', sans-serif;">
        A gravitationally bound system of the Sun and the objects that orbit it.
    </p>
`;
document.body.appendChild(mainTitleUI);

// 2. LEFT PANEL (MODIFIED WITH EXPLORE BUTTON)
const planetInfoUI = document.createElement('div');
planetInfoUI.id = 'planet-info-ui';
planetInfoUI.style.cssText = `
    position: fixed; top: 50%; left: 60px; transform: translateY(-50%) translateX(-30px);
    z-index: 100; color: white; font-family: 'Space Grotesk', sans-serif;
    width: 450px; text-shadow: 0 10px 30px rgba(0,0,0,0.5);
`;
planetInfoUI.innerHTML = `
    <h3 id="planet-subtitle" style="color: #60a5fa; letter-spacing: 0.2em; font-size: 0.9em; margin-bottom: 10px; font-weight: 500;"></h3>
    <h1 id="planet-name" style="font-size: 6em; margin: 0; font-weight: 700; letter-spacing: -2px; line-height: 0.9; text-transform: uppercase; background: linear-gradient(180deg, #fff 0%, rgba(255,255,255,0.5) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></h1>
    <div style="width: 60px; height: 4px; background: #fff; margin: 30px 0;"></div>
    <p id="planet-description" style="font-size: 1.1em; line-height: 1.6; opacity: 0.7; font-weight: 300; font-family: 'Outfit', sans-serif;"></p>
    
    <div style="display: flex; align-items: center; gap: 20px;">
        <button id="explore-btn" class="explore-btn">EXPLORE DATA</button>
        <span style="margin-top: 30px; font-size: 10px; color: #9ca3af; letter-spacing: 1px; animation: pulse 2s infinite;">SCROLL DOWN &darr;</span>
    </div>
`;
document.body.appendChild(planetInfoUI);

// Event listener for the button
document.getElementById('explore-btn').addEventListener('click', openDetails);

// 3. RIGHT PANEL (TECHNICAL DETAILS) - KEPT AS REQUESTED
const planetDetailsUI = document.createElement('div');
planetDetailsUI.id = 'planet-details-ui';
planetDetailsUI.style.cssText = `
    position: fixed; top: 50%; right: 60px; transform: translateY(-50%) translateX(30px);
    z-index: 100; color: white; font-family: 'Space Grotesk', sans-serif; width: 280px; transition: opacity 0.5s;
`;
planetDetailsUI.innerHTML = `
    <div class="detail-card">
        <div style="font-size: 0.7em; letter-spacing: 2px; opacity: 0.5; margin-bottom: 5px; text-transform: uppercase;">Orbital Velocity</div>
        <div id="orbital-speed" style="font-size: 1.5em; font-weight: 500;"></div>
    </div>
    <div class="detail-card">
        <div style="font-size: 0.7em; letter-spacing: 2px; opacity: 0.5; margin-bottom: 5px; text-transform: uppercase;">Solar Distance</div>
        <div id="distance-from-sun" style="font-size: 1.5em; font-weight: 500;"></div>
    </div>
    <div class="detail-card">
        <div style="font-size: 0.7em; letter-spacing: 2px; opacity: 0.5; margin-bottom: 5px; text-transform: uppercase;">Surface Gravity</div>
        <div id="gravity" style="font-size: 1.5em; font-weight: 500;"></div>
    </div>
`;
document.body.appendChild(planetDetailsUI);

// 4. DETAILED OVERLAY (THE "SHEET")
const detailedOverlayUI = document.createElement('div');
detailedOverlayUI.id = 'detailed-overlay-ui';
// Logic to close on scroll up at top
detailedOverlayUI.addEventListener('wheel', (e) => {
    if (detailedOverlayUI.scrollTop === 0 && e.deltaY < -30) {
        closeDetails();
    }
});
detailedOverlayUI.innerHTML = `
    <div class="spacer"></div>
    <div id="detail-content"></div>
`;
document.body.appendChild(detailedOverlayUI);


// --- NAV & CONTROLS ---
const ui = document.createElement('div');
ui.style.cssText = `position: fixed; bottom: 40px; left: 50%; transform: translateX(-50%); z-index: 100; display: flex; flex-direction: row; gap: 8px; padding: 10px; background: rgba(0, 0, 0, 0.2); backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 100px; transition: opacity 0.5s;`;
document.body.appendChild(ui);

["Sun", "Mercury", "Venus", "Earth", "Moon", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Reset"].forEach(name => {
    const btn = document.createElement('button');
    btn.innerText = name;
    btn.style.cssText = `background: transparent; border: none; color: rgba(255,255,255,0.5); padding: 10px 20px; cursor: pointer; border-radius: 100px; font-size: 12px; font-family: 'Space Grotesk', sans-serif; font-weight: 500; transition: all 0.4s ease; outline: none; text-transform: uppercase; letter-spacing: 1px;`;
    btn.onclick = () => {
        document.querySelectorAll('#app button').forEach(b => b.style.color = 'rgba(255,255,255,0.5)');
        btn.style.color = '#fff';
        btn.style.background = 'rgba(255,255,255,0.1)';
        focusOnPlanet(name);

        if (name !== 'Reset' && window.speakText && window.isVoiceEnabled) {
            const description = planetDescriptions[name];
            if (description) {
                window.speakText(`Arriving at ${description.name}. ${description.subtitle}.`);
            }
        } else if (name === 'Reset' && window.speakText && window.isVoiceEnabled) {
            window.speakText("Resetting view. Returning to Solar System overview.");
        }
    };
    ui.appendChild(btn);
});

const controlsUI = document.createElement('div');
controlsUI.style.cssText = `
    position: fixed; top: 100px; left: 60px; z-index: 101; 
    background: rgba(15, 15, 15, 0.4); backdrop-filter: blur(25px);
    padding: 12px 25px; border-radius: 100px; color: #fff; 
    font-family: 'Space Grotesk', sans-serif; border: 1px solid rgba(255,255,255,0.1); 
    display: flex; align-items: center; gap: 30px; transition: opacity 0.5s;
`;
controlsUI.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 9px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.5;">Spin</span>
        <input type="range" id="rotSlider" class="niche-slider" min="0" max="10" step="1" value="1">
        <span id="rotVal" style="font-size: 10px; width: 25px;">1.0x</span>
    </div>
    <div style="width: 1px; height: 15px; background: rgba(255,255,255,0.1);"></div>
    <div style="display: flex; align-items: center; gap: 10px;">
        <span style="font-size: 9px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.5;">Light</span>
        <input type="range" id="lightSlider" class="niche-slider" min="0" max="15" step="0.5" value="5.0">
        <span id="lightVal" style="font-size: 10px; width: 25px;">5.0</span>
    </div>
`;
document.body.appendChild(controlsUI);

document.getElementById('rotSlider').oninput = (e) => {
    globalRotationMultiplier = parseFloat(e.target.value);
    document.getElementById('rotVal').innerText = globalRotationMultiplier.toFixed(1) + 'x';
};
document.getElementById('lightSlider').oninput = (e) => {
    sunLight.intensity = parseFloat(e.target.value);
    document.getElementById('lightVal').innerText = sunLight.intensity.toFixed(1);
};

// --- ANIMATION LOOP ---
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.0, 0.4, 0.95));

const clock = new THREE.Clock();

function animate() {
    const delta = clock.getDelta();

    // Standard Planet Rotation
    planets.forEach(p => {
        const rotationStep = delta * (p.userData.rotationSpeed * globalRotationMultiplier);
        p.rotation.y += rotationStep;

        if (p.userData.name === "Sun") return;

        // Stop Orbiting if details are open
        if (!isDetailOpen) {
            let orbitSpeed = { "Mercury": 0.3975, "Venus": -0.295, "Earth": 0.25, "Mars": 0.2025, "Jupiter": 0.11, "Saturn": 0.084, "Uranus": 0.0575, "Neptune": 0.045 }[p.userData.name] || 0.05;
            p.userData.angle += delta * orbitSpeed;
        }

        if (p.tick) p.tick(delta);
        if (p.userData.name === "Earth") {
            if (moonGroup.tick && focusedPlanet !== moonGroup) {
                moonGroup.tick(-delta);
                moonGroup.rotation.y -= rotationStep;
            }
            moonGroup.rotation.x = 0;
            moonGroup.rotation.z = 0;
        }
    });

    if (!focusedPlanet) {
        // Solar System View
        planets.forEach(p => {
            p.position.set(Math.cos(p.userData.angle) * p.userData.radius, 0, Math.sin(p.userData.angle) * p.userData.radius);
        });
        asteroidBelt.position.set(0, 0, 0);
        sunLight.position.set(0, 0, 0);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.1);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;

    } else if (focusedPlanet === moonGroup) {
        // Moon Logic
        const earthX = Math.cos(globeGroup.userData.angle) * globeGroup.userData.radius;
        const earthZ = Math.sin(globeGroup.userData.angle) * globeGroup.userData.radius;
        globeGroup.position.set(-moonGroup.position.x, -moonGroup.position.y, -moonGroup.position.z);
        const moonWorldX = earthX + moonGroup.position.x;
        const moonWorldZ = earthZ + moonGroup.position.z;
        planets.forEach(p => {
            if (p !== globeGroup) {
                const pX = Math.cos(p.userData.angle) * p.userData.radius;
                const pZ = Math.sin(p.userData.angle) * p.userData.radius;
                p.position.set(pX - moonWorldX, 0, pZ - moonWorldZ);
            }
        });
        sunLight.position.set(0 - moonWorldX, 0, 0 - moonWorldZ);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.1);

    } else {
        // Focused Planet Logic
        const fX = Math.cos(focusedPlanet.userData.angle) * focusedPlanet.userData.radius;
        const fZ = Math.sin(focusedPlanet.userData.angle) * focusedPlanet.userData.radius;
        focusedPlanet.position.set(0, 0, 0);

        // Explore Mode Visual Shift
        if (isDetailOpen) {
            // Shift planet slightly up/scale up when details open (mimicking React code)
            const targetY = 10;
            const targetScale = 1.2;
            focusedPlanet.position.y = THREE.MathUtils.lerp(focusedPlanet.position.y, targetY, 0.05);
            focusedPlanet.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.05);
        } else {
            focusedPlanet.position.y = THREE.MathUtils.lerp(focusedPlanet.position.y, 0, 0.05);
            focusedPlanet.scale.lerp(new THREE.Vector3(1, 1, 1), 0.05);
        }

        sunLight.position.set(0 - fX, 0, 0 - fZ);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.1);
        controls.autoRotate = !isDetailOpen; // Stop rotation if details open
    }

    controls.update();
    composer.render();
    requestAnimationFrame(animate);
}

function makeStars(count, radius) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const r = radius * (0.9 + Math.random() * 0.1);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xffffff, size: 60, transparent: true, opacity: 0.4 }));
}
scene.add(makeStars(3000, 400000));
animate();

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});