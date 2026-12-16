/* =========================================================
   event.js
   Mission Timeline & Detail Module
   Style: Morphological Vertical Timeline + Detail View
   ========================================================= */

const HISTORICAL_MISSIONS = [
    {
        id: 'chandrayaan-3',
        date: '2023-08-23',
        name: 'CHANDRAYAAN-3',
        subtitle: 'Lunar South Pole Success',
        status: 'completed',
        image: 'https://img.etimg.com/thumb/msid-102922703,width-1200,height-900,resizemode-4,imgsize-103362/chandrayaan-3.jpg',
        description: 'Indias historic mission that successfully landed the Vikram lander and Pragyan rover on the lunar south pole, making India the first nation to do so.',
        stats: { agency: 'ISRO', payload: 'Lander/Rover', mission: 'Soft Landing' },
        crew: []
    },
    {
        id: 'apollo-11-legacy',
        date: '1969-07-20',
        name: 'APOLLO 11',
        subtitle: 'First Human on Moon',
        status: 'completed',
        image: 'https://www.nasa.gov/wp-content/uploads/2023/07/as11-40-5875.jpg',
        description: 'The monumental achievement where Neil Armstrong and Buzz Aldrin became the first humans to walk on the lunar surface.',
        stats: { crew: '3 (Armstrong, Aldrin, Collins)', duration: '8 days', mission: 'Lunar Surface Ops' },
        crew: [{ name: 'Neil Armstrong', role: 'Commander', initials: 'N' }]
    },
    {
        id: 'vostok-1',
        date: '1961-04-12',
        name: 'VOSTOK 1',
        subtitle: 'First Human in Space',
        status: 'completed',
        image: '/src/img/0x0.webp',
        description: 'Yuri Gagarin became the first human to journey into outer space, achieving a major milestone in the Space Race. The flight lasted 108 minutes and completed one orbit of Earth.',
        stats: {
            speed: '28,260 km/h',
            duration: '108 mins',
            crew: '1 (Yuri Gagarin)',
            orbit: 'Low Earth Orbit (LEO)'
        },
        crew: [{ name: 'Yuri Gagarin', role: 'Pilot', initials: 'Y' }]
    }
];

const STATE = {
    view: 'timeline', // 'timeline' | 'detail' | 'add_mission'
    viewMode: 'live', // 'live' | 'historical'
    filter: 'all', // 'all' | 'completed' | 'current' | 'upcoming'
    selectedMission: null,
    isLoading: true,
    missions: [...HISTORICAL_MISSIONS],
    milestones: [] // Hall of fame successes
};

function injectStyles() {
    const styleId = "event-styles-combined";
    if (document.getElementById(styleId)) return;

    const css = `
        .event-wrapper { height: 100%; color: #fff; font-family: 'Space Grotesk', sans-serif; overflow-y: auto; }
        
        /* Dropdown Fix */
        #mission-filter option { background-color: #000; color: #fff; }

        /* Timeline */
        .timeline-container { padding: 40px; }
        .timeline { position: relative; max-width: 900px; margin: 0 auto; padding: 20px 0; }
        .timeline::before { content: ''; position: absolute; left: 50%; top: 0; width: 2px; height: 100%; background: rgba(0, 210, 255, 0.3); transform: translateX(-50%); }
        .timeline-item { position: relative; margin-bottom: 60px; width: 100%; display: flex; justify-content: space-between; align-items: center; }
        .timeline-item:nth-child(even) { flex-direction: row-reverse; }
        .timeline-dot { position: absolute; left: 50%; width: 16px; height: 16px; background: #00d2ff; border-radius: 50%; transform: translateX(-50%); box-shadow: 0 0 15px #00d2ff; z-index: 2; }
        .timeline-content { width: 45%; background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 20px; transition: 0.3s; cursor: pointer; }
        .timeline-content:hover { background: rgba(0, 210, 255, 0.1); border-color: #00d2ff; transform: translateY(-5px); }
        .timeline-date { color: #00d2ff; font-weight: bold; font-size: 14px; letter-spacing: 2px; margin-bottom: 10px; display: block; }
        .mission-img-small { width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 15px; }

        /* Detail & Form View common */
        .detail-view { padding: 40px; animation: slideIn 0.5s ease; max-width: 1200px; margin: 0 auto; }
        .back-btn { background: transparent; border: 1px solid rgba(255,255,255,0.3); color: #fff; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin-bottom: 30px; transition: 0.3s; }
        .back-btn:hover { background: rgba(255,255,255,0.1); border-color: #fff; }
        
        /* Detail View Specific */
        .detail-header { position: relative; height: 350px; border-radius: 20px; overflow: hidden; margin-bottom: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
        .detail-header img { width: 100%; height: 100%; object-fit: cover; }
        .detail-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.9), transparent); display: flex; flex-direction: column; justify-content: flex-end; padding: 40px; }
        .detail-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }
        .stat-card { background: rgba(255,255,255,0.05); padding: 20px; border-radius: 15px; border: 1px solid rgba(255,255,255,0.1); }
        .stat-line { display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 5px; }
        .stat-label { color: #888; text-transform: uppercase; font-size: 10px; letter-spacing: 1px; }
        .crew-member { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 10px; }
        .crew-initial { width: 40px; height: 40px; background: #00d2ff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #000; }

        /* Add Mission Form */
        .header-actions { display: flex; align-items: center; gap: 15px; }
        .add-btn { background: #00d2ff; color: #000; border: none; border-radius: 50%; width: 45px; height: 45px; font-size: 28px; line-height: 1; font-weight: bold; cursor: pointer; transition: 0.3s; display: flex; justify-content: center; align-items: center; }
        .add-btn:hover { background: #fff; transform: scale(1.1); box-shadow: 0 0 15px rgba(0,210,255,0.5); }
        .form-container { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 40px; margin-top: 20px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
        .form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
        .form-group label { color: #00d2ff; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; font-weight: bold; }
        .form-group input, .form-group select, .form-group textarea { background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.2); color: #fff; padding: 15px; border-radius: 8px; font-family: 'Space Grotesk', sans-serif; font-size: 16px; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #00d2ff; background: rgba(0,0,0,0.8); }
        .form-group option { background-color: #000; color: #fff; }
        .file-upload-wrapper { position: relative; overflow: hidden; display: inline-block; cursor: pointer; }
        .file-upload-wrapper input[type=file] { position: absolute; left: 0; top: 0; opacity: 0; cursor: pointer; height: 100%; width: 100%; }
        .file-btn { background: rgba(0,210,255,0.1); border: 1px dashed #00d2ff; color: #00d2ff; padding: 15px; text-align: center; border-radius: 8px; transition: 0.3s; }
        .file-upload-wrapper:hover .file-btn { background: rgba(0,210,255,0.2); }
        .submit-btn { background: #00d2ff; color: #000; border: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; cursor: pointer; font-family: 'Space Grotesk', sans-serif; transition: 0.3s; font-size: 16px; width: 100%; margin-top: 10px; }
        .submit-btn:hover { background: #fff; box-shadow: 0 0 20px rgba(0,210,255,0.4); }

        @keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @media (max-width: 700px) {
            .timeline::before { left: 20px; }
            .timeline-dot { left: 20px; }
            .timeline-content { width: calc(100% - 60px); margin-left: 60px; }
            .timeline-item { flex-direction: row !important; }
            .detail-grid, .form-row { grid-template-columns: 1fr; }
            .header-actions { flex-direction: column; align-items: flex-end; }
        }
    `;

    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = css;
    document.head.appendChild(style);
}

// Global Window Functions
window.openMissionDetail = (id) => {
    STATE.selectedMission = STATE.missions.find(m => m.id === id);
    STATE.view = 'detail';
    if(window.speakText && window.isVoiceEnabled && STATE.selectedMission) {
        window.speakText(`Accessing mission logs for ${STATE.selectedMission.name}. ${STATE.selectedMission.subtitle}.`);
    }
    render();
};

window.closeMission = () => {
    STATE.view = 'timeline';
    render();
};

window.toggleViewMode = (mode) => {
    STATE.viewMode = mode;
    STATE.filter = 'all';
    if (mode === 'historical') {
        fetchHistoricalData();
    } else {
        fetchSpaceData();
    }
};

window.filterMissions = (val) => {
    STATE.filter = val;
    render();
};

window.openAddMission = () => {
    STATE.view = 'add_mission';
    render();
};

window.setEventReminder = async (mission) => {
    // Robust check for identity across all possible keys
    const email = localStorage.getItem('spaceEmail') || localStorage.getItem('userEmail') || localStorage.getItem('Email');
    const nickname = localStorage.getItem('spaceName') || localStorage.getItem('userNickname') || 'Explorer';
    
    if (!email) {
        alert('IDENTITY ERROR: Your mission profile is incomplete. Please Sign Out and Sign In again to synchronize your telemetry (Email).');
        return;
    }

    const btn = document.getElementById('reminder-btn');
    if (btn) {
        btn.innerText = 'TRANSMITTING...';
        btn.disabled = true;
    }

    try {
        const res = await fetch('/api/auth/remind', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email,
                nickname,
                eventName: mission.name,
                eventDate: mission.date,
                eventDescription: mission.description,
                eventImage: mission.image
            })
        });
        const data = await res.json();
        
        if (res.ok) {
            alert(`Reminder set! A mission certificate PDF has been dispatched to ${email}.`);
            if (btn) btn.innerText = 'REMINDER SET ✅';
            // Update dashboard if open
            if (window.refreshReminderList) window.refreshReminderList();
        } else {
            const errorMsg = data.message || 'Transmission failed.';
            const diag = data.diagnostic ? `\n\nDIAGNOSTIC: ${data.diagnostic}` : '';
            const tip = data.tip ? `\n\nTIP: ${data.tip}` : '';
            alert(`${errorMsg}${diag}${tip}`);
            
            if (btn) {
                btn.innerText = 'SET REMINDER';
                btn.disabled = false;
            }
        }
    } catch (err) {
        console.error(err);
        alert('Connection error. Is the SpaceY station online?');
        if (btn) {
            btn.innerText = 'SET REMINDER';
            btn.disabled = false;
        }
    }
};

window.saveNewMission = async (e) => {
    e.preventDefault();
    
    const email = localStorage.getItem('spaceEmail');
    if (!email) {
        alert("CRITICAL: You must be logged in to record mission logs to the central database.");
        return;
    }

    const name = document.getElementById('new-name').value;
    const subtitle = document.getElementById('new-subtitle').value;
    const date = document.getElementById('new-date').value;
    const status = document.getElementById('new-status').value;
    const desc = document.getElementById('new-desc').value;
    const fileInput = document.getElementById('new-image');
    
    let imageUrl = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa'; // fallback cosmic image
    if (fileInput.files && fileInput.files[0]) {
        // For local testing, we use object URL. For real deployment, images should be uploaded.
        imageUrl = URL.createObjectURL(fileInput.files[0]);
    }

    const newId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

    const newMissionObj = {
        id: newId,
        date: date,
        name: name.toUpperCase(),
        subtitle: subtitle,
        status: status,
        image: imageUrl,
        description: desc,
        stats: {
            source: 'Manual Entry',
            status: status.toUpperCase()
        },
        crew: [],
        userEmail: email
    };

    try {
        const res = await fetch('/api/missions/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newMissionObj)
        });

        if (res.ok) {
            alert("TELEMETRY LOG SECURED: Mission has been successfully recorded to the central database.");
            STATE.view = 'timeline';
            STATE.filter = 'all'; 
            fetchSpaceData(); // Refresh list to include new mission
        } else {
            const data = await res.json();
            alert("TRANSMISSION ERROR: " + (data.message || "Failed to sync mission log."));
        }
    } catch (err) {
        console.error(err);
        alert("COMMUNICATION FAILURE: Could not reach the SpaceY mainframe.");
    }
};


function render() {
    const parent = document.getElementById('panel-content');
    if (!parent) return;

    if (STATE.isLoading) {
        parent.innerHTML = `
            <div class="event-wrapper" style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%;">
                <div style="width: 60px; height: 60px; border: 5px solid rgba(0, 210, 255, 0.2); border-top-color: #00d2ff; border-radius: 50%; animation: loader-spin 1s linear infinite;"></div>
                <h2 style="color: #00d2ff; font-family: 'Space Grotesk', sans-serif; letter-spacing: 3px; font-weight: 300; margin-top: 30px;">DOWNLOADING TELEMETRY...</h2>
                <style>@keyframes loader-spin { 100% { transform: rotate(360deg); } }</style>
            </div>
        `;
        return;
    }

    if (STATE.view === 'timeline') {
        // Priority Sorting: Upcoming -> Ongoing -> Completed
        const statusPriority = { upcoming: 1, ongoing: 2, current: 3, completed: 4 };
        const sorted = [...STATE.missions].sort((a, b) => {
            const priorityA = statusPriority[a.status] || 99;
            const priorityB = statusPriority[b.status] || 99;
            if (priorityA !== priorityB) return priorityA - priorityB;
            return new Date(b.date) - new Date(a.date); // Then semi-chronological
        });

        const filtered = STATE.filter === 'all'
            ? sorted
            : sorted.filter(m => m.status === STATE.filter);

        const items = filtered.map(m => `
            <div class="timeline-item">
                <div class="timeline-dot" style="background: ${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'}; box-shadow: 0 0 15px ${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'};"></div>
                <div class="timeline-content" onclick="window.openMissionDetail('${m.id}')">
                    <span class="timeline-date">${m.date}</span>
                    <img src="${m.image}" class="mission-img-small" style="filter: ${STATE.viewMode === 'historical' ? 'grayscale(0.6) sepia(0.3)' : 'none'};">
                    <h3 style="margin:0; font-size:24px;">${m.name}</h3>
                    <div style="color: ${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'}; font-size: 12px; margin-top:5px; text-transform:uppercase; letter-spacing:1px;">${m.status === 'completed' ? 'ARCHIVE LOG' : m.status}</div>
                    <p style="font-size:14px; color:#aaa; line-height:1.5; margin-top:10px;">${m.description.substring(0, 80)}...</p>
                    <div style="margin-top:15px; color:${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'}; font-size:12px; font-weight:bold;">VIEW ARCHIVE &rarr;</div>
                </div>
            </div>
        `).join('');

        let milestoneHTML = '';
        if (STATE.viewMode === 'historical' && STATE.milestones.length > 0) {
            milestoneHTML = `
                <div style="margin-bottom: 50px;">
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                        <span style="font-size: 20px;">🏆</span>
                        <h2 style="margin:0; font-size: 20px; letter-spacing: 2px; color: #ffcc00; text-transform: uppercase;">All-Time Victories</h2>
                    </div>
                    <div style="display: flex; gap: 20px; overflow-x: auto; padding-bottom: 20px; scrollbar-width: none;">
                        ${STATE.milestones.map(ms => `
                            <div onclick="window.openMissionDetail('${ms.id}')" style="min-width: 280px; background: rgba(255, 204, 0, 0.05); border: 1px solid rgba(255, 204, 0, 0.2); border-radius: 15px; overflow: hidden; cursor: pointer; transition: 0.3s; position: relative;">
                                <div style="height: 120px; overflow: hidden;">
                                    <img src="${ms.image}" style="width: 100%; height: 100%; object-fit: cover; opacity: 0.7;">
                                </div>
                                <div style="padding: 15px;">
                                    <div style="font-size: 10px; color: #ffcc00; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Legendary Mission</div>
                                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 5px;">${ms.name}</div>
                                    <div style="font-size: 11px; color: #888;">${ms.date}</div>
                                </div>
                                <div style="position: absolute; top: 10px; right: 10px; font-size: 16px;">⭐</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 30px;">
                    <span style="font-size: 20px;">📜</span>
                    <h2 style="margin:0; font-size: 20px; letter-spacing: 2px; color: #ff9d00; text-transform: uppercase;">Recent Archives (2021-2026)</h2>
                </div>
            `;
        }

        parent.innerHTML = `
            <div class="event-wrapper">
                <div class="timeline-container">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:50px; flex-wrap:wrap; gap: 20px;">
                        <div>
                            <h1 style="font-size:48px; letter-spacing:-2px; margin:0;">MISSION <span style="color:${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'}">${STATE.viewMode === 'historical' ? 'ARCHIVES' : 'CHRONOLOGY'}</span></h1>
                            <div style="display: flex; gap: 10px; margin-top: 10px;">
                                <button onclick="window.toggleViewMode('live')" style="background: ${STATE.viewMode === 'live' ? 'rgba(0, 210, 255, 0.2)' : 'transparent'}; border: 1px solid #00d2ff; color: #fff; padding: 5px 15px; border-radius: 20px; font-size: 10px; cursor: pointer;">LIVE FEED</button>
                                <button onclick="window.toggleViewMode('historical')" style="background: ${STATE.viewMode === 'historical' ? 'rgba(255, 157, 0, 0.2)' : 'transparent'}; border: 1px solid #ff9d00; color: #fff; padding: 5px 15px; border-radius: 20px; font-size: 10px; cursor: pointer;">DEEP HISTORY</button>
                            </div>
                        </div>
                        <div class="header-actions">
                            ${STATE.viewMode === 'live' ? `
                            <select id="mission-filter" onchange="window.filterMissions(this.value)" style="background:rgba(221, 234, 239, 0.1); border:1px solid #00d2ff; color:#fff; padding:10px 20px; border-radius:10px; cursor:pointer;">
                                <option value="all" ${STATE.filter === 'all' ? 'selected' : ''}>ALL MISSIONS</option>
                                <option value="completed" ${STATE.filter === 'completed' ? 'selected' : ''}>PAST (COMPLETED)</option>
                                <option value="current" ${STATE.filter === 'current' ? 'selected' : ''}>CURRENT (ACTIVE)</option>
                                <option value="upcoming" ${STATE.filter === 'upcoming' ? 'selected' : ''}>FUTURE (PLANNED)</option>
                            </select>
                            ` : '<div style="color: #ff9d00; font-size: 12px; letter-spacing: 1px;">Archive Status: DEEP SCAN ACTIVE</div>'}
                            <button class="add-btn" onclick="window.openAddMission()" title="Add Custom Mission" style="background: ${STATE.viewMode === 'historical' ? '#ff9d00' : '#00d2ff'}">+</button>
                        </div>
                    </div>
                    ${milestoneHTML}
                    <div class="timeline">${items || '<div style="text-align:center; padding:50px; color:#666;">No missions found in this category.</div>'}</div>
                </div>
            </div>
        `;
    } 
    else if (STATE.view === 'add_mission') {
        parent.innerHTML = `
            <div class="event-wrapper">
                <div class="detail-view">
                    <button class="back-btn" onclick="window.closeMission()">&larr; CANCEL</button>
                    <h1 style="font-size:48px; letter-spacing:-2px; margin:0;">UPLOAD <span style="color:#00d2ff">NEW MISSION LOG</span></h1>
                    
                    <div class="form-container">
                        <form onsubmit="window.saveNewMission(event)">
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Mission Designation (Name)</label>
                                    <input type="text" id="new-name" required placeholder="e.g. ARTEMIS III">
                                </div>
                                <div class="form-group">
                                    <label>Subtitle / Objective</label>
                                    <input type="text" id="new-subtitle" required placeholder="e.g. Lunar Surface Return">
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label>Launch Date</label>
                                    <input type="date" id="new-date" required>
                                </div>
                                <div class="form-group">
                                    <label>Mission Status</label>
                                    <select id="new-status" required>
                                        <option value="upcoming">Upcoming (Future)</option>
                                        <option value="current">Current (Active)</option>
                                        <option value="ongoing">Ongoing</option>
                                        <option value="completed">Completed (Past)</option>
                                    </select>
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Mission Briefing (Description)</label>
                                <textarea id="new-desc" rows="4" required placeholder="Enter the mission parameters and history here..."></textarea>
                            </div>

                            <div class="form-group">
                                <label>Mission Imagery</label>
                                <div class="file-upload-wrapper">
                                    <div class="file-btn">📁 CLICK TO BROWSE IMAGE FILE</div>
                                    <input type="file" id="new-image" accept="image/*" required onchange="this.previousElementSibling.innerText = '✅ Image Selected: ' + this.files[0].name">
                                </div>
                            </div>

                            <button type="submit" class="submit-btn">INITIALIZE MISSION ENTRY</button>
                        </form>
                    </div>
                </div>
            </div>
        `;
    }
    else {
        // Detail View
        const m = STATE.selectedMission;
        const crewHTML = m.crew.map(c => `
            <div class="crew-member">
                <div class="crew-initial">${c.initials}</div>
                <div>
                    <div style="font-weight:bold; font-size:14px;">${c.name}</div>
                    <div style="font-size:11px; color:#aaa;">${c.role}</div>
                </div>
            </div>
        `).join('');

        const statsHTML = Object.entries(m.stats).map(([k, v]) => `
            <div class="stat-line">
                <span class="stat-label">${k}</span>
                <span style="font-weight:bold; font-size:14px;">${v}</span>
            </div>
        `).join('');

        parent.innerHTML = `
            <div class="event-wrapper">
                <div class="detail-view">
                    <button class="back-btn" onclick="window.closeMission()">&larr; BACK TO TIMELINE</button>
                    
                    <div class="detail-header">
                        <img src="${m.image}">
                        <div class="detail-overlay">
                            <h1 style="font-size:64px; margin:0; line-height:1;">${m.name}</h1>
                            <div style="color:#00d2ff; font-size:18px; letter-spacing:2px; margin-top:10px;">${m.subtitle}</div>
                        </div>
                    </div>

                    <div class="detail-grid">
                        <div>
                            <h2 style="color:#00d2ff; letter-spacing:2px; font-size:14px; border-bottom:1px solid #333; padding-bottom:10px; margin-bottom:20px;">MISSION PROFILE</h2>
                            <p style="font-size:18px; line-height:1.7; color:#ddd;">${m.description}</p>
                            
                            <h2 style="color:#00d2ff; letter-spacing:2px; font-size:14px; border-bottom:1px solid #333; padding-bottom:10px; margin-top:40px; margin-bottom:20px;">CREW / SCIENTIFIC TEAM</h2>
                            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px;">
                                ${crewHTML || '<div style="color:#666">Automated Robotic Mission</div>'}
                            </div>
                        </div>

                        <div>
                            <h2 style="color:#00d2ff; letter-spacing:2px; font-size:14px; border-bottom:1px solid #333; padding-bottom:10px; margin-bottom:20px;">TECHNICAL SPECS</h2>
                            <div class="stat-card">
                                ${statsHTML}
                                <div style="margin-top:20px; font-size:11px; color:#555; text-align:center;">SOURCE: SPACEY LOGISTICS DATA</div>
                            </div>
                            
                            ${m.status !== 'completed' ? `
                            <button id="reminder-btn" class="submit-btn" style="margin-top: 20px; background: transparent; border: 1px solid #00d2ff; color: #00d2ff; display: flex; align-items: center; justify-content: center; gap: 10px;" onclick="window.setEventReminder(${JSON.stringify(m).replace(/"/g, '&quot;')})">
                                🔔 SET MISSION REMINDER
                            </button>
                            ` : '<div style="margin-top:20px; padding:15px; text-align:center; color:#ff9d00; border:1px solid rgba(255,157,0,0.3); border-radius:10px; font-size:12px;">MISSION ARCHIVED - REMINDERS DEACTIVATED</div>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
}

async function fetchSpaceData() {
    STATE.isLoading = true;
    render();
    
    try {
        let dynamicMissions = [];

        // Fetch Upcoming Launches
        try {
            const launchesReq = await fetch('https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=6');
            const launchesData = await launchesReq.json();
            if (launchesData.results) {
                launchesData.results.forEach(launch => {
                    dynamicMissions.push({
                        id: launch.id,
                        date: launch.net ? launch.net.split('T')[0] : 'TBD',
                        name: launch.name.toUpperCase(),
                        subtitle: launch.mission ? launch.mission.name : 'ORBITAL LAUNCH',
                        status: 'upcoming',
                        image: launch.image || '/src/img/moon-bg.jpg',
                        description: launch.mission ? launch.mission.description : 'Details pending for this upcoming launch.',
                        stats: {
                            provider: launch.launch_service_provider ? launch.launch_service_provider.name : 'Unknown',
                            status: launch.status ? launch.status.name : 'Scheduled',
                            location: launch.pad ? launch.pad.name : 'Unknown'
                        },
                        crew: []
                    });
                });
            }
        } catch (e) {
            console.error("Launch API failed:", e);
        }

        // Fetch Spaceflight News
        try {
            const newsReq = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=15');
            const newsData = await newsReq.json();
            if (newsData.results) {
                newsData.results.forEach(news => {
                    dynamicMissions.push({
                        id: news.id.toString(),
                        date: news.published_at.split('T')[0],
                        name: news.title.toUpperCase(),
                        subtitle: (news.news_site || 'SPACE NEWS').toUpperCase(),
                        status: 'current',
                        image: news.image_url || '/src/img/apollo11-hero.jpg',
                        description: news.summary || 'Click to view the full details about this space event.',
                        stats: {
                            source: news.news_site,
                            read_more: `<a href="${news.url}" target="_blank" style="color:#00ff9d;">Open Article &nearr;</a>`
                        },
                        crew: []
                    });
                });
            }
        } catch (e) {
            console.error("News API failed:", e);
        }

        // Fetch Custom Missions from MongoDB
        try {
            const dbRes = await fetch('/api/missions');
            const dbMissions = await dbRes.json();
            if (Array.isArray(dbMissions)) {
                dynamicMissions = [...dynamicMissions, ...dbMissions];
            }
        } catch (e) {
            console.error("Database fetch failed:", e);
        }

        // Sort descending by date
        dynamicMissions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        STATE.missions = [...HISTORICAL_MISSIONS, ...dynamicMissions];
    } catch (err) {
        console.error("Total failure pulling space data:", err);
    }
    
    STATE.isLoading = false;
    render();
}

async function fetchHistoricalData() {
    STATE.isLoading = true;
    render();
    
    try {
        // 1. Fetch Recent History (Last 5 Years: 2021-2026)
        const recentRes = await fetch('https://ll.thespacedevs.com/2.2.0/launch/?net__gte=2021-01-01&status=3&limit=30');
        const recentData = await recentRes.json();
        
        // 2. Fetch Major Milestones (Featured across history)
        const milestoneRes = await fetch('https://ll.thespacedevs.com/2.2.0/launch/?is_featured=true&status=3&limit=20');
        const milestoneData = await milestoneRes.json();

        if (recentData.results) {
            STATE.missions = recentData.results.map(launch => ({
                id: launch.id,
                date: launch.net ? launch.net.split('T')[0] : 'Historical',
                name: launch.name.toUpperCase(),
                subtitle: launch.mission ? launch.mission.name : 'PAST MISSION',
                status: 'completed',
                image: launch.image || '/src/img/0x0.webp',
                description: launch.mission ? launch.mission.description : 'Historical record of a previous spaceflight achievement.',
                stats: {
                    provider: launch.launch_service_provider ? launch.launch_service_provider.name : 'Unknown',
                    status: 'SUCCESS',
                    location: launch.pad ? launch.pad.name : 'Global Launch Site'
                },
                crew: []
            }));
        }

        if (milestoneData.results) {
            STATE.milestones = milestoneData.results.map(ms => ({
                id: ms.id,
                name: ms.name.toUpperCase(),
                date: ms.net ? ms.net.split('T')[0] : 'Legendary',
                image: ms.image || '/src/img/lunar-mission.jpg',
                description: ms.mission ? ms.mission.description : 'Major success in space history.'
            }));
        }
    } catch (err) {
        console.error("Historical Database Error:", err);
    }
    
    STATE.isLoading = false;
    render();
}

export function init() {
    injectStyles();
    if (STATE.viewMode === 'historical') fetchHistoricalData();
    else fetchSpaceData();
}

init();