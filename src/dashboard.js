/**
 * dashboard.js
 * Handles the Side Panel Dashboard for Reminders
 */

let timerInterval = null;
let countdownInterval = null;
let secondsRemaining = 60 * 60; // 1 Hour interval

export function renderDashboard(container) {
    const email = localStorage.getItem('spaceEmail');
    const nickname = localStorage.getItem('spaceName') || 'Explorer';

    if (!email) {
        container.innerHTML = `
            <div style="padding: 60px; text-align: center; color: #888; border-right: 1px solid rgba(255,255,255,0.1); height: 100%;">
                <h2 style="color: #00d2ff; font-size: 24px; letter-spacing: -1px;">IDENTITY REQUIRED</h2>
                <p style="font-size: 14px; line-height: 1.6;">Access to the primary telemetry dashboard requires active orbital authorization.</p>
                <div style="margin: 30px auto; width: 50px; height: 50px; border: 2px dashed #333; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 20px;">🔒</div>
                <button onclick="window.openAuthModal()" style="padding: 12px 25px; background: rgba(0, 210, 255, 0.1); border: 1px solid #00d2ff; border-radius: 30px; cursor: pointer; color: #00d2ff; font-weight: bold; margin-top: 20px; text-transform: uppercase; font-size: 11px; letter-spacing: 1px;">Initialize Sign In</button>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div style="padding: 40px; color: #fff; font-family: 'Space Grotesk', sans-serif; height: 100%; overflow-y: auto;">
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 30px;">
                <div style="width: 45px; height: 45px; background: linear-gradient(45deg, #00ff9d, #00d2ff); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #0b132b; font-weight: bold; font-size: 20px;">${nickname[0].toUpperCase()}</div>
                <div>
                   <h1 style="font-size: 24px; letter-spacing: -1px; margin: 0;">${nickname.toUpperCase()}</h1>
                   <div style="font-size: 10px; color: #00d2ff; text-transform: uppercase;">ID: ${email}</div>
                </div>
            </div>

            <div id="apod-container" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 15px; overflow: hidden; margin-bottom:30px;">
                <div style="padding: 15px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Cosmic View of the Day</div>
                <div id="apod-img" style="width: 100%; height: 200px; background: #111; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #333;">LOADING APOD...</div>
                <div id="apod-title" style="padding: 15px; font-size: 14px; font-weight: bold; border-top: 1px solid rgba(255,255,255,0.05);">---</div>
            </div>
            
            <div style="background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(0, 157, 255, 0.3); border-radius: 15px; padding: 20px; margin-bottom: 30px; position: relative;">
                <div style="font-size: 10px; color: #00d2ff; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">📊 ORBITAL PROGRESS</div>
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px;">
                    <span id="user-rank" style="font-size: 18px; font-weight: bold; color: #fff;">SCANNING...</span>
                    <span id="user-level" style="font-size: 10px; color: #00ff9d; background: rgba(0,255,157,0.1); padding: 2px 8px; border-radius: 10px;">LVL --</span>
                </div>
                <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden; margin-bottom: 15px;">
                    <div id="progress-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #00d2ff, #00ff9d); transition: 1s;"></div>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                    <div style="background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px; text-align: center;">
                        <div id="stats-missions" style="font-size: 16px; font-weight: bold; color: #00d2ff;">0</div>
                        <div style="font-size: 9px; color: #666; text-transform: uppercase;">Missions</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px; text-align: center;">
                        <div id="stats-reminders" style="font-size: 16px; font-weight: bold; color: #00ff9d;">0</div>
                        <div style="font-size: 9px; color: #666; text-transform: uppercase;">Reminders</div>
                    </div>
                </div>
            </div>

            <div style="background: rgba(0, 210, 255, 0.05); border: 1px solid rgba(0,210,255,0.2); border-radius: 15px; padding: 25px; margin-bottom: 30px; position: relative; overflow: hidden;">
                <h3 style="margin: 0; font-size: 13px; text-transform: uppercase; color: #00d2ff; letter-spacing: 1.5px;">Auto-Briefing Telemetry</h3>
                <div id="countdown-timer" style="font-size: 40px; font-weight: bold; margin: 10px 0; font-family: monospace;">01:00:00</div>
                <p style="font-size: 11px; color: #888; margin: 0;">Next Status Report in 3600s.</p>
                <div style="position: absolute; right: -10px; bottom: -10px; font-size: 80px; color: rgba(0,210,255,0.03); font-weight: bold;">🛰️</div>
            </div>

            <div style="margin-bottom: 30px;">
                <h3 style="font-size: 13px; text-transform: uppercase; color: #00ff9d; letter-spacing: 1.5px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 10px; margin-bottom: 15px;">Targeted Mission Reminders</h3>
                <div id="reminders-list-container" style="display: flex; flex-direction: column; gap: 12px;">
                    <div style="color: #444; text-align: center; padding: 20px; font-size: 12px;">FETCHING TELEMETRY LOGS...</div>
                </div>
            </div>

            <div style="background: rgba(0,0,0,0.3); border-radius: 10px; padding: 15px; border: 1px dashed rgba(0, 210, 255, 0.2);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Telemetry Bandwidth</span>
                    <span id="emails-remaining" style="color: #00ff9d; font-weight: bold; font-family: monospace;">UNLIMITED</span>
                </div>
            </div>
        </div>
    `;

    fetchReminders();
    fetchAPOD();
    fetchProgress();
    startTimer();
}

async function fetchProgress() {
    const email = localStorage.getItem('spaceEmail');
    if (!email) return;

    try {
        const res = await fetch(`/api/missions/stats/${email}`);
        const data = await res.json();

        const rankEl = document.getElementById('user-rank');
        const levelEl = document.getElementById('user-level');
        const barEl = document.getElementById('progress-bar');
        const missionsEl = document.getElementById('stats-missions');
        const remindersEl = document.getElementById('stats-reminders');

        if (rankEl) rankEl.innerText = data.rank;
        if (levelEl) levelEl.innerText = `LVL ${data.level}`;
        if (missionsEl) missionsEl.innerText = data.missions;
        if (remindersEl) remindersEl.innerText = data.reminders;
        
        if (barEl) {
            const percentage = Math.min(100, (data.totalActivity / (data.level * 10)) * 100);
            barEl.style.width = `${percentage}%`;
        }
    } catch (e) {
        console.error("Progress fetch failed", e);
    }
}

async function fetchAPOD() {
    try {
        const res = await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY');
        const data = await res.json();
        const imgDiv = document.getElementById('apod-img');
        const titleDiv = document.getElementById('apod-title');
        if (imgDiv && data.url) {
            imgDiv.innerHTML = `<img src="${data.url}" style="width: 100%; height: 100%; object-fit: cover;">`;
            titleDiv.innerText = data.title;
        }
    } catch (e) {
        console.error("APOD failed", e);
    }
}

async function fetchReminders() {
    const email = localStorage.getItem('spaceEmail');
    if (!email) return;

    try {
        const res = await fetch('/api/auth/reminders-list', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await res.json();
        
        const list = document.getElementById('reminders-list-container');
        const remainingEl = document.getElementById('emails-remaining');

        if (list && data.reminders) {
            if (data.reminders.length === 0) {
                list.innerHTML = `<div style="color: #666; font-size: 13px; text-align: center;">No mission reminders scheduled yet.</div>`;
            } else {
                // Grouping Logic: Count identical reminders
                const groups = data.reminders.reduce((acc, r) => {
                    const key = `${r.eventName}|${r.eventDate}`;
                    if (!acc[key]) acc[key] = { ...r, count: 0, ids: [] };
                    acc[key].count++;
                    acc[key].ids.push(r._id);
                    return acc;
                }, {});

                list.innerHTML = Object.values(groups).map(g => `
                    <div style="background: rgba(255,255,255,0.03); border-left: 3px solid #00d2ff; padding: 15px; border-radius: 8px; position: relative;">
                        <button onclick="window.deleteReminder('${g.ids[0]}')" style="position: absolute; right: 10px; top: 10px; background: transparent; border: none; color: #ff4d4d; cursor: pointer; font-size: 14px; padding: 5px;">✕</button>
                        <div style="font-weight: bold; font-size: 14px;">${g.eventName} ${g.count > 1 ? `<span style="color:#00ff9d; font-size:11px; margin-left:5px;">x${g.count}</span>` : ''}</div>
                        <div style="font-size: 11px; color: #00d2ff; margin-top: 2px;">MISSION DATE: ${g.eventDate}</div>
                        <div style="font-size: 10px; color: #444; margin-top: 5px;">PDF Certificate Sent</div>
                    </div>
                `).join('');
            }
            if (remainingEl) remainingEl.innerText = "UNLIMITED";
        }
    } catch (err) {
        console.error(err);
    }
}

window.deleteReminder = async (id) => {
    try {
        const res = await fetch(`/api/auth/delete-reminder/${id}`, { method: 'DELETE' });
        if (res.ok) {
            fetchReminders();
            fetchProgress(); // Update progress bar too
        }
    } catch (err) {
        console.error("Purge failed:", err);
    }
};

function startTimer() {
    if (countdownInterval) return;

    // Visual Countdown & Hourly Trigger
    countdownInterval = setInterval(() => {
        secondsRemaining--;
        if (secondsRemaining <= 0) {
            secondsRemaining = 60 * 60;
            triggerStatusUpdate();
        }
        
        const hrs = Math.floor(secondsRemaining / 3600);
        const mins = Math.floor((secondsRemaining % 3600) / 60);
        const secs = secondsRemaining % 60;
        const timerEl = document.getElementById('countdown-timer');
        if (timerEl) {
            timerEl.innerText = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }, 1000);
}

async function triggerStatusUpdate() {
    const email = localStorage.getItem('spaceEmail');
    const nickname = localStorage.getItem('spaceName') || 'Explorer';
    if (!email) return;

    try {
        await fetch('/api/auth/status-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, nickname })
        });
    } catch (err) {
        console.error("Hourly status report failed:", err);
    }
}

// Removed sendDailyReminder function to prevent automatic spam.

// Global hook for events.js to trigger a refresh
window.refreshReminderList = () => {
    fetchReminders();
    fetchProgress();
};
