/* =========================================================
   quiz.js
   Cosmic Academy
   Gamified Quiz Modules
   ========================================================= */

// --- DATA: 10 Modules, 5 Questions Each ---
const MODULES = [
    {
        id: 'solar',
        title: 'Solar System',
        icon: '☀️',
        questions: [
            { q: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], ans: 1 },
            { q: "What is the largest planet in our solar system?", options: ["Earth", "Jupiter", "Saturn", "Uranus"], ans: 1 },
            { q: "Which planet has the most extensive ring system?", options: ["Jupiter", "Saturn", "Uranus", "Neptune"], ans: 1 },
            { q: "What is the hottest planet in the solar system?", options: ["Mercury", "Venus", "Mars", "Jupiter"], ans: 1 }, // Venus
            { q: "Which planet rotates on its side?", options: ["Neptune", "Mars", "Uranus", "Mercury"], ans: 2 }
        ]
    },
    {
        id: 'blackhole',
        title: 'Black Holes',
        icon: '🕳️',
        questions: [
            { q: "What is the boundary around a black hole called?", options: ["Singularity", "Event Horizon", "Accretion Disk", "Photon Sphere"], ans: 1 },
            { q: "Can light escape a black hole?", options: ["Yes", "No", "Sometimes", "Only Blue Light"], ans: 1 },
            { q: "What is at the center of a black hole?", options: ["Event Horizon", "Singularity", "Neutron Star", "Dark Energy"], ans: 1 },
            { q: "Who theorized black hole radiation?", options: ["Einstein", "Hawking", "Newton", "Sagan"], ans: 1 },
            { q: "Supermassive black holes are usually found where?", options: ["Empty Space", "Galaxy Centers", "Nebulas", "Asteroid Belts"], ans: 1 }
        ]
    },
    {
        id: 'missions',
        title: 'Space Missions',
        icon: '🚀',
        questions: [
            { q: "First human on the moon?", options: ["Buzz Aldrin", "Yuri Gagarin", "Neil Armstrong", "Michael Collins"], ans: 2 },
            { q: "Name of the first satellite in space?", options: ["Apollo", "Sputnik 1", "Voyager", "Hubble"], ans: 1 },
            { q: "Agency responsible for Apollo missions?", options: ["ESA", "ISRO", "NASA", "SpaceX"], ans: 2 },
            { q: "First rover on Mars?", options: ["Curiosity", "Sojourner", "Spirit", "Perseverance"], ans: 1 },
            { q: "First animal in orbit?", options: ["Monkey", "Cat", "Dog (Laika)", "Mouse"], ans: 2 }
        ]
    },
    {
        id: 'galaxies',
        title: 'Galaxies',
        icon: '🌌',
        questions: [
            { q: "What type of galaxy is the Milky Way?", options: ["Elliptical", "Spiral", "Irregular", "Lenticular"], ans: 1 },
            { q: "What is our closest major galaxy neighbor?", options: ["Triangulum", "Andromeda", "Whirlpool", "Sombrero"], ans: 1 },
            { q: "What holds galaxies together?", options: ["Electricity", "Magnetism", "Gravity", "Dark Energy"], ans: 2 },
            { q: "How many stars are estimated in the Milky Way?", options: ["1 Million", "1 Billion", "100-400 Billion", "1 Trillion"], ans: 2 },
            { q: "What is at the center of most galaxies?", options: ["A Sun", "A Black Hole", "Nothing", "Dark Matter"], ans: 1 }
        ]
    },
    {
        id: 'stars',
        title: 'Star Life Cycle',
        icon: '✨',
        questions: [
            { q: "What is a star born from?", options: ["Black Hole", "Nebula", "Supernova", "Planet"], ans: 1 },
            { q: "What will our Sun become?", options: ["Black Hole", "Red Giant", "Supernova", "Neutron Star"], ans: 1 },
            { q: "What forces prevent a star from collapsing?", options: ["Gravity vs Fusion", "Heat vs Cold", "Light vs Dark", "None"], ans: 0 },
            { q: "What is the explosion of a star called?", options: ["Nova", "Supernova", "Hypernova", "Burst"], ans: 1 },
            { q: "What remains after a massive star dies?", options: ["Nothing", "Neutron Star/Black Hole", "Planet", "Comet"], ans: 1 }
        ]
    },
    {
        id: 'garbage',
        title: 'Space Junk',
        icon: '🛰️',
        questions: [
            { q: "What is space junk?", options: ["Asteroids", "Defunct Satellites/Debris", "Comet Dust", "Alien Ships"], ans: 1 },
            { q: "How fast does space junk travel?", options: ["100 mph", "17,500 mph", "Speed of Sound", "Speed of Light"], ans: 1 },
            { q: "Effect where debris causes more debris?", options: ["Kessler Syndrome", "Doppler Effect", "Gravity Assist", "Newton's Law"], ans: 0 },
            { q: "Is there a lot of junk in orbit?", options: ["No", "Yes, tons", "Only a little", "None"], ans: 1 },
            { q: "Can paint chips damage a spaceship?", options: ["No", "Yes, severely", "Only scratches", "Impossible"], ans: 1 }
        ]
    },
    {
        id: 'nova',
        title: 'Nova & Supernova',
        icon: '💥',
        questions: [
            { q: "Difference between Nova and Supernova?", options: ["Color", "Size of explosion", "Location", "Time"], ans: 1 },
            { q: "Type Ia supernovae involve which star?", options: ["Red Giant", "White Dwarf", "Neutron Star", "Brown Dwarf"], ans: 1 },
            { q: "Can a supernova outshine a galaxy?", options: ["No", "Yes, briefly", "Always", "Never"], ans: 1 },
            { q: "What element is formed in supernovae?", options: ["Hydrogen", "Gold/Heavy Elements", "Helium", "Lithium"], ans: 1 },
            { q: "Historical supernova of 1054 created?", options: ["Crab Nebula", "Orion Nebula", "Horsehead Nebula", "Eagle Nebula"], ans: 0 }
        ]
    },
    {
        id: 'universe',
        title: 'The Universe',
        icon: '🪐',
        questions: [
            { q: "How old is the universe?", options: ["1 Billion Years", "4.5 Billion Years", "13.8 Billion Years", "Infinite"], ans: 2 },
            { q: "What theory explains the beginning?", options: ["Big Crunch", "Big Bang", "Steady State", "String Theory"], ans: 1 },
            { q: "Is the universe expanding?", options: ["No", "Yes", "Shrinking", "Static"], ans: 1 },
            { q: "What makes up most of the universe?", options: ["Dark Energy", "Dark Matter", "Stars", "Planets"], ans: 0 },
            { q: "What is the observable limit called?", options: ["The Wall", "Cosmic Horizon", "The Edge", "Void"], ans: 1 }
        ]
    },
    {
        id: 'milkyway',
        title: 'Milky Way',
        icon: '🥛',
        questions: [
            { q: "Where is our solar system located?", options: ["Center", "Orion Arm", "Halo", "Outside"], ans: 1 },
            { q: "How long to rotate the galaxy?", options: ["1 year", "1000 years", "230 Million Years", "1 Billion Years"], ans: 2 },
            { q: "Name of the central black hole?", options: ["Sagittarius A*", "Cygnus X-1", "Andromeda", "Betelgeuse"], ans: 0 },
            { q: "Is the Milky Way on a collision course?", options: ["No", "Yes, with Andromeda", "Yes, with Triangulum", "Yes, with Sun"], ans: 1 },
            { q: "Shape of the Milky Way?", options: ["Sphere", "Barred Spiral", "Flat Disc", "Ring"], ans: 1 }
        ]
    },
    {
        id: 'redgiant',
        title: 'Red Giants',
        icon: '🔴',
        questions: [
            { q: "Why do stars turn red?", options: ["They get hotter", "They cool down", "They speed up", "They shrink"], ans: 1 },
            { q: "Will the Sun become a Red Giant?", options: ["Yes", "No", "Maybe", "It is one"], ans: 0 },
            { q: "What fuel runs out before this phase?", options: ["Helium", "Hydrogen", "Carbon", "Iron"], ans: 1 },
            { q: "How big can they get?", options: ["2x Sun", "10x Sun", "100-1000x Sun", "Smaller"], ans: 2 },
            { q: "Famous Red Giant star?", options: ["Sirius", "Betelgeuse", "Vega", "Polaris"], ans: 1 }
        ]
    }
];

// --- STATE ---
let userXP = 0;
let currentModuleIndex = null;
let currentQuestionIndex = 0;
let score = 0;

// --- STYLES ---
function injectStyles() {
    if (document.getElementById('quiz-styles')) return;
    const css = `
        .quiz-container { padding: 30px; height: 100%; overflow-y: auto; color: white; display: flex; flex-direction: column; }
        
        /* Module Select Screen */
        .module-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px; }
        .module-card {
            background: rgba(255,255,255,0.03);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 16px;
            padding: 30px 20px;
            text-align: center;
            cursor: pointer;
            transition: 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            position: relative;
            overflow: hidden;
        }
        .module-card::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 4px; background: #d946ef; transform: scaleX(0); transition: 0.3s; transform-origin: left; }
        .module-card:hover::before { transform: scaleX(1); }
        .module-card:hover {
            background: rgba(255, 255, 255, 0.08);
            border-color: #d946ef;
            transform: translateY(-8px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.3);
        }
        .mod-icon { font-size: 48px; margin-bottom: 15px; display: block; filter: drop-shadow(0 0 10px rgba(217, 70, 239, 0.3)); }
        .mod-title { font-weight: 700; color: #fff; letter-spacing: 0.5px; font-size: 16px; }
        
        /* Stats Bar */
        .xp-bar {
            display: flex; justify-content: space-between; align-items: center;
            background: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 16px; margin-bottom: 30px;
            border-left: 5px solid #d946ef;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        }
        .progress-pill { background: #d946ef; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        
        /* Question Screen */
        .question-screen { max-width: 650px; margin: 0 auto; width: 100%; animation: slideInQuiz 0.4s ease; }
        @keyframes slideInQuiz { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        
        .question-text { font-size: 24px; margin-bottom: 30px; font-weight: 700; line-height: 1.4; }
        .options-list { display: grid; grid-template-columns: 1fr; gap: 15px; }
        .option-btn {
            padding: 20px;
            background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.1);
            color: white;
            text-align: left;
            cursor: pointer;
            border-radius: 12px;
            transition: 0.2s;
            font-size: 16px;
            display: flex;
            align-items: center;
            gap: 15px;
        }
        .option-btn:hover:not(:disabled) { background: rgba(255,255,255,0.1); border-color: #d946ef; transform: scale(1.02); }
        .option-btn.correct { background: rgba(0, 255, 157, 0.2); color: #00ff9d; border-color: #00ff9d; pointer-events: none; }
        .option-btn.wrong { background: rgba(255, 0, 60, 0.2); color: #ff003c; border-color: #ff003c; pointer-events: none; }
        .option-prefix { width: 30px; height: 30px; background: rgba(255,255,255,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; }

        /* Result Screen */
        .result-screen { text-align: center; padding: 60px 20px; animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .score-big { font-size: 80px; color: #d946ef; font-weight: 900; margin: 20px 0; text-shadow: 0 0 30px rgba(217, 70, 239, 0.5); }
        
        /* Scrollbar */
        .quiz-container::-webkit-scrollbar { width: 6px; }
        .quiz-container::-webkit-scrollbar-thumb { background: rgba(217, 70, 239, 0.5); border-radius: 10px; }
    `;
    const style = document.createElement('style');
    style.id = 'quiz-styles';
    style.innerHTML = css;
    document.head.appendChild(style);
}

// --- LOGIC ---
export function init(container) {
    injectStyles();
    renderHome(container);
}

function renderHome(container) {
    const gridHTML = MODULES.map((m, idx) => `
        <div class="module-card" onclick="window.startQuiz(${idx})">
            <span class="mod-icon">${m.icon}</span>
            <div class="mod-title">${m.title}</div>
            <div style="font-size:11px; color:#666; margin-top:10px;">5 CHALLENGES ACTIVE</div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="quiz-container" id="quiz-root">
            <div class="xp-bar">
                <div style="display:flex; align-items:center; gap:15px;">
                    <div style="width:40px; height:40px; background:#d946ef; border-radius:50%; display:flex; align-items:center; justify-content:center;">🚀</div>
                    <div>
                        <div style="font-weight:bold; font-size:14px;">COMMANDER RANK</div>
                        <div style="font-size:10px; color:#aaa;">SECTOR: ALPHA-7</div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:20px;">
                    <button onclick="window.showLeaderboard()" style="background:rgba(217, 70, 239, 0.1); border:1px solid #d946ef; color:#d946ef; padding:8px 15px; border-radius:20px; font-size:11px; font-weight:bold; cursor:pointer;">🏆 LEADERBOARD</button>
                    <div style="text-align:right">
                        <div class="progress-pill">${userXP} XP</div>
                        <div style="font-size:10px; color:#888; margin-top:4px;">TOTAL PROGRESS</div>
                    </div>
                </div>
            </div>
            
            <h2 style="font-size:28px; margin-bottom:10px;">Cosmic Academy</h2>
            <p style="color:#666; margin-bottom:30px; font-size:14px;">Master the universe through interactive mission simulations.</p>
            
            <div class="module-grid">
                ${gridHTML}
            </div>
        </div>
    `;
}

window.showLeaderboard = async () => {
    const root = document.getElementById('quiz-root');
    root.innerHTML = `<div style="text-align:center; padding:50px;">📡 SYNCING WITH GALACTIC RECORDS...</div>`;

    try {
        const res = await fetch('/api/quiz/leaderboard');
        const data = await res.json();

        root.innerHTML = `
            <div class="result-screen" style="display:block; max-width:600px; margin:0 auto;">
                <h1 style="color:#d946ef; margin-bottom:10px;">GALACTIC LEADERBOARD</h1>
                <p style="color:#666; font-size:12px; margin-bottom:30px;">Top Orbital Explorers by total XP</p>
                
                <div style="background:rgba(255,255,255,0.03); border-radius:15px; overflow:hidden; border:1px solid rgba(255,255,255,0.1);">
                    ${data.map((user, i) => `
                        <div style="display:flex; justify-content:space-between; align-items:center; padding:15px 25px; border-bottom:1px solid rgba(255,255,255,0.05); background:${i < 3 ? 'rgba(217,70,239,0.05)' : 'transparent'}">
                            <div style="display:flex; align-items:center; gap:15px;">
                                <span style="font-weight:bold; color:${i < 3 ? '#d946ef' : '#555'}; min-width:25px;">#${i + 1}</span>
                                <div style="width:35px; height:35px; background:rgba(255,255,255,0.1); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px;">${user.nickname[0].toUpperCase()}</div>
                                <div style="text-align:left">
                                    <div style="font-weight:bold; font-size:14px;">${user.nickname.toUpperCase()}</div>
                                    <div style="font-size:10px; color:#666;">COORDINATES: ${user.modulesCompleted} MODS</div>
                                </div>
                            </div>
                            <div style="text-align:right">
                                <div style="color:#00ff9d; font-weight:bold; font-size:14px;">${user.totalXP} XP</div>
                                <div style="font-size:9px; color:#444;">ORBITAL STATUS</div>
                            </div>
                        </div>
                    `).join('')}
                    ${data.length === 0 ? '<div style="padding:40px; color:#555;">No records found in current sector.</div>' : ''}
                </div>
                
                <button class="nav-btn" onclick="window.resetToHome()" style="margin-top:30px; background:transparent; border:1px solid #d946ef; color:#d946ef;">RETURN TO ACADEMY</button>
            </div>
        `;
    } catch (e) {
        root.innerHTML = `<div style="color:#ff003c; text-align:center; padding:50px;">LINK FAILED. IS BACKEND RUNNING?</div>
        <button class="nav-btn" onclick="window.resetToHome()" style="margin-top:20px;">BACK</button>`;
    }
};

// Global functions for interaction
window.startQuiz = (index) => {
    currentModuleIndex = index;
    currentQuestionIndex = 0;
    score = 0;
    renderQuestion();
};

function renderQuestion() {
    const root = document.getElementById('quiz-root');
    const module = MODULES[currentModuleIndex];
    const q = module.questions[currentQuestionIndex];
    const alphabet = ['A', 'B', 'C', 'D'];

    root.innerHTML = `
        <div class="question-screen">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:40px; border-bottom:1px solid rgba(255,255,255,0.05); padding-bottom:20px;">
                <div>
                    <span style="color:#d946ef; font-weight:bold; font-size:12px; text-transform:uppercase; letter-spacing:2px;">${module.title} Mission</span>
                    <div style="font-size:11px; color:#666;">QUESTION ${currentQuestionIndex + 1} OF 5</div>
                </div>
                <div style="width:100px; height:4px; background:rgba(255,255,255,0.1); border-radius:2px; overflow:hidden;">
                    <div style="width:${(currentQuestionIndex + 1) * 20}%; height:100%; background:#d946ef;"></div>
                </div>
            </div>
            
            <div class="question-text">${q.q}</div>
            
            <div class="options-list">
                ${q.options.map((opt, i) => `
                    <button class="option-btn" onclick="window.checkAnswer(this, ${i})">
                        <span class="option-prefix">${alphabet[i]}</span>
                        <span>${opt}</span>
                    </button>
                `).join('')}
            </div>
        </div>
    `;
}

window.checkAnswer = (btn, selectedIdx) => {
    // Disable all buttons
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(b => b.disabled = true);

    const module = MODULES[currentModuleIndex];
    const q = module.questions[currentQuestionIndex];

    if (selectedIdx === q.ans) {
        btn.classList.add('correct');
        score++;
    } else {
        btn.classList.add('wrong');
        // Highlight correct
        buttons[q.ans].classList.add('correct');
    }

    // Wait and go next
    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < module.questions.length) {
            renderQuestion();
        } else {
            finishQuiz();
        }
    }, 1500);
};

async function finishQuiz() {
    const xpGained = score * 20;
    userXP += xpGained;

    const email = localStorage.getItem('spaceEmail');
    const nickname = localStorage.getItem('spaceName') || 'Explorer';
    const module = MODULES[currentModuleIndex];

    const root = document.getElementById('quiz-root');
    root.innerHTML = `
        <div class="result-screen" style="display:block">
            <h1>Module Complete!</h1>
            <div class="score-big">${score}/5</div>
            <p>You earned <span style="color:#00ff9d;">+${xpGained} XP</span></p>
            <div id="sync-status" style="font-size:10px; color:#666; margin-top:10px;">SYNCING WITH GALACTIC RECORDS...</div>
            <button class="nav-btn" onclick="window.resetToHome()" style="margin-top:20px; background:#d946ef; color:white; border:none;">Back to Academy</button>
        </div>
    `;

    // Persist Score to DB
    if (email) {
        try {
            await fetch('/api/quiz/score', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userEmail: email,
                    nickname,
                    module: module.id,
                    score,
                    xp: xpGained
                })
            });
            document.getElementById('sync-status').innerText = 'ACHIEVEMENT SYNCED SUCCESSFULLY 📡';
            document.getElementById('sync-status').style.color = '#00ff9d';
        } catch (e) {
            document.getElementById('sync-status').innerText = 'SYNC FAILED. CHECK TELEMETRY LINK.';
        }
    }
}

window.resetToHome = () => {
    // Re-find container and render home
    const container = document.getElementById('learn-viewport'); // Target the viewport, not panel-content
    if (container) {
        // We import renderHome logic again or just redraw the full module logic
        import('./quiz.js').then(m => m.init(container));
    }
};