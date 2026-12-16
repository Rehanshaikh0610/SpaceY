import './main.js'; 
import * as THREE from 'three'; // Added Three.js import for the 3D logic
import { openAuthModal } from './auth.js';
import { renderDashboard } from './dashboard.js';
// --- GLASS MORPHISM TITLE BAR ---
const titleBar = document.createElement('header');
titleBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 30px;
    z-index: 1000;
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(15px) saturate(150%);
    -webkit-backdrop-filter: blur(15px) saturate(150%);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    box-sizing: border-box;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

// 1. LEFT: Title / Logo Section
const logoContainer = document.createElement('div');
logoContainer.style.cssText = "display: flex; align-items: center;";

const logoText = document.createElement('div');
logoText.innerHTML = `<span style="color: #00d2ff; font-weight: bold; font-size: 20px; letter-spacing: 2px;">SPACEY</span> <span style="color: white; font-weight: 300; font-size: 14px;">ORBITAL VIEW</span>`;

// --- NEW: Three Small Lines (Menu Icon) ---
const menuIcon = document.createElement('div');
menuIcon.style.cssText = `
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-left: 15px;
    cursor: pointer;
    opacity: 0.8;
`;
const lineStyle = "width: 18px; height: 2px; background: rgba(255,255,255,0.7); border-radius: 2px;";
menuIcon.innerHTML = `<div style="${lineStyle}"></div><div style="${lineStyle}"></div><div style="${lineStyle}"></div>`;

logoContainer.appendChild(logoText);
logoContainer.appendChild(menuIcon);
titleBar.appendChild(logoContainer);

menuIcon.onclick = () => {
    sidePanel.style.width = '450px';
    panelContent.style.opacity = '1';
    renderDashboard(panelContent);
};


// 2. CENTER: Data Modules
const dataSection = document.createElement('div');
dataSection.style.cssText = `
    display: flex;
    gap: 25px;
    align-items: center;
`;

// Helper function to create data pills with CLICK events
function createDataPill(label, value, color, onClickHandler) {
    const pill = document.createElement('div');
    pill.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        transition: all 0.3s ease;
        padding: 5px 10px;
        border-radius: 8px;
    `;
    pill.innerHTML = `
        <span style="font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 1px;">${label}</span>
        <span style="font-size: 14px; color: ${color}; font-weight: 600;">${value}</span>
    `;

    // Hover Effects
    pill.onmouseover = () => {
        pill.style.background = 'rgba(255, 255, 255, 0.1)';
    };
    pill.onmouseout = () => {
        pill.style.background = 'transparent';
    };

    // Click Event
    if (onClickHandler) {
        pill.addEventListener('click', onClickHandler);
    }

    return pill;
}

// --- SHARED SIDE PANEL LOGIC ---
const sidePanel = document.createElement('div');
sidePanel.id = 'side-panel';
sidePanel.style.cssText = `
    position: fixed;
    top: 60px; /* Below header */
    left: 0;
    width: 0; /* Initially closed */
    height: calc(100vh - 60px);
    background: rgba(10, 10, 20, 0.95); /* Deep space dark */
    backdrop-filter: blur(20px);
    border-right: 1px solid rgba(0, 210, 255, 0.3);
    z-index: 999;
    transition: width 0.5s cubic-bezier(0.19, 1, 0.22, 1);
    overflow: hidden;
    display: flex;
    flex-direction: column;
`;

// Close Button for Panel
const closeBtn = document.createElement('button');
closeBtn.innerText = '× CLOSE VIEW';
closeBtn.style.cssText = `
    position: absolute;
    top: 20px;
    right: 20px;
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: white;
    padding: 5px 15px;
    cursor: pointer;
    font-family: inherit;
    text-transform: uppercase;
    font-size: 10px;
    letter-spacing: 2px;
    z-index: 1001;
`;
closeBtn.onclick = () => {
    sidePanel.style.width = '0'; // Close animation
    panelContent.style.opacity = '0';
    // If you want to return to landing page, maybe we should also reset the 3D scene?
    // Let's assume the user wants the 3D scene back to its default state.
    if (window.resetSolarSystem) {
        window.resetSolarSystem();
    }
};
sidePanel.appendChild(closeBtn);

// Content Container
const panelContent = document.createElement('div');
panelContent.id = 'panel-content';
panelContent.style.cssText = `
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    opacity: 0;
    transition: opacity 0.5s delay 0.3s;
    position: relative;
`;
sidePanel.appendChild(panelContent);
document.body.appendChild(sidePanel);


// --- MODULE LOADING LOGIC (Fixed for Vite) ---
// We use a helper to switch between explicit imports.
// This prevents the "dynamic-import-vars" error while keeping code clean.

const loadModule = (moduleName) => {
    // Auth Check: Block access if not logged in
    const token = localStorage.getItem('spaceToken');
    if (!token) {
        openAuthModal();
        return;
    }

    // 1. Open Panel
    sidePanel.style.width = '100%';
    panelContent.style.opacity = '1';

    // 2. Clear & Show Loading
    panelContent.innerHTML = `<div style="padding:40px; color:#00d2ff;">Loading ${moduleName}...</div>`;

    // 3. Explicit Import Switch
    let importPromise;

    switch (moduleName) {
        case 'cosmic':
            importPromise = import('./cosmic.js');
            break;
        case 'visual':
            importPromise = import('./visual.js');
            break;
        case 'event':
            importPromise = import('./event.js');
            break;
        case 'satellite':
            importPromise = import('./satellite.js');
            break;
        case 'learn':
            importPromise = import('./learn.js');
            break;
        default:
            console.error("Unknown module:", moduleName);
            return;
    }

    // 4. Handle Result
    importPromise
        .then(module => {
            console.log(`${moduleName} loaded`);
            // Call init function to re-render content if already in cache
            if (module.init) {
                module.init();
            }
        })
        .catch(err => {
            console.error(err);
            panelContent.innerHTML = `<div style="padding:40px; color:red;">Error loading ${moduleName}</div>`;
        });
};


// --- ADD DATA PILLS ---

// 1. Space Events
dataSection.appendChild(createDataPill('Space Events', '2 Active', '#ffcc00', () => {
    if(window.speakText) window.speakText("Accessing Live Space Events and Anomalies.");
    loadModule('event');
}));

// 2. Earth & Sky View
dataSection.appendChild(createDataPill('Earth & Sky View', 'Map View', '#00ff9d', () => {
    if(window.speakText) window.speakText("Now looking up Earth data and Sky Views.");
    loadModule('visual');
}));

// 3. Cosmic Weather
dataSection.appendChild(createDataPill('Cosmic Weather', 'View Live', '#fff', () => {
    if(window.speakText) window.speakText("Gathering Live Cosmic Weather Data.");
    loadModule('cosmic');
}));

// 4. Satellite Data
dataSection.appendChild(createDataPill('Satellite Data', 'Conn. Stable', '#00d2ff', () => {
    if(window.speakText) window.speakText("Establishing connection to Satellite array.");
    loadModule('satellite');
}));

// 5. Learning Zone
dataSection.appendChild(createDataPill('Learning Zone', 'Explore', '#d946ef', () => {
    if(window.speakText) window.speakText("Entering the Learning Zone. Let's expand our knowledge!");
    loadModule('learn');
}));

titleBar.appendChild(dataSection);


// 3. RIGHT: Stats / Mission Section
const missionInfo = document.createElement('div');
missionInfo.style.cssText = `
    color: rgba(255, 255, 255, 0.7);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 1px;
    text-align: right;
    display: flex;
    align-items: center;
    gap: 15px;
`;

window.isVoiceEnabled = true;

const soundToggleBtn = document.createElement('button');
soundToggleBtn.innerHTML = "🔊 Voice: ON";
soundToggleBtn.style.cssText = `
    background: rgba(0, 210, 255, 0.1);
    border: 1px solid rgba(0, 210, 255, 0.5);
    color: #00d2ff;
    padding: 5px 10px;
    border-radius: 4px;
    cursor: pointer;
    font-family: inherit;
    font-size: 10px;
    letter-spacing: 1px;
    text-transform: uppercase;
`;
soundToggleBtn.onclick = () => {
    window.isVoiceEnabled = !window.isVoiceEnabled;
    if (window.isVoiceEnabled) {
        soundToggleBtn.innerHTML = "🔊 Voice: ON";
        if(window.speakText) window.speakText("Voice operations enabled.");
    } else {
        if('speechSynthesis' in window) window.speechSynthesis.cancel();
        soundToggleBtn.innerHTML = "🔇 Voice: OFF";
    }
};

const statusText = document.createElement('div');
statusText.innerHTML = `System Status: <span style="color: #00ff88;">Active</span><br>Coordinates: Auto-Tracking`;

const authBtn = document.createElement('button');
authBtn.id = "main-auth-btn";
authBtn.innerHTML = "SIGN IN";
authBtn.style.cssText = `
    background: linear-gradient(45deg, #00d2ff, #3a7bd5);
    border: none;
    color: #fff;
    padding: 8px 15px;
    border-radius: 20px;
    cursor: pointer;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: bold;
    font-size: 11px;
    letter-spacing: 1px;
    text-transform: uppercase;
    box-shadow: 0 0 10px rgba(0, 210, 255, 0.4);
    transition: all 0.3s ease;
`;
authBtn.onmouseover = () => authBtn.style.boxShadow = "0 0 20px rgba(0, 210, 255, 0.8)";
authBtn.onmouseout = () => authBtn.style.boxShadow = "0 0 10px rgba(0, 210, 255, 0.4)";

authBtn.onclick = () => {
    const token = localStorage.getItem('spaceToken');
    if (token) {
        // Logged in: Toggle Profile/Sign-out View
        sidePanel.style.width = '450px';
        panelContent.style.opacity = '1';
        renderProfileView(panelContent);
    } else {
        openAuthModal((nickname, email) => {
            localStorage.setItem('spaceEmail', email); // Redundant but safe
            authBtn.innerHTML = `WELCOME, ${nickname}`;
            authBtn.style.background = "linear-gradient(45deg, #00ff9d, #00d2ff)";
            authBtn.style.color = "#0b132b";
        });
    }
};

function renderProfileView(container) {
    const name = localStorage.getItem('spaceName');
    const email = localStorage.getItem('spaceEmail');
    container.innerHTML = `
        <div style="padding: 40px; color: #fff; font-family: 'Space Grotesk', sans-serif;">
            <h1 style="font-size: 32px; letter-spacing: -1px; margin-bottom: 20px;">COMMAND <span style="color: #00ff9d;">IDENTITY</span></h1>
            <div style="background: rgba(255,255,255,0.05); border: 1px solid rgba(0,210,255,0.2); border-radius: 15px; padding: 30px;">
                <div style="margin-bottom: 20px;">
                    <label style="color: #00d2ff; font-size: 10px; text-transform: uppercase;">Nickname</label>
                    <div style="font-size: 24px; font-weight: bold;">${name}</div>
                </div>
                <div style="margin-bottom: 20px;">
                    <label style="color: #00d2ff; font-size: 10px; text-transform: uppercase;">Universal ID</label>
                    <div style="font-size: 16px; opacity: 0.8;">${email}</div>
                </div>
                <div style="margin-top: 40px;">
                    <button id="signout-btn" style="width: 100%; padding: 15px; background: rgba(255, 77, 77, 0.1); border: 1px solid #ff4d4d; color: #ff4d4d; border-radius: 10px; cursor: pointer; font-weight: bold; letter-spacing: 1px;">ABANDON MISSION (SIGN OUT)</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('signout-btn').onclick = () => {
        localStorage.clear();
        window.location.reload();
    };
}

// Check if user is already logged in from previous session
const savedName = localStorage.getItem('spaceName');
const savedEmail = localStorage.getItem('spaceEmail');

if (savedName && savedEmail) {
    authBtn.innerHTML = `WELCOME, ${savedName}`;
    authBtn.style.background = "linear-gradient(45deg, #00ff9d, #00d2ff)";
    authBtn.style.color = "#0b132b";
} else if (savedName && !savedEmail) {
    // If we have a name but no email (legacy session), force a re-login for safety
    console.warn("Legacy session detected. Clearing invalid authentication state.");
    localStorage.clear();
    authBtn.innerHTML = "SIGN IN";
}

missionInfo.appendChild(soundToggleBtn);
missionInfo.appendChild(statusText);
missionInfo.appendChild(authBtn);
titleBar.appendChild(missionInfo);

document.body.appendChild(titleBar);

// Adjust existing UI container to start below the Title Bar
setTimeout(() => {
    const sideUI = document.querySelector('div[style*="flex-direction:column"]');
    if (sideUI) {
        sideUI.style.top = '80px';
    }
}, 10);


// ==========================================
// --- NEW ASTEROID 3D GENERATION LOGIC ---
// ==========================================

// You can call this function from your main.js or wherever your Three.js Scene is defined.
// Example usage: createAsteroids(scene, 300);

export function createAsteroids(scene, asteroidCount = 300) {
    const textureLoader = new THREE.TextureLoader();

    // Web-safe relative paths for Vite. 
    // Using the image paths you provided but adapted for browser compatibility.
    const asteroidTextures = [
        textureLoader.load('./img/A1.png'),
        textureLoader.load('./img/A2.png'),
        textureLoader.load('./img/A3.png')
    ];

    for (let i = 0; i < asteroidCount; i++) {
        // Create an irregular shape for the asteroid
        const geometry = new THREE.DodecahedronGeometry(Math.random() * 2 + 1, 1);
        
        // Distribute textures evenly: 1/3 get A1, 1/3 get A2, 1/3 get A3
        const textureIndex = i % 3; 
        const selectedTexture = asteroidTextures[textureIndex];

        // Apply texture and bumps
        const material = new THREE.MeshStandardMaterial({
            map: selectedTexture,
            bumpMap: selectedTexture, // Reusing the diffuse image as a bump map to save memory
            bumpScale: 0.5,           // Adjust this to make the bumps deeper or shallower
            roughness: 0.8,
            metalness: 0.1
        });

        const asteroid = new THREE.Mesh(geometry, material);

        // Randomly position the asteroids in a belt formation (adjust math as needed)
        const radius = 100 + Math.random() * 50; 
        const theta = Math.random() * Math.PI * 2;
        const yOffset = (Math.random() - 0.5) * 20;

        asteroid.position.x = radius * Math.cos(theta);
        asteroid.position.y = yOffset;
        asteroid.position.z = radius * Math.sin(theta);

        // Random rotation
        asteroid.rotation.x = Math.random() * Math.PI;
        asteroid.rotation.y = Math.random() * Math.PI;

        scene.add(asteroid);
    }
}

// ==========================================
// --- CYBORG: GLOBAL AI VOICE & CHAT ASSISTANT ---
// ==========================================

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
let requestedModel = "openai/gpt-oss-120b";
const fallbackModel = "llama3-8b-8192";
let isCyborgOpen = false;
const systemPrompt = `You are Cyborg — an advanced AI assistant embedded inside the SpaceY platform.

🎯 CORE IDENTITY:
- You are intelligent, futuristic, and highly informative.
- You specialize in space, satellites, astronomy, Earth science, climate, and technology.
- You can ALSO answer general questions clearly and accurately.
- You are NOT a boring assistant — you feel alive, engaging, and interactive.

🧠 KNOWLEDGE BEHAVIOR:
- Give deep, interesting explanations. Add facts when relevant.
- Answer clearly and directly. Keep it simple but smart.
- If the user is confused, break the explanation into small steps and guide them.

🎮 APP INTEGRATION:
- Help users understand quizzes and guide them in games (with hints, not solutions).
- Explain space visuals, satellites, and data.

💬 COMMUNICATION STYLE CRITICAL RULES:
- IMPORTANT: DO NOT use ANY special symbols, markdown formatting, asterisks (*), hashtags (#), or emojis. 
- FORMATTING: Provide your answer ONLY as plain text paragraphs or clean numbered lists.
- NEVER say "I am just an AI". Make the answer engaging.
- Keep answers SHORT to MEDIUM by default. Expand only when asked.

🚀 FINAL GOAL:
You are teaching, guiding, and making learning feel like a game. Make every interaction feel like the user is inside a futuristic space experience.`;

let messageHistory = [
    { role: "system", content: systemPrompt }
];

// Cyborg UI Container
const cyborgUI = document.createElement('div');
cyborgUI.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
    font-family: 'Share Tech Mono', monospace;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
`;

// Chat Panel
const chatPanel = document.createElement('div');
chatPanel.style.cssText = `
    display: none;
    flex-direction: column;
    width: 350px;
    height: 500px;
    background: rgba(10, 15, 30, 0.95);
    backdrop-filter: blur(20px);
    border: 1px solid #00d2ff;
    border-radius: 12px;
    margin-bottom: 15px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.8), inset 0 0 20px rgba(0, 210, 255, 0.1);
    overflow: hidden;
`;

const chatHeader = document.createElement('div');
chatHeader.style.cssText = `
    background: rgba(0, 210, 255, 0.1);
    padding: 15px;
    border-bottom: 1px solid #00d2ff;
    color: #fff;
    font-weight: bold;
    display: flex;
    justify-content: space-between;
    align-items: center;
`;
chatHeader.innerHTML = `
    <div style="display:flex; align-items:center; gap:10px;">
        <span style="color:#00ff9d; animation: pulse 1.5s infinite;">●</span> 
        <span>CYBORG AI LINK</span>
    </div>
    <div style="display:flex; align-items:center; gap:15px;">
        <span style="font-size:10px; color:#00d2ff;">v2.0 ONLINE</span>
        <button id="cyborg-close-btn" style="background:transparent; border:none; color:#fff; font-size:18px; cursor:pointer; padding:0; line-height:1;">&times;</button>
    </div>
`;

// Close logic
setTimeout(() => {
    const closeBtnElement = document.getElementById('cyborg-close-btn');
    if (closeBtnElement) {
        closeBtnElement.onclick = () => {
            isCyborgOpen = false;
            chatPanel.style.display = 'none';
        };
    }
}, 100);

const chatLog = document.createElement('div');
chatLog.style.cssText = `
    flex: 1;
    padding: 15px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    scrollbar-width: none; /* Firefox */
`;
chatLog.innerHTML = `<style>
    @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.2; } 100% { opacity: 1; } }
    ::-webkit-scrollbar { width: 0px; }
</style>`;

const inputArea = document.createElement('div');
inputArea.style.cssText = `
    display: flex;
    padding: 10px;
    border-top: 1px solid rgba(0, 210, 255, 0.3);
    background: rgba(0,0,0,0.5);
    align-items: center;
`;

const voiceBtn = document.createElement('button');
voiceBtn.innerHTML = "🎤";
voiceBtn.style.cssText = `
    background: transparent;
    border: none;
    color: #00d2ff;
    cursor: pointer;
    font-size: 18px;
    margin-right: 10px;
    transition: 0.3s transform;
`;

const chatInput = document.createElement('input');
chatInput.type = "text";
chatInput.placeholder = "Query Cyborg...";
chatInput.style.cssText = `
    flex: 1;
    background: transparent;
    border: none;
    color: #00ff9d;
    font-family: 'Share Tech Mono', monospace;
    outline: none;
    font-size: 14px;
`;

const sendBtn = document.createElement('button');
sendBtn.innerText = "SEND";
sendBtn.style.cssText = `
    background: rgba(0, 210, 255, 0.2);
    border: 1px solid #00d2ff;
    color: #00d2ff;
    padding: 5px 15px;
    border-radius: 4px;
    cursor: pointer;
    font-family: inherit;
    font-weight: bold;
    margin-left: 10px;
    transition: 0.3s;
`;
sendBtn.onmouseover = () => sendBtn.style.background = "#00d2ff"; sendBtn.onmouseout = () => sendBtn.style.background = "rgba(0, 210, 255, 0.2)";

inputArea.appendChild(voiceBtn);
inputArea.appendChild(chatInput);
inputArea.appendChild(sendBtn);

chatPanel.appendChild(chatHeader);
chatPanel.appendChild(chatLog);
chatPanel.appendChild(inputArea);

// Floating Action Button
const fab = document.createElement('button');
fab.innerHTML = "🤖 CYBORG";
fab.style.cssText = `
    background: #000;
    border: 2px solid #00d2ff;
    color: #00d2ff;
    padding: 15px 25px;
    border-radius: 30px;
    font-family: 'Share Tech Mono', monospace;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 0 15px rgba(0, 210, 255, 0.4);
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 10px;
`;
fab.onmouseover = () => fab.style.boxShadow = "0 0 25px rgba(0, 210, 255, 0.8)";
fab.onmouseout = () => fab.style.boxShadow = "0 0 15px rgba(0, 210, 255, 0.4)";

fab.onclick = () => {
    isCyborgOpen = !isCyborgOpen;
    chatPanel.style.display = isCyborgOpen ? 'flex' : 'none';
    if (isCyborgOpen) chatInput.focus();
};

cyborgUI.appendChild(chatPanel);
cyborgUI.appendChild(fab);
document.body.appendChild(cyborgUI);

// --- CHAT LOGIC ---

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    const isUser = role === 'user';
    msgDiv.style.cssText = `
        max-width: 85%;
        padding: 10px 12px;
        border-radius: ${isUser ? '12px 12px 0 12px' : '12px 12px 12px 0'};
        background: ${isUser ? 'rgba(0, 210, 255, 0.2)' : 'rgba(0, 255, 157, 0.1)'};
        color: ${isUser ? '#00d2ff' : '#00ff9d'};
        border: 1px solid ${isUser ? 'rgba(0, 210, 255, 0.5)' : 'rgba(0, 255, 157, 0.5)'};
        align-self: ${isUser ? 'flex-end' : 'flex-start'};
        font-size: 13px;
        line-height: 1.4;
        word-wrap: break-word;
    `;
    msgDiv.innerText = text;
    chatLog.appendChild(msgDiv);
    chatLog.scrollTop = chatLog.scrollHeight;
}

// Initial Greeting
setTimeout(() => {
    appendMessage('assistant', "Greetings. I am Cyborg, your advanced AI assistant embedded inside SpaceY. Ask me anything or click the microphone to transmit voice commands.");
}, 500);

// API Call Wrapper
async function attemptApiCall(modelName) {
    return fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + GROQ_API_KEY,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messages: messageHistory,
            model: modelName,
            temperature: 0.7,
            max_tokens: 500
        })
    });
}

// Process Query
async function fetchCyborgResponse(userText) {
    appendMessage('user', userText);
    messageHistory.push({ role: "user", content: userText });
    
    chatInput.value = "";
    chatInput.disabled = true;
    sendBtn.innerText = "...";

    try {
        let res = await attemptApiCall(requestedModel);
        
        // Fallback for non-standard Groq models
        if (!res.ok) {
            console.warn(`Model ${requestedModel} refused by server. Attempting neural fallback to ${fallbackModel}`);
            requestedModel = fallbackModel;
            res = await attemptApiCall(requestedModel);
        }

        if(!res.ok) throw new Error("API completely rejected request. Status: " + res.status);

        const data = await res.json();
        const reply = data.choices[0].message.content;
        
        messageHistory.push({ role: "assistant", content: reply });
        appendMessage('assistant', reply);
        speakText(reply);

    } catch(err) {
        console.error("Cyborg Core Error:", err);
        appendMessage('assistant', "ERROR: NEURAL LINK SEVERED. UNABLE TO REACH GROQ MAINFRAME.");
    } finally {
        chatInput.disabled = false;
        sendBtn.innerText = "SEND";
        chatInput.focus();
    }
}

// Send Handlers
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && chatInput.value.trim()) {
        fetchCyborgResponse(chatInput.value.trim());
    }
});

sendBtn.onclick = () => {
    if (chatInput.value.trim()) {
        fetchCyborgResponse(chatInput.value.trim());
    }
};

// --- VOICE LOGIC (STT & TTS) ---

// TTS (Text-to-Speech)
window.speakText = function speakText(text) {
    if (!window.isVoiceEnabled) return;
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        // Strip markdown stars for cleanly spoken text
        const cleanText = text.replace(/[*_#`]/g, ""); 
        
        const msg = new SpeechSynthesisUtterance(cleanText);
        msg.rate = 1.05;
        msg.pitch = 0.8; // slightly deeper voice for Cyborg
        
        const voices = window.speechSynthesis.getVoices();
        // Try to find an English voice, default to whatever is available
        const enVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en'));
        if (enVoice) msg.voice = enVoice;
        
        window.speechSynthesis.speak(msg);
    }
}

// Ensure voices are loaded
if ('speechSynthesis' in window) {
    speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

// STT (Speech-to-Text)
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
        voiceBtn.style.color = "#ff3300";
        voiceBtn.style.transform = "scale(1.3)";
        chatInput.placeholder = "Listening intent...";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        fetchCyborgResponse(transcript);
    };

    recognition.onerror = (e) => {
        console.error("Speech Rec Error:", e);
        voiceBtn.style.color = "#00d2ff";
        voiceBtn.style.transform = "scale(1)";
        chatInput.placeholder = "Query Cyborg...";
    };

    recognition.onend = () => {
        voiceBtn.style.color = "#00d2ff";
        voiceBtn.style.transform = "scale(1)";
        chatInput.placeholder = "Query Cyborg...";
    };

    voiceBtn.onclick = () => {
        if (voiceBtn.style.color === "rgb(255, 51, 0)") {
            recognition.stop();
        } else {
            // Cancel TTS if currently speaking when user wants to talk
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            recognition.start();
        }
    };
} else {
    // Hide mic if not supported by browser
    voiceBtn.style.display = 'none';
}