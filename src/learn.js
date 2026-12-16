/* =========================================================
   learn.js
   The Learning Zone Hub
   Manages tabs between Infographics, Quizzes, and Games
   ========================================================= */

const STATE = {
    activeTab: 'infograph' // 'infograph' | 'quiz' | 'game'
};

// --- STYLES ---
function injectStyles() {
    const styleId = "learn-hub-styles";
    if (document.getElementById(styleId)) return;

    const css = `
        .learn-container {
            height: 100%;
            display: flex;
            flex-direction: column;
            color: white;
            font-family: 'Segoe UI', sans-serif;
            overflow: hidden;
        }

        .learn-nav {
            display: flex;
            justify-content: center;
            gap: 20px;
            padding: 20px 0;
            border-bottom: 1px solid rgba(255,255,255,0.1);
            background: rgba(0,0,0,0.3);
        }

        .nav-btn {
            background: transparent;
            border: 1px solid rgba(255,255,255,0.2);
            color: #aaa;
            padding: 10px 30px;
            border-radius: 30px;
            cursor: pointer;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 2px;
            transition: all 0.3s ease;
        }

        .nav-btn.active, .nav-btn:hover {
            background: rgba(217, 70, 239, 0.2); /* Pink/Purple tint */
            border-color: #d946ef;
            color: white;
            box-shadow: 0 0 15px rgba(217, 70, 239, 0.4);
        }

        #learn-viewport {
            flex: 1;
            overflow: hidden; /* Modules handle their own scroll */
            position: relative;
        }
    `;
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = css;
    document.head.appendChild(style);
}

// --- TAB SWITCHING ---
function switchTab(tab) {
    STATE.activeTab = tab;
    
    // Update Buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // Voice Feedback
    if (window.speakText && window.isVoiceEnabled) {
        if (tab === 'infograph') window.speakText('Opening Visual Library.');
        if (tab === 'quiz') window.speakText('Initializing Cosmic Academy.');
        if (tab === 'game') window.speakText('Loading Simulation Deck.');
    }

    // Load Content
    const viewport = document.getElementById('learn-viewport');
    viewport.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height:100%; color:#d946ef;">Loading ${tab}...</div>`;

    // Dynamically import the requested module
    if (tab === 'infograph') {
        import('./infograph.js').then(m => m.init(viewport)).catch(err => console.error("Error loading infograph.js:", err));
    } else if (tab === 'quiz') {
        import('./quiz.js').then(m => m.init(viewport)).catch(err => console.error("Error loading quiz.js:", err));
    } else if (tab === 'game') {
        import('./game.js').then(m => m.init(viewport)).catch(err => console.error("Error loading game.js:", err));
    }
}

// --- INITIALIZATION ---
export function init() {
    const container = document.getElementById('panel-content');
    if (!container) return;

    injectStyles();

    container.innerHTML = `
        <div class="learn-container">
            <div class="learn-nav">
                <button class="nav-btn active" data-tab="infograph" onclick="window.handleLearnTab('infograph')">Visual Library</button>
                <button class="nav-btn" data-tab="quiz" onclick="window.handleLearnTab('quiz')">Cosmic Academy</button>
                <!-- New Game Tab Added Here -->
                <button class="nav-btn" data-tab="game" onclick="window.handleLearnTab('game')">Simulation Deck</button>
            </div>
            <div id="learn-viewport"></div>
        </div>
    `;

    // Global handler for HTML onclick
    window.handleLearnTab = switchTab;

    // Load default tab
    switchTab('infograph');
}

// Auto-run if imported dynamically
init();