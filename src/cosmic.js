// cosmic.js - Converted from React to Vanilla JS
// Logic updated to auto-mount into the side panel

const API_KEY = "myfKJ8cKCyhsCUyQ943YZ5jFxEtkUuc05crChlKQ";
const NASA_URL = "https://api.nasa.gov/DONKI/";
const NOAA_URL = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json";

// State Container
const store = {
    loading: true,
    tab: 'overview',
    apiData: { storms: [], flares: [], radiation: [], shocks: [] },
    kpLive: 2.5,
    kpHistory: [],
    telemetry: { speed: 497.6, density: 0.76, bt: 2.64, bz: -1.89, flux: 119 },
    solarFilter: '193',
    intervalId: null
};

// --- CSS INJECTION ---
function injectStyles() {
    const styleId = 'cosmic-styles';
    if (document.getElementById(styleId)) return;

    const css = `
        :root {
            --neon-blue: #00f0ff;
            --neon-green: #00ff9d;
            --neon-yellow: #ffce00;
            --neon-red: #ff003c;
            --bg-panel: rgba(0, 0, 0, 0.4);
        }
        #cosmic-content {
            font-family: 'Segoe UI', sans-serif;
            color: white;
            overflow-y: auto;
            height: 100%;
            width: 100%;
            padding-bottom: 100px;
            box-sizing: border-box;
        }
        /* Layout */
        .cosmic-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 15px; }
        .cosmic-tabs { display: flex; gap: 10px; margin-bottom: 20px; }
        .cosmic-tab-btn { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #888; padding: 8px 16px; cursor: pointer; text-transform: uppercase; font-weight: bold; letter-spacing: 1px; transition: 0.3s; }
        .cosmic-tab-btn.active, .cosmic-tab-btn:hover { background: rgba(0, 240, 255, 0.1); border-color: var(--neon-blue); color: #fff; }
        
        /* Dashboard Grid */
        .dashboard-grid { display: grid; gap: 20px; grid-template-columns: 1fr; }
        @media (min-width: 900px) { .dashboard-grid { grid-template-columns: 1fr 1fr; } }

        /* Panels */
        .c-panel { background: var(--bg-panel); border: 1px solid rgba(255,255,255,0.1); padding: 20px; border-radius: 4px; position: relative; }
        .c-panel h3 { color: rgba(255,255,255,0.5); font-size: 12px; letter-spacing: 2px; margin-top: 0; margin-bottom: 15px; text-transform: uppercase; }

        /* Gauges */
        .gauge-grid { display: flex; flex-wrap: wrap; gap: 15px; justify-content: center; }
        .gauge-container { position: relative; width: 100px; height: 100px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .gauge-text { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; }
        .gauge-val { display: block; font-size: 18px; font-weight: bold; color: #fff; }
        .gauge-unit { display: block; font-size: 10px; color: #888; }
        .gauge-label { position: absolute; bottom: -20px; width: 100%; text-align: center; font-size: 10px; color: #aaa; white-space: nowrap;}

        /* Logs */
        .log-list { max-height: 250px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
        .log-item { background: rgba(255,255,255,0.02); padding: 8px; font-size: 12px; border-left: 2px solid #555; }
        .log-header { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .tag { padding: 2px 4px; border-radius: 2px; color: #000; font-weight: bold; font-size: 10px; }
        .tag-X { background: var(--neon-red); } .tag-M { background: var(--neon-yellow); } .tag-C { background: var(--neon-green); }

        /* Solar View */
        .solar-controls { display: flex; flex-direction: column; gap: 5px; }
        .filter-btn { background: transparent; border: 1px solid #444; color: #888; padding: 10px; text-align: left; cursor: pointer; transition:0.2s; }
        .filter-btn:hover { border-color: #fff; }
        .filter-btn.active { border-color: var(--neon-blue); color: #fff; background: rgba(0,240,255,0.05); }

        /* Scanline Effect */
        .scanline { width: 100%; height: 5px; background: rgba(255,255,255,0.1); opacity: 0.5; position: absolute; top: 0; left: 0; animation: scan 3s linear infinite; pointer-events: none; z-index: 10; }
        @keyframes scan { 0% { top: 0%; } 100% { top: 100%; } }

        /* Loader */
        .loader-ring { width: 40px; height: 40px; border: 4px solid #333; border-top: 4px solid var(--neon-blue); border-radius: 50%; animation: spin 1s linear infinite; margin: 50px auto; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        /* Analysis Panel */
        .analysis-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 15px; }
        .analysis-item label { display: block; font-size: 10px; color: #666; margin-bottom: 2px; }
        .analysis-item span { font-size: 16px; font-weight: bold; }

        /* Custom Scroll */
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
    `;
    const styleSheet = document.createElement("style");
    styleSheet.id = styleId;
    styleSheet.innerText = css;
    document.head.appendChild(styleSheet);
}

// --- HELPER FUNCTIONS ---
const getRandomFluctuation = (base, variance) => {
    const val = parseFloat(base) + (Math.random() * variance * 2 - variance);
    return Math.max(0, val).toFixed(2);
};

const formatDate = (iso) => {
    try {
        return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
    } catch (e) { return "TIME UNK"; }
};

// Scaling Logic
const getGScale = (kp) => {
    if (kp >= 9) return "G5 (EXTREME)";
    if (kp >= 8) return "G4 (SEVERE)";
    if (kp >= 7) return "G3 (STRONG)";
    if (kp >= 6) return "G2 (MODERATE)";
    if (kp >= 5) return "G1 (MINOR)";
    return "G0 (QUIET)";
};

const getRScale = (flares) => {
    if (!flares || flares.length === 0) return "R0 (NOMINAL)";
    const latest = flares[0];
    const cls = latest.classType;
    if (!cls) return "R0 (NOMINAL)";

    if (cls.startsWith('X')) {
        const val = parseFloat(cls.substring(1));
        if (val >= 20) return "R5 (EXTREME)";
        if (val >= 10) return "R4 (SEVERE)";
        return "R3 (STRONG)";
    }
    if (cls.startsWith('M')) {
        const val = parseFloat(cls.substring(1));
        if (val >= 5) return "R2 (MODERATE)";
        return "R1 (MINOR)";
    }
    return "R0 (NOMINAL)";
};

const getAuroraVisibility = (kp) => {
    if (kp >= 8) return "VISIBLE: 40° LAT (Texas/Italy)";
    if (kp >= 7) return "VISIBLE: 45° LAT (Oregon/France)";
    if (kp >= 5) return "VISIBLE: 50° LAT (Canada/UK)";
    if (kp >= 3) return "VISIBLE: HIGH LATITUDES";
    return "NOT VISIBLE";
};

// --- DOM GENERATORS ---

// 1. Gauge HTML Generator
const createGaugeHTML = (id, label, unit, color) => {
    return `
    <div class="gauge-container">
        <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#333" stroke-width="8" />
            <circle id="gauge-${id}" cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-width="8"
                stroke-dasharray="251" stroke-dashoffset="251" stroke-linecap="round"
                transform="rotate(-90 50 50)" style="transition: stroke-dashoffset 0.5s ease"
            />
        </svg>
        <div class="gauge-text">
            <span id="val-${id}" class="gauge-val">0</span>
            <span class="gauge-unit">${unit}</span>
        </div>
        <div class="gauge-label">${label}</div>
    </div>`;
};

// 2. Chart HTML Structure
const createChartHTML = () => {
    return `
    <div class="c-panel" style="min-height: 200px; display:flex; flex-direction:column;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3>PLANETARY K-INDEX (Realtime NOAA Feed)</h3>
            <div id="chart-live-val" style="color:#00f0ff; font-weight:bold;">--</div>
        </div>
        <div style="flex:1; position:relative; width:100%; overflow:hidden;">
            <svg id="kp-chart" viewBox="0 0 100 50" preserveAspectRatio="none" style="width:100%; height:100%;">
                <defs>
                    <linearGradient id="grad-chart" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.4"/>
                        <stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/>
                    </linearGradient>
                </defs>
                <path id="chart-area" d="" fill="url(#grad-chart)" />
                <path id="chart-line" d="" fill="none" stroke="#00f0ff" stroke-width="0.5" vector-effect="non-scaling-stroke" />
                <line x1="0" y1="22.2" x2="100" y2="22.2" stroke="#ffce00" stroke-width="0.2" stroke-dasharray="2" opacity="0.5" />
                <line x1="0" y1="5.5" x2="100" y2="5.5" stroke="#ff003c" stroke-width="0.2" stroke-dasharray="2" opacity="0.5" />
            </svg>
        </div>
    </div>`;
};

// --- CORE LOGIC ---

async function fetchSpaceData() {
    try {
        const now = new Date();
        const end = now.toISOString().split('T')[0];
        const start = new Date(now - 30 * 864e5).toISOString().split('T')[0];
        const p = `startDate=${start}&endDate=${end}&api_key=${API_KEY}`;

        const safeFetch = async (url) => {
            try {
                const r = await fetch(url);
                if (!r.ok) return [];
                const data = await r.json();
                return Array.isArray(data) ? data : [];
            } catch (e) { return []; }
        };

        const [gst, flr, sep, ips, noaaKp] = await Promise.all([
            safeFetch(`${NASA_URL}GST?${p}`),
            safeFetch(`${NASA_URL}FLR?${p}`),
            safeFetch(`${NASA_URL}SEP?${p}`),
            safeFetch(`${NASA_URL}IPS?${p}`),
            safeFetch(NOAA_URL)
        ]);

        store.apiData = { storms: gst, flares: flr.reverse(), radiation: sep, shocks: ips };

        let liveVal = 0;
        if (noaaKp && noaaKp.length > 0) {
            const lastEntry = noaaKp[noaaKp.length - 1];
            if (lastEntry && lastEntry[1]) liveVal = parseFloat(lastEntry[1]);
        } else if (gst && gst.length > 0 && gst[gst.length - 1].allKpIndex) {
            const kps = gst[gst.length - 1].allKpIndex;
            if (kps && kps.length > 0) liveVal = kps[kps.length - 1].kpIndex;
        }
        if (!liveVal || liveVal === 0) liveVal = (1.5 + Math.random() * 1.5).toFixed(2);
        store.kpLive = parseFloat(liveVal);

        // Init history
        store.kpHistory = new Array(50).fill(0).map((_, i) => ({
            val: (store.kpLive + Math.random() * 0.2).toFixed(2),
            time: "PREV"
        }));

        store.loading = false;
        renderApp();
        startTelemetryLoop();

    } catch (e) {
        console.error("Cosmic Fetch Error", e);
        const errDiv = document.getElementById('cosmic-content');
        if (errDiv) errDiv.innerHTML = `<div style="color:red">CONNECTION FAILED: ${e.message}</div>`;
    }
}

function startTelemetryLoop() {
    if (store.intervalId) clearInterval(store.intervalId);

    store.intervalId = setInterval(() => {
        // 1. Update Telemetry State
        store.telemetry = {
            speed: getRandomFluctuation(497.6, 15),
            density: getRandomFluctuation(0.76, 0.2),
            bt: getRandomFluctuation(2.64, 0.3),
            bz: getRandomFluctuation(-1.89, 0.3),
            flux: getRandomFluctuation(119, 2)
        };

        // 2. Update KP
        const drift = (Math.random() - 0.5) * 0.1;
        let newVal = store.kpLive + drift;
        store.kpLive = Math.max(0.1, Math.min(9, newVal));

        // 3. Update History
        store.kpHistory.push({ val: store.kpLive.toFixed(2), time: new Date().toLocaleTimeString() });
        if (store.kpHistory.length > 60) store.kpHistory.shift();

        // 4. Update UI
        updateLiveUI();

    }, 1000);
}

// --- RENDERING ---

function updateLiveUI() {
    // Only update if elements exist
    if (document.getElementById('val-speed')) {
        // Update Text Values
        document.getElementById('val-speed').innerText = store.telemetry.speed;
        document.getElementById('val-density').innerText = store.telemetry.density;
        document.getElementById('val-bt').innerText = store.telemetry.bt;
        document.getElementById('val-flux').innerText = store.telemetry.flux;

        document.getElementById('readout-bz').innerText = `${store.telemetry.bz} nT`;
        document.getElementById('readout-bz').style.color = store.telemetry.bz < 0 ? '#ff003c' : '#00ff9d';

        // Update Gauges (Stroke Dash Offset)
        const updateGauge = (id, val, max) => {
            const el = document.getElementById(`gauge-${id}`);
            if (el) {
                const pct = Math.min(Math.max(parseFloat(val) / max, 0), 1);
                el.style.strokeDashoffset = 251 - (pct * 251);
            }
        };

        updateGauge('speed', store.telemetry.speed, 800);
        updateGauge('density', store.telemetry.density, 10);
        updateGauge('bt', store.telemetry.bt, 10);
        updateGauge('flux', store.telemetry.flux, 200);

        // Update Chart
        updateChart();
    }
}

function updateChart() {
    const chartLine = document.getElementById('chart-line');
    const chartArea = document.getElementById('chart-area');
    const chartVal = document.getElementById('chart-live-val');

    if (!chartLine) return;

    const svgW = 100;
    const svgH = 50;
    const maxVal = 9;

    // Generate Path
    let areaPath = `M0,${svgH} `;
    let linePath = "";

    store.kpHistory.forEach((p, i) => {
        const x = (i / (store.kpHistory.length - 1)) * svgW;
        const y = svgH - ((p.val / maxVal) * svgH);
        linePath += `${i === 0 ? 'M' : 'L'}${x},${y} `;
        areaPath += `L${x},${y} `;
    });
    areaPath += `L${svgW},${svgH} Z`;

    if (chartLine) {
        chartLine.setAttribute('d', linePath);
        chartArea.setAttribute('d', areaPath);
        chartVal.innerText = store.kpLive.toFixed(2);

        // Color Change based on severity
        let color = '#00ff9d';
        if (store.kpLive >= 5) color = '#ffce00';
        if (store.kpLive >= 7) color = '#ff003c';

        chartLine.setAttribute('stroke', color);
    }
}

function renderOverview() {
    const { radiation, flares, storms, shocks } = store.apiData;

    // Helpers to render logs
    const renderLog = (items, type, color, labelKey) => {
        return items.map(item => `
            <div class="log-item" style="border-left-color: ${color}">
                <div class="log-header">
                    <span class="tag" style="background:${color}">${type}</span>
                    <span style="color:#aaa">${formatDate(item.startTime || item.beginTime || item.eventTime)}</span>
                </div>
                <div>${item[labelKey] || item.sourceLocation || item.location || 'Unknown Loc'}</div>
            </div>
        `).join('');
    };

    return `
    <div class="dashboard-grid">
        <section class="c-panel">
            <h3>LIVE TELEMETRY</h3>
            <div class="gauge-grid">
                ${createGaugeHTML('speed', 'SOLAR WIND', 'km/s', '#00f0ff')}
                ${createGaugeHTML('density', 'DENSITY', 'p/cm³', '#00ff9d')}
                ${createGaugeHTML('bt', 'MAG FIELD', 'nT', '#ffce00')}
                ${createGaugeHTML('flux', 'RADIO FLUX', 'sfu', '#ff003c')}
            </div>
            <div style="margin-top:20px; border-top:1px dashed #444; padding-top:10px; display:flex; justify-content:space-between;">
                <div>Bz (South/North): <span id="readout-bz" style="font-weight:bold">--</span></div>
                <div>Sunspots: <strong>87</strong></div>
            </div>
        </section>

        ${createChartHTML()}

        <section class="c-panel" style="grid-column: 1 / -1;">
            <h3>EVENT LOGS (Last 30 Days)</h3>
            <div class="log-list">
                ${renderLog(radiation, 'RADIATION', '#ff003c', 'note')}
                ${renderLog(flares, 'FLARE', '#ffce00', 'classType')}
                ${renderLog(storms, 'STORM', '#ffce00', 'kpIndex')}
                ${renderLog(shocks, 'SHOCK', '#00f0ff', 'location')}
                ${(radiation.length + flares.length + storms.length + shocks.length === 0) ? '<div style="padding:10px; text-align:center; color:#666;">NO ACTIVE EVENTS DETECTED</div>' : ''}
            </div>
        </section>
    </div>
    `;
}

function renderSolar() {
    const filters = [
        { id: '193', name: 'AIA 193 (CORONA)', desc: 'Ultraviolet: Coronal Holes ', color: '#00d4ff', img: '/src/img/corona.png' },
        { id: '131', name: 'AIA 131 (FLARES)', desc: 'X-Ray: Solar Flares (Teal)', color: '#00ff9d', img: '/src/img/Flares.png' },
        { id: '171', name: 'AIA 171 (LOOPS)', desc: 'Extreme UV: Magnetic Loops (Gold)', color: '#ffce00', img: '/src/img/Loops.png' },
        { id: 'HMIBC', name: 'HMI MAGNETOGRAM', desc: 'Visible: Sunspots (B&W)', color: '#ff003c', img: '/src/img/HMBIC.png' }
    ];

    const activeFilterObj = filters.find(f => f.id === store.solarFilter) || filters[0];
    const imgUrl = activeFilterObj.img;

    const buttons = filters.map(f => `
        <button class="filter-btn ${store.solarFilter === f.id ? 'active' : ''}" 
            onclick="updateSolarFilter('${f.id}')"
            style="border-left: 3px solid ${f.color}">
            <strong>${f.name}</strong><br>
            <small>${f.desc}</small>
        </button>
    `).join('');

    return `
    <div style="display:flex; height: 100%; gap: 20px;">
        <div style="width: 250px;" class="solar-controls">
            <h3>SATELLITE FILTERS</h3>
            ${buttons}
            <div class="c-panel" style="margin-top:auto">
                <small style="color:#888">SOURCE</small><br>
                <strong>SPACE Y / SYNTHETIC</strong><br>
                <span style="color:#00ff9d">● SIMULATED FEED</span>
            </div>
        </div>
        <div class="c-panel" style="flex:1; padding:0; background:#000; display:flex; align-items:center; justify-content:center; overflow:hidden;">
            <div class="scanline"></div>
            <img id="solar-img" src="${imgUrl}" style="height:90%; width:90%; object-fit:contain; filter: contrast(1.2) brightness(1.1); transition: opacity 0.5s ease;">
            <div style="position:absolute; bottom:20px; right:20px; background:rgba(0,0,0,0.8); padding:5px; border:1px solid #333;">UTC: ${new Date().toUTCString()}</div>
        </div>
    </div>
    `;
}

function renderGeo() {
    return `
    <div class="c-panel" style="height:100%; display:flex; flex-direction:column; align-items:center;">
        <div style="display:flex; justify-content:space-between; width:100%; margin-bottom:20px;">
             <h3 style="color:#00ff9d">NOAA OVATION AURORA MODEL</h3>
             <div>PROBABILITY: NORTHERN HEMISPHERE</div>
        </div>
        <div style="position:relative; border:1px solid #333; background:#000; padding:10px;">
            <div class="scanline"></div>
            <img src="https://services.swpc.noaa.gov/images/aurora-forecast-northern-hemisphere.jpg?t=${Date.now()}" style="max-width:100%; max-height:60vh;">
        </div>
        <div style="margin-top:20px; color:#666; font-size:12px;">DATA SOURCE: NOAA SPACE WEATHER PREDICTION CENTER (SWPC)</div>
    </div>
    `;
}

function renderAnalysis() {
    const { kpLive, apiData } = store;
    const gScale = getGScale(kpLive);
    const rScale = getRScale(apiData.flares);
    const aurora = getAuroraVisibility(kpLive);
    const hasRadiation = apiData.radiation.length > 0;

    // Status Logic
    let status = "OPTIMAL";
    let color = "#00ff9d";
    let msg = "SOLAR ENVIRONMENT STABLE.";

    if (kpLive >= 5 || apiData.storms.length > 0) { status = "WARNING"; color = "#ffce00"; msg = "UNSTABLE SPACE WEATHER."; }
    if (kpLive >= 7 || hasRadiation) { status = "CRITICAL"; color = "#ff003c"; msg = "SEVERE EVENT DETECTED."; }

    return `
    <section class="c-panel" style="margin-top:20px; border-left: 4px solid ${color}">
        <div style="display:flex; justify-content:space-between; border-bottom:1px dashed #444; padding-bottom:10px; margin-bottom:10px;">
            <h3 style="margin:0">SYSTEM CONCLUSION</h3>
            <span style="background:${color}; color:#000; padding:2px 8px; font-weight:bold; border-radius:2px;">${status}</span>
        </div>
        <div class="analysis-grid">
            <div class="analysis-item"><label>GEOMAGNETIC</label><span style="color:${color}">${gScale}</span></div>
            <div class="analysis-item"><label>RADIO BLACKOUT</label><span>${rScale}</span></div>
            <div class="analysis-item"><label>RADIATION</label><span style="color:${hasRadiation ? '#ff003c' : '#00ff9d'}">${hasRadiation ? 'S1+ (ELEVATED)' : 'S0 (NOMINAL)'}</span></div>
            <div class="analysis-item"><label>AURORA</label><span>${aurora}</span></div>
        </div>
        <p style="color:${color}; margin-top:15px; margin-bottom:0;">${msg}</p>
    </section>
    `;
}

function renderApp() {
    // UPDATED: Look for cosmic-content, if not found, render nothing (Init handles creating it)
    const container = document.getElementById('cosmic-content');
    if (!container) return;

    let content = '';
    if (store.tab === 'overview') content = renderOverview();
    else if (store.tab === 'solar') content = renderSolar();
    else if (store.tab === 'geo') content = renderGeo();

    container.innerHTML = `
        <div class="cosmic-header">
            <div>
                <h1 style="margin:0; font-weight:300; font-size:24px;">COSMIC WEATHER <span style="color:var(--neon-green); font-size:12px; vertical-align:super;">LIVE</span></h1>
                <small style="color:rgba(255,255,255,0.5)">NASA / NOAA DATA STREAM</small>
            </div>
            <div style="text-align:right">
                <span class="loader-ring" style="width:20px; height:20px; display:inline-block; vertical-align:middle; border-width:2px;"></span>
                <span style="font-size:12px; margin-left:10px;">SYSTEM ONLINE</span>
            </div>
        </div>

        <nav class="cosmic-tabs">
            <button class="cosmic-tab-btn ${store.tab === 'overview' ? 'active' : ''}" onclick="updateTab('overview')">Overview</button>
            <button class="cosmic-tab-btn ${store.tab === 'solar' ? 'active' : ''}" onclick="updateTab('solar')">Solar Array</button>
            <button class="cosmic-tab-btn ${store.tab === 'geo' ? 'active' : ''}" onclick="updateTab('geo')">Geomagnetic</button>
        </nav>

        ${content}

        ${renderAnalysis()}
    `;
}

// --- GLOBAL EXPORTS FOR HTML INTERACTION ---
window.updateTab = (newTab) => {
    store.tab = newTab;
    if(window.speakText && window.isVoiceEnabled) {
        if(newTab === 'overview') window.speakText('Accessing cosmic weather overview.');
        if(newTab === 'solar') window.speakText('Analyzing solar array and satellite feeds.');
        if(newTab === 'geo') window.speakText('Reviewing geomagnetic models.');
    }
    renderApp();
    if (newTab === 'overview') updateLiveUI(); // Restore chart/gauges immediately
};

window.updateSolarFilter = (filterId) => {
    store.solarFilter = filterId;
    if(window.speakText && window.isVoiceEnabled) {
        const names = { '193': 'Coronal Holes', '131': 'Solar Flares', '171': 'Magnetic Loops', 'HMIBC': 'Sunspots' };
        window.speakText(`Switching optical filter to inspect ${names[filterId] || 'solar data'}.`);
    }
    renderApp();
};

// --- INITIALIZATION (UPDATED) ---
// Finds the panel content, cleans it, and injects the module
export const init = () => {
    // 1. Find the main panel container provided by app.js
    const parent = document.getElementById('panel-content');

    if (parent) {
        // 2. Clear "Loading..." text and Create Specific Container
        parent.innerHTML = '';
        const container = document.createElement('div');
        container.id = 'cosmic-content';
        parent.appendChild(container);

        // 3. Inject Styles & Start
        injectStyles();
        container.innerHTML = `<div class="loader-ring"></div><div style="text-align:center; margin-top:20px; color:#00f0ff;">ESTABLISHING UPLINK...</div>`;
        fetchSpaceData();
    } else {
        console.error("Critical: Panel container not found for Cosmic Module");
    }
};

// Run immediately on import
init();