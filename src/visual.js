/* =========================================================
   visual.js
   Sky Events & Visibility Module
    Tech: Leaflet + D3 + NASA EONET
   ========================================================= */

const CONFIG = {
    LEAFLET_CSS: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
    LEAFLET_JS: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
    D3_JS: "https://d3js.org/d3.v7.min.js",
    TILE_LAYER: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    GEOJSON_URL: "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json",
    NASA_API: "https://eonet.gsfc.nasa.gov/api/v3/events"
};

const AppState = { 
    map: null, 
    geoLayer: null, 
    marker: null,
    worldData: null, 
    events: [], 
    searchResults: [], 
    activeEventId: null,
    isSearching: false 
};

async function loadDependency(type, src) {
    return new Promise((resolve) => {
        let el = type === 'css' ? document.createElement('link') : document.createElement('script');
        if (type === 'css') { el.rel = 'stylesheet'; el.href = src; } else { el.src = src; }
        el.onload = resolve;
        document.head.appendChild(el);
    });
}

function injectStyles() {
    const styleId = "sky-visual-styles";
    if (document.getElementById(styleId)) return;
    const css = `
        .sky-wrapper { width: 100%; height: 100%; position: relative; background: #000; }
        #earth-map { width: 100%; height: 100%; z-index: 1; }
        .sky-panel { position: absolute; top: 30px; left: 30px; width: 340px; background: rgba(0,0,0,0.8); backdrop-filter: blur(15px); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; z-index: 1000; color: #fff; padding: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.5); display: flex; flex-direction: column; max-height: 80%; }
        .search-area { margin-bottom: 20px; position: relative; }
        .search-input { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(0,210,255,0.3); border-radius: 20px; padding: 10px 40px 10px 15px; color: #fff; font-family: inherit; font-size: 12px; outline: none; transition: 0.3s; box-sizing: border-box; }
        .search-input:focus { border-color: #00d2ff; background: rgba(0,210,255,0.1); }
        .search-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 14px; cursor: pointer; color: #00d2ff; }
        .event-card { background: rgba(255,255,255,0.03); padding: 15px; border-radius: 12px; margin-bottom: 12px; cursor: pointer; transition: 0.3s; border-left: 5px solid transparent; position: relative; }
        .ai-badge { position: absolute; top: 10px; right: 10px; font-size: 8px; color: #00ff9d; background: rgba(0,255,157,0.1); padding: 2px 6px; border-radius: 10px; border: 1px solid rgba(0,255,157,0.3); }
        .event-card:hover { background: rgba(255,255,255,0.08); }
        .event-card.active { border-color: #00d2ff; background: rgba(0,210,255,0.1); }
        .event-type { font-size: 10px; text-transform: uppercase; color: #00d2ff; margin-bottom: 5px; display: block; }
        .event-time { font-size: 11px; color: #888; margin-top: 5px; display: block; }
        .event-list { overflow-y: auto; flex: 1; padding-right: 5px; }
        .event-list::-webkit-scrollbar { width: 4px; }
        .event-list::-webkit-scrollbar-thumb { background: rgba(0,210,255,0.3); border-radius: 10px; }
    `;
    const style = document.createElement('style'); style.id = styleId; style.innerHTML = css; document.head.appendChild(style);
}

function getUpcomingSkyEvents() {
    return [
        { id: 'quadrantids', title: 'Quadrantid Meteor Shower', type: 'Meteor Shower', date: '2026-01-04 18:30 UTC', lat: 45.0, lon: 10.0, desc: 'Peak intensity with up to 120 meteors per hour.' },
        { id: 'iss-pass', title: 'ISS Bright Pass', type: 'ISS Pass', date: '2026-01-20 05:15 UTC', lat: 28.6, lon: 77.2, desc: 'Visible for 6 minutes, maximum elevation 82°.' },
        { id: 'lunar-eclipse', title: 'Total Lunar Eclipse', type: 'Eclipse', date: '2026-03-03 11:20 UTC', lat: 0.0, lon: 150.0, desc: 'Visible across Asia and Australia.' },
        { id: 'planet-align', title: 'Mars-Jupiter Alignment', type: 'Alignment', date: '2026-05-15 22:00 UTC', lat: -20.0, lon: 45.0, desc: 'Close planetary conjunction visible in the morning sky.' }
    ];
}

async function initMap() {
    const container = document.getElementById('earth-map');
    AppState.map = L.map(container, { zoomControl: false, attributionControl: false }).setView([20, 0], 2);
    L.tileLayer(CONFIG.TILE_LAYER).addTo(AppState.map);
    try {
        const res = await fetch(CONFIG.GEOJSON_URL);
        AppState.worldData = await res.json();
        updateMapVisibility();
    } catch (e) { console.error(e); }
}

function updateMapVisibility() {
    if (!AppState.map || !AppState.worldData) return;
    if (AppState.geoLayer) AppState.geoLayer.remove();
    const activeEv = AppState.events.find(e => e.id === AppState.activeEventId);

    AppState.geoLayer = L.geoJSON(AppState.worldData, {
        style: (f) => {
            if (!activeEv) return { weight: 0.5, color: '#333', fillColor: '#000', fillOpacity: 0.1 };
            const centroid = d3.geoCentroid(f);
            const dist = calculateDistance(activeEv.lat, activeEv.lon, centroid[1], centroid[0]);

            // Visibility Thresholds
            const intensity = Math.max(0, 1 - (dist / 6000));

            let fillColor = '#000';
            let fillOpacity = 0.1;

            if (intensity > 0.7) {
                fillColor = '#ff0000'; // High (Red)
                fillOpacity = 0.7;
            } else if (intensity > 0.4) {
                fillColor = '#ff8800'; // Medium (Orange)
                fillOpacity = 0.5;
            } else if (intensity > 0) {
                fillColor = '#ffff00'; // Low (Yellow)
                fillOpacity = 0.3;
            }

            return { weight: 0.8, color: '#444', fillColor, fillOpacity };
        }
    }).addTo(AppState.map);
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchNaturalEvents() {
    try {
        const res = await fetch(CONFIG.NASA_API + "?limit=50&status=open");
        const data = await res.json();
        if (data.events) {
            return data.events.map(e => ({
                id: e.id,
                title: e.title,
                type: e.categories[0].title,
                date: e.geometry[0].date,
                lat: e.geometry[0].coordinates[1],
                lon: e.geometry[0].coordinates[0],
                desc: `Active natural event: ${e.categories[0].title}`
            }));
        }
    } catch (e) {
        console.error("EONET fetch failed", e);
    }
    return getUpcomingSkyEvents(); // Fallback to static if API fails
}

function selectEvent(id) {
    AppState.activeEventId = id;
    const ev = (AppState.isSearching ? AppState.searchResults : AppState.events).find(e => e.id === id);
    document.querySelectorAll('.event-card').forEach(c => c.classList.toggle('active', c.dataset.id === id));
    updateMapVisibility();
    
    if (ev) {
        AppState.map.flyTo([ev.lat, ev.lon], 4);
        
        // Drop/Move Marker
        if (AppState.marker) AppState.marker.remove();
        AppState.marker = L.marker([ev.lat, ev.lon]).addTo(AppState.map)
            .bindPopup(`<b style="color:#00d2ff">${ev.title}</b><br/><span style="font-size:10px">${ev.desc || ''}</span>`)
            .openPopup();

        if(window.speakText && window.isVoiceEnabled) {
            window.speakText(`Tracking ${ev.title}. Coordinates locked at ${ev.lat.toFixed(2)}, ${ev.lon.toFixed(2)}.`);
        }
    }
}

export async function init() {
    const parent = document.getElementById('panel-content');
    if (!parent) return;
    injectStyles();
    parent.innerHTML = `
        <div class="sky-wrapper">
            <div id="earth-map"></div>
            <div class="sky-panel">
                <h2 style="margin:0 0 15px 0; font-family:'Space Grotesk'; font-size: 20px;">Orbital Search</h2>
                
                <div class="search-area">
                    <input type="text" id="sky-search-input" class="search-input" placeholder="Search event (e.g. Lunar Eclipse 2026)...">
                    <button id="sky-search-btn" class="search-btn">🔍</button>
                    <div id="ai-search-status" style="font-size: 9px; color: #00d2ff; margin-top: 8px; opacity: 0; transition: 0.3s; text-transform: uppercase; letter-spacing: 1px;">📡 Neural Link Established...</div>
                </div>

                <h3 id="sky-list-title" style="font-size: 10px; text-transform: uppercase; color: #888; letter-spacing: 2px; margin-bottom: 15px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 10px;">Detected Anomalies</h3>
                <div class="event-list" id="sky-event-list"></div>
                
                <div id="no-results" style="display:none; padding:40px; text-align:center; color:#555; font-size:12px;">NO TELEMETRY MATCHES QUERY.</div>
            </div>
        </div>
    `;

    const searchInput = document.getElementById('sky-search-input');
    const searchBtn = document.getElementById('sky-search-btn');
    const listTitle = document.getElementById('sky-list-title');

    searchInput.addEventListener('input', (e) => {
        if (!e.target.value.trim()) {
            AppState.isSearching = false;
            listTitle.innerText = "Detected Anomalies";
            renderEventList();
        }
    });

    searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleOrbitalSearch(); });
    searchBtn.onclick = handleOrbitalSearch;

    async function handleOrbitalSearch() {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) return;

        AppState.isSearching = true;
        AppState.searchResults = [];
        listTitle.innerText = "Registry Search Active...";
        renderEventList();
        
        const statusEl = document.getElementById('ai-search-status');
        statusEl.style.opacity = '1';
        statusEl.innerText = "📡 Querying Global Space Registries...";
        
        try {
            // 1. SEARCH LOCAL NASA EVENTS (EONET)
            const localMatches = AppState.events.filter(e => 
                e.title.toLowerCase().includes(query) || 
                e.type.toLowerCase().includes(query)
            ).map(m => ({ ...m, source: 'NASA Telemetry', sourceColor: '#00ff9d' }));

            // 2. SEARCH GLOBAL SPACE EVENTS (TheSpaceDevs)
            statusEl.innerText = "📡 Scanning Launch & Mission Database...";
            let globalMatches = [];
            try {
                const tsRes = await fetch(`https://ll.thespacedevs.com/2.2.0/event/?search=${query}&limit=5`);
                const tsData = await tsRes.json();
                if (tsData.results) {
                    globalMatches = tsData.results.map(ev => ({
                        id: ev.id.toString(),
                        title: ev.name.toUpperCase(),
                        type: ev.type.name,
                        date: ev.date || new Date().toISOString(),
                        lat: ev.location ? parseFloat(ev.location.split(',')[0]) : 0, 
                        lon: ev.location ? parseFloat(ev.location.split(',')[1]) : 0,
                        desc: ev.description || 'Global mission data confirmed.',
                        source: 'Global Mission Log',
                        sourceColor: '#00d2ff'
                    }));
                }
            } catch (e) { console.warn("Global registry offline."); }

            // 3. AI SYNTHESIS (Groq) - For predictions and niche queries
            let aiResult = null;
            if (localMatches.length === 0 && globalMatches.length === 0) {
                statusEl.innerText = "📡 No Registry Match. Engaging AI Neural Link...";
                const apiKey = import.meta.env.VITE_GROQ_API_KEY;
                if (apiKey) {
                    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                        method: "POST",
                        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
                        body: JSON.stringify({
                            messages: [
                                { role: "system", content: "You are a celestial tracking AI. Return ONLY a JSON: { \"name\": \"Title\", \"lat\": float, \"lon\": float, \"desc\": \"Brief\", \"type\": \"Category\", \"date\": \"YYYY-MM-DD\" }" },
                                { role: "user", content: query }
                            ],
                            model: "llama-3.1-8b-instant",
                            temperature: 0.1
                        })
                    });
                    if (res.ok) {
                        const data = await res.json();
                        const jsonMatch = data.choices[0].message.content.match(/\{.*\}/s);
                        if (jsonMatch) {
                            const aiEv = JSON.parse(jsonMatch[0]);
                            aiResult = {
                                id: `ai-${Date.now()}`,
                                title: aiEv.name,
                                type: aiEv.type,
                                date: aiEv.date,
                                lat: aiEv.lat,
                                lon: aiEv.lon,
                                desc: aiEv.desc,
                                source: 'AI DISCOVERY',
                                sourceColor: '#d946ef',
                                isAI: true
                            };
                        }
                    }
                }
            }

            // Combine all results
            AppState.searchResults = [...localMatches, ...globalMatches];
            if (aiResult) AppState.searchResults.push(aiResult);

            if (AppState.searchResults.length === 0) {
                statusEl.innerText = "❌ NO MATCHES IN CURRENT SECTORS.";
            } else {
                statusEl.innerText = `✅ Found ${AppState.searchResults.length} Telemetry Points.`;
                listTitle.innerText = "Discovery Mode: Results";
                renderEventList();
                selectEvent(AppState.searchResults[0].id);
            }
            
            setTimeout(() => { statusEl.style.opacity = '0'; }, 5000);

        } catch (err) {
            console.error("Search Engine Error:", err);
            statusEl.innerText = "❌ SIGNAL LOST IN DEEP SPACE.";
        }
    }

    function renderEventList() {
        const list = document.getElementById('sky-event-list');
        const noResults = document.getElementById('no-results');
        
        const displayList = AppState.isSearching ? AppState.searchResults : AppState.events;
        
        if (displayList.length === 0 && AppState.isSearching) {
            list.innerHTML = "";
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
            list.innerHTML = displayList.map(e => `
                <div class="event-card ${AppState.activeEventId === e.id ? 'active' : ''}" data-id="${e.id}" onclick="window.selectSkyEvent('${e.id}')">
                    <span class="ai-badge" style="color:${e.sourceColor || '#00ff9d'}; background:${(e.sourceColor || '#00ff9d')}11; border-color:${(e.sourceColor || '#00ff9d')}33">${(e.source || 'NASA ANOMALY').toUpperCase()}</span>
                    <span class="event-type">${e.type}</span>
                    <div style="font-weight:bold; font-size: 13px; margin-top:5px;">${e.title}</div>
                    <p style="font-size:10px; color:#888; margin:8px 0">${new Date(e.date).toLocaleDateString()} | ${new Date(e.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    <div style="font-size:9px; color:#00d2ff; opacity: 0.8;">📍 ${e.lat.toFixed(2)}, ${e.lon.toFixed(2)}</div>
                </div>
            `).join('');
        }
    }
    window.renderSkyEventList = renderEventList;
    await loadDependency('css', CONFIG.LEAFLET_CSS);
    await loadDependency('js', CONFIG.LEAFLET_JS);
    await loadDependency('js', CONFIG.D3_JS);
    await initMap();
    
    // FETCH LIVE REAL-TIME DATA
    const liveEvents = await fetchNaturalEvents();
    const upcomingEvents = getUpcomingSkyEvents();
    
    // Merge: Upcoming Special Events first, then Live Anomalies
    AppState.events = [...upcomingEvents, ...liveEvents];
    
    window.renderSkyEventList();
    window.selectSkyEvent = selectEvent;
    if (AppState.events.length > 0) selectEvent(AppState.events[0].id);
}

init();