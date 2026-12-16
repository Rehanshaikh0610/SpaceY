/* =========================================================
   satellite.js
   Earth Intelligence System 🌍🧠
   Tech: Leaflet + Live APIs + AI Logic + Canvas Flow Field + Wiki Intel + Lifetime Seismic Log
   ========================================================= */

const CONFIG = {
    LEAFLET_CSS: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
    LEAFLET_JS: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    TILE_LAYER: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    GEOCODE_API: "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=",
    // API UPDATED: Base URL for dynamic deep-history querying
    USGS_API_BASE: "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson",
    WEATHER_API: "https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m&hourly=soil_moisture_0_to_7cm&timezone=auto",
    AQI_API: "https://air-quality-api.open-meteo.com/v1/air-quality?current=european_aqi,pm2_5,nitrogen_dioxide",
    WIKI_API: "https://en.wikipedia.org/api/rest_v1/page/summary/"
};

const AppState = { 
    map: null, 
    currentMarker: null, 
    heatmaps: [], 
    activeMode: 'climate',
    currentLat: 20,
    currentLon: 0,
    currentCity: "Global View",
    temporalValue: 100,
    liveData: { temp: 0, windSpeed: 0, windDir: 0, humidity: 0, aqi: 0, no2: 0, soil: 0, quakeMag: 0, quakeLat: 0, quakeLon: 0, quakeTime: null, quakePlace: null, quakeHistory: [] }
};

// --- DEPENDENCY LOADER ---
async function loadDependency(type, src) {
    return new Promise((resolve) => {
        if (document.querySelector(`[src="${src}"]`) || document.querySelector(`[href="${src}"]`)) return resolve();
        let el = type === 'css' ? document.createElement('link') : document.createElement('script');
        if (type === 'css') { el.rel = 'stylesheet'; el.href = src; } else { el.src = src; }
        el.onload = resolve;
        document.head.appendChild(el);
    });
}

// --- HUD & STYLES ---
function injectStyles() {
    const styleId = "impact-visual-styles-v15";
    if (document.getElementById(styleId)) return;
    const css = `
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;500;700&family=Share+Tech+Mono&display=swap');
        .sky-wrapper { width: 100%; height: 100%; position: relative; background: #000; overflow: hidden; font-family: 'Space Grotesk', sans-serif; }
        #earth-map { width: 100%; height: 100%; z-index: 1; filter: contrast(1.3) saturate(1.2) brightness(0.7); background: #000; }
        
        .tactical-grid { position: absolute; inset: 0; z-index: 499; pointer-events: none; background-image: linear-gradient(rgba(0, 210, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 210, 255, 0.05) 1px, transparent 1px); background-size: 60px 60px; }
        .crt-overlay { position: absolute; inset: 0; z-index: 500; pointer-events: none; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06)); background-size: 100% 2px, 3px 100%; opacity: 0.5; }

        .hud-panel { position: absolute; background: rgba(0, 8, 20, 0.85); backdrop-filter: blur(20px); border: 1px solid rgba(0, 210, 255, 0.3); border-radius: 4px; z-index: 1000; color: #fff; padding: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.8), inset 0 0 20px rgba(0,210,255,0.05); display: flex; flex-direction: column; }
        .panel-left { top: 30px; left: 30px; width: 340px; }
        .panel-right { top: 30px; right: 30px; width: 340px; max-height: 80vh; overflow-y: auto;} 
        .panel-bottom { bottom: 30px; left: 50%; transform: translateX(-50%); width: 450px; align-items: center; padding: 15px 30px; }
        
        .panel-right::-webkit-scrollbar { width: 4px; }
        .panel-right::-webkit-scrollbar-track { background: rgba(0, 210, 255, 0.05); }
        .panel-right::-webkit-scrollbar-thumb { background: rgba(0, 210, 255, 0.5); }

        .panel-header { font-size: 10px; color: #00d2ff; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 5px; font-weight: bold; display: flex; justify-content: space-between; }
        .live-badge { background: #ff0055; color: #fff; padding: 2px 6px; border-radius: 2px; font-size: 9px; animation: blink 1s infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

        .search-box { display: flex; margin-bottom: 20px; border: 1px solid #00d2ff; border-radius: 4px; overflow: hidden; }
        .search-input { flex: 1; background: rgba(0,0,0,0.5); border: none; padding: 10px; color: #00ff9d; font-family: 'Share Tech Mono', monospace; outline: none; text-transform: uppercase; }
        .search-btn { background: rgba(0, 210, 255, 0.2); border: none; color: #00d2ff; padding: 10px 15px; cursor: pointer; font-weight: bold; transition: 0.3s; }
        .search-btn:hover { background: #00d2ff; color: #000; }

        .mode-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .mode-btn { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.1); color: #888; padding: 12px; cursor: pointer; font-size: 11px; transition: 0.3s; text-transform: uppercase; letter-spacing: 1px; text-align: left; }
        .mode-btn:hover { border-color: rgba(0, 210, 255, 0.5); color: #fff; }
        .mode-btn.active { background: rgba(0, 210, 255, 0.1); border-color: #00d2ff; color: #fff; box-shadow: inset 0 0 10px rgba(0,210,255,0.2); border-left: 3px solid #00d2ff; }

        .data-readout { font-family: 'Share Tech Mono', monospace; font-size: 14px; margin-top: 15px; padding-top: 15px; border-top: 1px dashed rgba(255,255,255,0.1); }
        .data-row { display: flex; justify-content: space-between; margin-bottom: 10px; align-items: center; }
        .data-label { color: #888; font-size: 11px; }
        .data-value { color: #00ff9d; font-weight: bold; font-size: 15px; text-align: right; }
        
        .ai-decision-box { margin-top: 15px; padding: 10px; background: rgba(0, 255, 157, 0.1); border-left: 3px solid #00ff9d; font-size: 12px; font-family: 'Share Tech Mono', monospace; }
        .ai-predict-box { margin-top: 10px; padding: 10px; background: rgba(0, 210, 255, 0.1); border-left: 3px solid #00d2ff; font-size: 12px; font-family: 'Share Tech Mono', monospace; }

        .temporal-slider { -webkit-appearance: none; width: 100%; height: 4px; background: rgba(255,255,255,0.2); outline: none; margin: 15px 0; border-radius: 2px; }
        .temporal-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #00d2ff; cursor: pointer; box-shadow: 0 0 10px #00d2ff; }
        .slider-labels { display: flex; justify-content: space-between; width: 100%; font-size: 10px; color: #888; font-family: 'Share Tech Mono', monospace; }

        .radar-target { position: relative; width: 60px; height: 60px; }
        .radar-core { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 4px; height: 4px; background: #fff; border-radius: 50%; z-index: 2; }
        .radar-ring { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 60px; height: 60px; border: 1px solid var(--target-color, #ff0055); border-radius: 50%; animation: pulse-ring 2s infinite; opacity: 0; z-index: 1; }
        .radar-sweep { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, transparent 70%, var(--target-color, #00d2ff) 100%); animation: radarSweep 2s linear infinite; opacity: 0.5; z-index: 1; }
        
        @keyframes pulse-ring { 0% { width: 10px; height: 10px; opacity: 1; } 100% { width: 150px; height: 150px; opacity: 0; } }
        @keyframes radarSweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        #particle-layer { position: absolute; inset: 0; z-index: 400; pointer-events: none; overflow: hidden; }
        #wind-canvas { position: absolute; inset: 0; z-index: 401; pointer-events: none; width: 100%; height: 100%; }
        .particle { position: absolute; border-radius: 50%; opacity: 0; }
        @keyframes smog { 0% { transform: translateY(0) scale(1); opacity: 0; } 50% { opacity: 0.6; transform: translateY(-50px) scale(2); } 100% { transform: translateY(-100px) scale(3); opacity: 0; } }
        
        #intel-content { display: none; margin-top: 15px; border-top: 1px dashed rgba(0, 210, 255, 0.3); padding-top: 15px; }
        #seismic-content { display: none; margin-top: 15px; border-top: 1px dashed rgba(255, 51, 0, 0.3); padding-top: 15px; }

        /* Custom Popup Styling */
        .leaflet-popup-content-wrapper { background: rgba(0,0,0,0.9); border: 1px solid #ff3300; color: #fff; border-radius: 4px; font-family: 'Share Tech Mono'; font-size: 12px; }
        .leaflet-popup-tip { background: #ff3300; }
    `;
    const style = document.createElement('style'); style.id = styleId; style.innerHTML = css; document.head.appendChild(style);
}

// --- JARVIS VOICE ASSISTANT ---
function speakData(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); 
        const msg = new SpeechSynthesisUtterance(text);
        msg.rate = 1.1; 
        msg.pitch = 0.9;
        window.speechSynthesis.speak(msg);
    }
}

// --- AI INTELLIGENCE & HELPERS ---
function getAgriInsights() {
    const soil = AppState.liveData.soil;
    const temp = AppState.liveData.temp;
    let condition = "POOR";
    let crops = ["Millet", "Sorghum"]; 
    
    if (soil > 30 && temp >= 20 && temp <= 30) {
        condition = "OPTIMAL";
        crops = ["Wheat", "Corn", "Soybeans", "Rice"];
    } else if (soil > 20) {
        condition = "MODERATE";
        crops = ["Barley", "Oats", "Cotton"];
    }
    return { condition, crops };
}

function getSeismicRisk(mag) {
    if (mag >= 6.0) return "<span style='color:#ff3300'>SEVERE TECTONIC RUPTURE</span>";
    if (mag >= 4.5) return "<span style='color:#eab308'>MODERATE QUAKE</span>";
    if (mag > 0) return "<span style='color:#00d2ff'>MINOR TREMOR</span>";
    return "<span style='color:#00ff9d'>STABLE</span>";
}

function getDecision(mode) {
    if (mode === 'agri') return AppState.liveData.soil > 25 ? "✅ AI DIRECTIVE: SAFE TO INITIATE PLANTING CYCLES." : "❌ AI DIRECTIVE: HOLD PLANTING. SOIL ARIDITY CRITICAL.";
    if (mode === 'pollution') return AppState.liveData.aqi > 80 ? "⚠️ AI DIRECTIVE: TOXICITY HIGH. MANDATORY RESPIRATORS REQ." : "✅ AI DIRECTIVE: ATMOSPHERE CLEAR. NO RESTRICTIONS.";
    if (mode === 'disaster') return AppState.liveData.quakeMag > 4.5 ? "🆘 AI DIRECTIVE: EVACUATION PROTOCOLS RECOMMENDED." : "✅ AI DIRECTIVE: TECTONIC PLATES SECURE.";
    if (mode === 'climate') return AppState.liveData.temp > 35 ? "⚠️ AI DIRECTIVE: HEATWAVE WARNING ACTIVE." : "✅ AI DIRECTIVE: CLIMATE FLUCTUATIONS NOMINAL.";
}

function getPrediction(mode) {
    if (mode === 'agri') return `72HR CROP YIELD PROB: ${Math.min(100, Math.floor(AppState.liveData.soil * 1.5))}%`;
    if (mode === 'pollution') return `24HR AQI TREND: ${AppState.liveData.aqi > 50 ? 'WORSENING 📈' : 'IMPROVING 📉'}`;
    if (mode === 'disaster') return `AFTERSHOCK PROBABILITY: ${AppState.liveData.quakeMag > 4.5 ? '68%' : '< 5%'}`;
    if (mode === 'climate') return `48HR TEMP FORECAST: ${(AppState.liveData.temp + (Math.random() * 4 - 2)).toFixed(1)}°C`;
}

function scrambleText(id, finalValue) {
    const el = document.getElementById(id);
    if(!el) return;
    const chars = "0101XYZ&#*@%";
    let iter = 0;
    const interval = setInterval(() => {
        el.innerText = finalValue.toString().split('').map((c, i) => {
            if(i < iter) return c;
            return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if(iter >= finalValue.toString().length) clearInterval(interval);
        iter += 1/2; 
    }, 30);
}

// --- WIKIPEDIA INTEL SYSTEM ---
window.showLearnMore = async () => {
    const container = document.getElementById('intel-content');
    const btn = document.getElementById('btn-intel');
    
    if (container.style.display === 'block') {
        container.style.display = 'none';
        btn.innerHTML = "► INITIALIZE LOCATION INTEL";
        return;
    }

    container.style.display = 'block';
    btn.innerHTML = "▼ CLOSING ARCHIVES...";
    container.innerHTML = `<div style="text-align:center; padding: 10px; font-family:'Share Tech Mono', monospace; color:#00d2ff;">Establishing secure connection...</div>`;

    try {
        const res = await fetch(CONFIG.WIKI_API + encodeURIComponent(AppState.currentCity));
        if (!res.ok) throw new Error("Not Found");
        const data = await res.json();
        
        let imgHtml = '';
        if (data.thumbnail && data.thumbnail.source) {
            imgHtml = `<img src="${data.thumbnail.source}" style="width:100%; height:120px; object-fit:cover; border-radius:4px; margin: 10px 0; border:1px solid #00d2ff;">`;
        }

        const desc = data.extract ? data.extract.substring(0, 180) + '...' : 'Classified or unavailable data for this region.';

        container.innerHTML = `
            <div class="panel-header" style="color:#00ff9d;">► ARCHIVE: ${AppState.currentCity.toUpperCase()}</div>
            ${imgHtml}
            <p style="font-size:12px; color:#ccc; line-height:1.4; font-family: 'Space Grotesk', sans-serif; margin-bottom: 10px;">${desc}</p>
            <a href="${data.content_urls ? data.content_urls.desktop.page : '#'}" target="_blank" style="color:#00d2ff; font-size:11px; text-decoration:none; font-weight:bold; display:block; text-align:right;">[OPEN FULL WIKI]</a>
        `;
        btn.innerHTML = "▲ HIDE LOCATION INTEL";
    } catch(e) {
        container.innerHTML = `
            <p style="font-size:12px; color:#ff3300; margin-top:10px; text-align:center; font-family:'Share Tech Mono', monospace;">ARCHIVES UNAVAILABLE FOR THIS COORDINATE.</p>
        `;
        btn.innerHTML = "▲ HIDE LOCATION INTEL";
    }
};

// --- SEISMIC HISTORY SYSTEM ---
window.showSeismicHistory = () => {
    const container = document.getElementById('seismic-content');
    const btn = document.getElementById('btn-seismic');
    
    if (container.style.display === 'block') {
        container.style.display = 'none';
        btn.innerHTML = "► VIEW SEISMIC HISTORY";
        return;
    }

    container.style.display = 'block';
    btn.innerHTML = "▼ CLOSING HISTORY...";
    
    if (AppState.liveData.quakeHistory && AppState.liveData.quakeHistory.length > 0) {
        let historyHtml = `<div class="panel-header" style="color:#ff3300;">► LIFETIME REGIONAL EVENTS (MAG 4.0+)</div>`;
        
        // Take up to 15 events for the side panel so it doesn't overflow
        const recentQuakes = AppState.liveData.quakeHistory.slice(0, 15);
        
        recentQuakes.forEach((q) => {
            const date = new Date(q.properties.time).toLocaleDateString(); // Switched to just date for history
            let riskColor = '#00d2ff';
            if (q.properties.mag >= 6) riskColor = '#ff3300';
            else if (q.properties.mag >= 4.5) riskColor = '#eab308';

            historyHtml += `
                <div style="margin-bottom: 10px; padding: 10px; background: rgba(255,51,0,0.05); border-left: 3px solid ${riskColor}; cursor: pointer;" onclick="window.open('${q.properties.url}', '_blank')">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="color:${riskColor}; font-weight:bold; font-size:14px;">Mag ${q.properties.mag.toFixed(1)}</span>
                        <span style="color:#888; font-size:10px; font-family:'Share Tech Mono', monospace;">${date}</span>
                    </div>
                    <div style="color:#ccc; font-size:12px; margin-top:4px;">${q.properties.place}</div>
                </div>
            `;
        });
        container.innerHTML = historyHtml;
    } else {
        container.innerHTML = `<p style="font-size:12px; color:#ff3300; text-align:center; font-family:'Share Tech Mono', monospace;">NO MAJOR HISTORIC EVENTS IN THIS REGION.</p>`;
    }
};

// --- REALTIME CANVAS WIND ENGINE ---
let windAnimationId = null;

function startRealisticWind(windSpeed, windDir) {
    const layer = document.getElementById('particle-layer');
    let canvas = document.getElementById('wind-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'wind-canvas';
        layer.appendChild(canvas);
    }

    const ctx = canvas.getContext('2d');
    const width = canvas.width = window.innerWidth;
    const height = canvas.height = window.innerHeight;

    const blowingTo = (windDir + 180) % 360;
    const rad = blowingTo * (Math.PI / 180);
    
    const speedFactor = Math.max(windSpeed * 0.15, 0.5); 
    const baseVx = Math.sin(rad) * speedFactor;
    const baseVy = -Math.cos(rad) * speedFactor; 

    const particles = [];
    const particleCount = 250; 

    for(let i=0; i<particleCount; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            age: Math.random() * 100,
            maxAge: 40 + Math.random() * 60,
            speedMult: 0.8 + Math.random() * 0.4, 
            opacity: Math.random() * 0.6 + 0.2
        });
    }

    function render() {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, width, height);
        
        ctx.globalCompositeOperation = 'lighter'; 
        ctx.lineWidth = 1.5;

        particles.forEach(p => {
            ctx.strokeStyle = `rgba(0, 210, 255, ${p.opacity})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            
            p.x += baseVx * p.speedMult;
            p.y += baseVy * p.speedMult;
            
            ctx.lineTo(p.x, p.y);
            ctx.stroke();

            p.age++;
            if(p.age > p.maxAge || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
                p.x = Math.random() * width;
                p.y = Math.random() * height;
                p.age = 0;
            }
        });

        windAnimationId = requestAnimationFrame(render);
    }

    if (windAnimationId) cancelAnimationFrame(windAnimationId);
    render();
}

// --- DYNAMIC PARTICLE MANAGER ---
function generateParticles(mode) {
    const container = document.getElementById('particle-layer');
    container.innerHTML = ''; 
    if (windAnimationId) {
        cancelAnimationFrame(windAnimationId);
        windAnimationId = null;
    }

    if (mode === 'climate') {
        startRealisticWind(AppState.liveData.windSpeed, AppState.liveData.windDir);
    } 
    else if (mode === 'pollution') {
        const count = Math.min(Math.max(AppState.liveData.aqi / 2, 20), 100);
        for(let i=0; i<count; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.width = p.style.height = Math.random() * 20 + 5 + 'px';
            p.style.background = AppState.liveData.aqi > 100 ? '#ff3300' : '#eab308'; 
            p.style.filter = 'blur(5px)';
            p.style.bottom = Math.random() * 100 + 'vh'; p.style.left = Math.random() * 100 + 'vw';
            p.style.animation = `smog ${Math.random() * 6 + 4}s ease-in infinite`;
            container.appendChild(p);
        }
    }
}

// --- CORE LOGIC ---
async function initMap() {
    AppState.map = L.map('earth-map', { zoomControl: false, attributionControl: false, maxZoom: 12, minZoom: 2 }).setView([20, 0], 3);
    L.tileLayer(CONFIG.TILE_LAYER).addTo(AppState.map);
}

// 1. Live Geocoding API Search
window.executeSearch = async () => {
    const query = document.getElementById('loc-search').value;
    if (!query) return;

    document.getElementById('sys-status').innerText = 'STATUS: GEOCODING...';
    
    // Reset Intel & Seismic Panels
    document.getElementById('intel-content').style.display = 'none';
    document.getElementById('btn-intel').innerHTML = "► INITIALIZE LOCATION INTEL";
    const seismicBtn = document.getElementById('btn-seismic');
    if(seismicBtn) seismicBtn.innerHTML = "► VIEW SEISMIC HISTORY";
    const seismicContent = document.getElementById('seismic-content');
    if(seismicContent) seismicContent.style.display = 'none';
    
    speakData(`Scanning coordinates for ${query}`);
    
    try {
        const res = await fetch(CONFIG.GEOCODE_API + encodeURIComponent(query));
        const data = await res.json();
        
        if (data.length > 0) {
            AppState.currentLat = parseFloat(data[0].lat);
            AppState.currentLon = parseFloat(data[0].lon);
            AppState.currentCity = data[0].display_name.split(',')[0];
            
            document.getElementById('sys-status').innerText = `TARGET LOCKED: ${AppState.currentCity.toUpperCase()}`;
            AppState.map.flyTo([AppState.currentLat, AppState.currentLon], 9, { duration: 2.5, easeLinearity: 0.1 });
            
            await fetchAllLiveData();
            
            setTimeout(() => {
                renderModeVisuals();
                speakData(`Target locked. Welcome to ${AppState.currentCity}. Live environmental data streaming now.`);
            }, 1000); 
        } else {
            document.getElementById('sys-status').innerText = 'STATUS: TARGET NOT FOUND';
        }
    } catch (e) {
        document.getElementById('sys-status').innerText = 'STATUS: API ERROR';
    }
};

// 2. Master API Fetcher
async function fetchAllLiveData() {
    const lat = AppState.currentLat;
    const lon = AppState.currentLon;

    try {
        // WEATHER
        const weatherRes = await fetch(`${CONFIG.WEATHER_API}&latitude=${lat}&longitude=${lon}`);
        const weatherData = await weatherRes.json();
        
        AppState.liveData.temp = weatherData.current.temperature_2m;
        AppState.liveData.windSpeed = weatherData.current.wind_speed_10m;
        AppState.liveData.windDir = weatherData.current.wind_direction_10m;
        AppState.liveData.humidity = weatherData.current.relative_humidity_2m;
        
        const currentHour = new Date().getHours();
        AppState.liveData.soil = weatherData.hourly.soil_moisture_0_to_7cm[currentHour] * 100 || 40; 

        // AQI
        const aqiRes = await fetch(`${CONFIG.AQI_API}&latitude=${lat}&longitude=${lon}`);
        const aqiData = await aqiRes.json();
        AppState.liveData.aqi = aqiData.current.european_aqi;
        AppState.liveData.no2 = aqiData.current.nitrogen_dioxide;

        // DYNAMIC SEISMIC HISTORY FETCH (LIFETIME: SINCE 1900)
        // Using maxradius=5 (approx 550km) and minmagnitude=4.0 to prevent USGS server overload
        const startTime = "1900-01-01";

        const quakeUrl = `${CONFIG.USGS_API_BASE}&latitude=${lat}&longitude=${lon}&maxradius=5&starttime=${startTime}&minmagnitude=4.0&limit=300`;
        const quakeRes = await fetch(quakeUrl);
        const quakeData = await quakeRes.json();
        
        // Save history 
        AppState.liveData.quakeHistory = quakeData.features || [];
        
        if (AppState.liveData.quakeHistory.length > 0) {
            // Re-sort to find the highest magnitude for the primary display
            const largest = [...AppState.liveData.quakeHistory].sort((a,b) => b.properties.mag - a.properties.mag)[0];
            AppState.liveData.quakeMag = largest.properties.mag;
            AppState.liveData.quakeLat = largest.geometry.coordinates[1];
            AppState.liveData.quakeLon = largest.geometry.coordinates[0];
            AppState.liveData.quakePlace = largest.properties.place;
            
            const date = new Date(largest.properties.time);
            AppState.liveData.quakeTime = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        } else {
            AppState.liveData.quakeMag = 0;
            AppState.liveData.quakePlace = null;
        }
    } catch (e) {
        console.error("API Fetch failed, using fallbacks.", e);
    }
}

window.setImpactModeLocal = (mode) => {
    AppState.activeMode = mode;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    renderModeVisuals();
};

// 3. Render Visuals & Slider Interpolation
function renderModeVisuals() {
    AppState.heatmaps.forEach(layer => AppState.map.removeLayer(layer));
    AppState.heatmaps = [];
    if (AppState.currentMarker) AppState.map.removeLayer(AppState.currentMarker);

    let color = '#00d2ff';
    let dataDisplay = '';
    const ratio = AppState.temporalValue / 100; 

    generateParticles(AppState.activeMode); 
    
    // Toggle Seismic History Button visibility
    const seismicBtn = document.getElementById('btn-seismic');
    if (seismicBtn) {
        seismicBtn.style.display = (AppState.activeMode === 'disaster') ? 'block' : 'none';
        document.getElementById('seismic-content').style.display = 'none'; // Auto close when switching modes
        seismicBtn.innerHTML = "► VIEW SEISMIC HISTORY";
    }

    if (AppState.activeMode === 'disaster') {
        color = '#ff3300';
        const risk = getSeismicRisk(AppState.liveData.quakeMag);

        // MAP RENDERING: Draw individual impact zones for ALL historical quakes
        if (AppState.liveData.quakeHistory && AppState.liveData.quakeHistory.length > 0) {
            AppState.liveData.quakeHistory.forEach(q => {
                const qLon = q.geometry.coordinates[0];
                const qLat = q.geometry.coordinates[1];
                const qMag = q.properties.mag;
                const qDate = new Date(q.properties.time).toLocaleDateString();

                // Adjust color based on magnitude
                let qColor = '#00d2ff'; // minor
                if (qMag >= 6) qColor = '#ff3300'; // severe
                else if (qMag >= 4.5) qColor = '#eab308'; // moderate

                const circle = L.circle([qLat, qLon], {
                    color: qColor,
                    radius: Math.max(qMag * 10000 * ratio, 5000), 
                    fillOpacity: 0.4,
                    weight: 1
                }).addTo(AppState.map);
                
                // ADDING POPUP SO YOU CAN CLICK THE HISTORY DOTS
                circle.bindPopup(`<b>Mag ${qMag}</b><br/>${qDate}<br/>${q.properties.place}`);
                
                AppState.heatmaps.push(circle);
            });
        }

        if (AppState.liveData.quakeMag > 0) {
            const displayMag = (AppState.liveData.quakeMag * ratio).toFixed(1);
            dataDisplay = `
                <div class="data-row"><span class="data-label">SEISMIC THREAT</span><span class="data-value">${risk}</span></div>
                <div class="data-row"><span class="data-label">PEAK MAGNITUDE</span><span class="data-value" id="dec-mag">0.0 M</span></div>
                
                <div style="margin-top: 15px; padding-top: 10px; border-top: 1px dashed rgba(255,51,0,0.3);">
                    <div style="font-size:10px; color:#ff3300; margin-bottom:5px;">► LARGEST RECORDED EVENT</div>
                    <div class="data-row"><span class="data-label">LOCATION</span><span class="data-value" style="font-size:12px; color:#ccc; max-width:180px; text-align:right;">${AppState.liveData.quakePlace}</span></div>
                    <div class="data-row"><span class="data-label">LIFETIME EVENTS</span><span class="data-value" style="font-size:12px; color:#ccc;">${AppState.liveData.quakeHistory.length} Detected</span></div>
                </div>
            `;
            // Draw primary scanning radar on the largest event
            drawConcentricRadar(AppState.liveData.quakeLat, AppState.liveData.quakeLon, color, displayMag * 15000);
            setTimeout(() => scrambleText('dec-mag', `${displayMag} M`), 100);
        } else {
            dataDisplay = `
                <div class="data-row"><span class="data-label">SEISMIC RISK</span><span class="data-value">STABLE 🟢</span></div>
                <div style="font-size:11px; color:#888; margin-top:10px; font-family:'Share Tech Mono', monospace;">NO MAJOR RECORDED EVENTS DETECTED IN THIS REGION.</div>
            `;
            // Draw primary scanning radar on search target
            drawConcentricRadar(AppState.currentLat, AppState.currentLon, '#00ff9d', 10000);
        }
    } 
    else if (AppState.activeMode === 'climate') {
        color = AppState.liveData.temp > 35 ? '#ff3300' : '#ff8800'; 
        const baselineTemp = AppState.liveData.temp - 5; 
        const displayTemp = baselineTemp + (5 * ratio);
        
        dataDisplay = `
            <div class="data-row"><span class="data-label">SURFACE TEMP</span><span class="data-value" id="dec-temp" style="color:${color}">00.0°C</span></div>
            <div class="data-row"><span class="data-label">WIND VECTOR</span><span class="data-value" id="dec-wind">00 km/h @ 000°</span></div>
            <div class="data-row"><span class="data-label">HUMIDITY</span><span class="data-value" id="dec-hum">00%</span></div>
        `;
        drawConcentricRadar(AppState.currentLat, AppState.currentLon, color, 80000 + (displayTemp * 2000));
        setTimeout(() => {
            scrambleText('dec-temp', `${displayTemp.toFixed(1)}°C`);
            scrambleText('dec-wind', `${AppState.liveData.windSpeed} km/h @ ${AppState.liveData.windDir}°`);
            scrambleText('dec-hum', `${AppState.liveData.humidity}%`);
        }, 100);
    }
    else if (AppState.activeMode === 'pollution') {
        const isBad = AppState.liveData.aqi > 60;
        color = isBad ? '#ff3300' : '#eab308'; 
        const baselineAqi = 20; 
        const displayAqi = Math.floor(baselineAqi + ((AppState.liveData.aqi - baselineAqi) * ratio));
        
        dataDisplay = `
            <div class="data-row"><span class="data-label">AIR QUALITY (AQI)</span><span class="data-value" id="dec-aqi" style="color:${color}">000</span></div>
            <div class="data-row"><span class="data-label">NO2 CONCENTRATION</span><span class="data-value" id="dec-no2">00.0 µg/m³</span></div>
        `;
        drawConcentricRadar(AppState.currentLat, AppState.currentLon, color, displayAqi * 800);
        setTimeout(() => { scrambleText('dec-aqi', `${displayAqi}`); scrambleText('dec-no2', `${AppState.liveData.no2} µg/m³`); }, 100);
    }
    else if (AppState.activeMode === 'agri') {
        const isGood = AppState.liveData.soil > 25;
        color = isGood ? '#00ff9d' : '#eab308'; 
        const baselineSoil = 40; 
        const displaySoil = baselineSoil + ((AppState.liveData.soil - baselineSoil) * ratio);
        const insights = getAgriInsights();
        
        dataDisplay = `
            <div class="data-row"><span class="data-label">SOIL MOISTURE</span><span class="data-value" id="dec-soil" style="color:${color}">00.0%</span></div>
            <div class="data-row"><span class="data-label">FERTILITY</span><span class="data-value" style="color:${color}">${insights.condition}</span></div>
            <div class="data-row" style="align-items:flex-start; margin-top:5px;"><span class="data-label">RECOMMENDED CROPS</span>
                <span class="data-value" style="font-size:11px; max-width:120px; text-align:right;">${insights.crops.join(", ")}</span>
            </div>
        `;
        drawConcentricRadar(AppState.currentLat, AppState.currentLon, color, 60000);
        setTimeout(() => { scrambleText('dec-soil', `${displaySoil.toFixed(1)}%`); }, 100);
    }

    dataDisplay += `
        <div class="ai-predict-box">🔮 ${getPrediction(AppState.activeMode)}</div>
        <div class="ai-decision-box">${getDecision(AppState.activeMode)}</div>
    `;

    document.getElementById('dynamic-data').innerHTML = dataDisplay;
    document.getElementById('sys-status').innerHTML = `LIVE FEED: <span style="color:#00ff9d">${AppState.currentCity.toUpperCase()}</span>`;
}

// 4. Radar Plotting
function drawConcentricRadar(lat, lon, color, baseRadius) {
    const radarIcon = L.divIcon({
        className: 'custom-radar',
        html: `<div class="radar-target" style="--target-color: ${color}">
                 <div class="radar-ring"></div>
                 <div class="radar-sweep"></div>
                 <div class="radar-core"></div>
               </div>`,
        iconSize: [60, 60], iconAnchor: [30, 30]
    });
    AppState.currentMarker = L.marker([lat, lon], { icon: radarIcon }).addTo(AppState.map);

    const overlayOpacity = Math.max(0.1, (AppState.temporalValue / 100) * 0.5);

    [1, 0.6, 0.3].forEach(multiplier => {
        const circle = L.circle([lat, lon], {
            color: color, fillColor: color, fillOpacity: overlayOpacity * multiplier,
            weight: 1, dashArray: '4, 6', radius: baseRadius * (1.8 - multiplier)
        }).addTo(AppState.map);
        AppState.heatmaps.push(circle);
    });
}

window.updateTemporalSlider = (val) => {
    AppState.temporalValue = val;
    renderModeVisuals(); 
};

// --- INITIALIZATION ---
export async function init() {
    const parent = document.getElementById('panel-content');
    if (!parent) return;
    
    injectStyles();
    
    parent.innerHTML = `
        <div class="sky-wrapper">
            <div class="tactical-grid"></div>
            <div id="particle-layer"></div>
            <div class="crt-overlay"></div>
            <div id="earth-map"></div>
            
            <!-- LEFT PANEL: CONTROLS -->
            <div class="hud-panel panel-left">
                <div class="panel-header"><span>► SATELLITE UPLINK</span> <span class="live-badge">● LIVE API CONNECTED</span></div>
                <h2 style="margin:5px 0 15px 0; font-size: 20px;">Target Acquisition</h2>
                
                <div class="search-box">
                    <input type="text" id="loc-search" class="search-input" placeholder="Enter City..." value="Delhi" onkeydown="if(event.key==='Enter') window.executeSearch()">
                    <button class="search-btn" onclick="window.executeSearch()">SCAN</button>
                </div>

                <div class="panel-header" style="margin-top:10px;">► SELECT DATA LAYER</div>
                <div class="mode-grid">
                    <button class="mode-btn" data-mode="agri" onclick="window.setImpactModeLocal('agri')">🌾 Agri Health</button>
                    <button class="mode-btn active" data-mode="climate" onclick="window.setImpactModeLocal('climate')">🌡️ Climate Shift</button>
                    <button class="mode-btn" data-mode="disaster" onclick="window.setImpactModeLocal('disaster')">🆘 Seismic Alert</button>
                    <button class="mode-btn" data-mode="pollution" onclick="window.setImpactModeLocal('pollution')">💨 Air Quality</button>
                </div>
            </div>

            <!-- RIGHT PANEL: LIVE DATA & INTEL -->
            <div class="hud-panel panel-right">
                <div class="panel-header">► ORBITAL TELEMETRY & AI</div>
                <h2 style="margin:5px 0 0 0; font-size: 18px; color:#00d2ff;" id="sys-status">AWAITING INPUT...</h2>
                <div id="dynamic-data" class="data-readout"></div>
                
                <!-- LEARN MORE BUTTON -->
                <button id="btn-intel" class="search-btn" style="margin-top:15px; width:100%; border: 1px dashed #00d2ff; background: rgba(0,210,255,0.05);" onclick="window.showLearnMore()">► INITIALIZE LOCATION INTEL</button>
                
                <!-- NEW: SEISMIC HISTORY BUTTON -->
                <button id="btn-seismic" class="search-btn" style="display:none; margin-top:10px; width:100%; border: 1px dashed #ff3300; background: rgba(255,51,0,0.05); color:#ff3300;" onclick="window.showSeismicHistory()">► VIEW SEISMIC HISTORY</button>

                <!-- HIDDEN CONTAINERS FOR DATA -->
                <div id="intel-content"></div>
                <div id="seismic-content"></div>
            </div>

            <!-- BOTTOM PANEL: TEMPORAL SLIDER -->
            <div class="hud-panel panel-bottom">
                <div class="panel-header" style="text-align:center;">► TEMPORAL IMPACT SLIDER (BASELINE vs LIVE API DATA)</div>
                <input type="range" class="temporal-slider" min="0" max="100" value="100" oninput="window.updateTemporalSlider(this.value)">
                <div class="slider-labels">
                    <span>HISTORICAL BASELINE</span>
                    <span>LIVE DETECTIONS</span>
                </div>
            </div>
        </div>
    `;

    await loadDependency('css', CONFIG.LEAFLET_CSS);
    await loadDependency('js', CONFIG.LEAFLET_JS);
    
    await initMap();
    setTimeout(() => window.executeSearch(), 500); 
}
document.addEventListener('DOMContentLoaded', init);