/* =========================================================
   game.js (SUPER DYNAMIC EDITION) 🌟💥
   Next-Level Arcade Engine & 5 Mini-Games (Pure Vanilla JS)
   ========================================================= */

let curAnim = null;
let isPlaying = false;
let curGame = '';
let canvas, ctx;
let rect;
let w, h;
let particles = [];
let shakeFactor = 0;

// Persistent High Scores
const scores = JSON.parse(localStorage.getItem('spacey_scores')) || {
    satellite: 0, climate: 0, farmer: 0, disaster: 0, pollution: 0
};

const saveScore = (game, sc) => {
    if (sc > (scores[game] || 0)) {
        scores[game] = sc;
        localStorage.setItem('spacey_scores', JSON.stringify(scores));
    }
};

// --- CSS STYLING ---
const injectStyles = () => {
    if (document.getElementById("game-dyn-styles")) return;
    const style = document.createElement('style');
    style.id = "game-dyn-styles";
    style.innerHTML = `
        .arcade-container { width: 100%; height: 100vh; font-family: 'Segoe UI', system-ui, sans-serif; background: radial-gradient(circle at 50% 50%, #020617, #000); color: #fff; overflow-y: auto; padding: 40px; box-sizing: border-box; }
        .arcade-header { text-align: center; margin-bottom: 50px; }
        .arcade-header h1 { font-size: 50px; color: #fff; text-transform: uppercase; letter-spacing: 8px; margin: 0; text-shadow: 0 0 20px rgba(0,210,255,0.7); }
        .arcade-header p { color: #38bdf8; letter-spacing: 4px; font-weight: bold; margin-top: 10px; }
        .game-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 25px; max-width: 1200px; margin: 0 auto; }
        .card { background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(10px); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 16px; padding: 30px; text-align: center; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); position: relative; overflow: hidden; }
        .card:hover { transform: translateY(-8px); border-color: #38bdf8; box-shadow: 0 15px 30px rgba(0, 210, 255, 0.15); }
        .c-icon { font-size: 50px; margin-bottom: 15px; filter: drop-shadow(0 0 10px rgba(255,255,255,0.2)); }
        .c-title { font-size: 24px; font-weight: 900; margin-bottom: 10px; color: #f8fafc; }
        .c-desc { font-size: 14px; color: #94a3b8; margin-bottom: 20px; line-height: 1.5; }
        .c-score { display: inline-block; color: #38bdf8; font-weight: bold; border: 1px solid #38bdf8; padding: 6px 15px; border-radius: 20px; font-size: 13px; background: rgba(56, 189, 248, 0.1); }
        #sim-wrapper { position: fixed; inset: 0; display: none; background: #000; z-index: 100; cursor: crosshair; }
        canvas { display: block; width: 100%; height: 100%; }
        #hud { position: absolute; top: 30px; left: 30px; pointer-events: none; z-index: 110; font-family: monospace; }
        .val { font-size: 40px; color: #4ade80; font-weight: 900; text-shadow: 0 0 10px rgba(74, 222, 128, 0.5); }
        .lbl { font-size: 14px; color: #94a3b8; letter-spacing: 2px; margin-bottom: -5px; }
        .btn-panic { position: absolute; top: 30px; right: 30px; background: rgba(15, 23, 42, 0.8); backdrop-filter: blur(5px); color: #ef4444; border: 2px solid #ef4444; padding: 12px 25px; border-radius: 8px; cursor: pointer; z-index: 110; font-weight: bold; letter-spacing: 2px; transition: 0.2s; }
        .btn-panic:hover { background: #ef4444; color: #000; box-shadow: 0 0 20px rgba(239, 68, 68, 0.5); }
        #go-screen { position: absolute; inset: 0; background: rgba(2, 6, 23, 0.9); backdrop-filter: blur(10px); display: none; flex-direction: column; justify-content: center; align-items: center; z-index: 120; }
        .go-title { font-size: 60px; color: #ef4444; margin-bottom: 15px; font-weight: 900; letter-spacing: 5px; text-shadow: 0 0 30px rgba(239, 68, 68, 0.6); }
        .btn-sci { padding: 15px 40px; margin: 10px; cursor: pointer; background: transparent; border: 2px solid #38bdf8; color: #38bdf8; font-weight: bold; font-size: 16px; border-radius: 8px; transition: 0.2s; letter-spacing: 2px; }
        .btn-sci:hover { background: #38bdf8; color: #000; box-shadow: 0 0 20px rgba(56, 189, 248, 0.5); }
    `;
    document.head.appendChild(style);
};

// --- RENDER MENU ---
const renderMenu = (container) => {
    container.innerHTML = `
        <div class="arcade-container" id="arc-menu">
            <div class="arcade-header">
                <h1>HOLO-DECK</h1>
                <p>SELECT SIMULATION PROTOCOL</p>
            </div>
            <div class="game-grid">
                <div class="card" onclick="window.launch('satellite')"><div class="c-icon">🚀</div><div class="c-title">Orbital Rescue</div><div class="c-desc">Dynamic physics simulation. Navigate high-speed debris.</div><div class="c-score">RECORD: ${scores.satellite}</div></div>
                <div class="card" onclick="window.launch('climate')"><div class="c-icon">🌍</div><div class="c-title">Climate Core</div><div class="c-desc">Intercept carbon meteors before atmospheric ignition.</div><div class="c-score">RECORD: ${scores.climate}</div></div>
                <div class="card" onclick="window.launch('farmer')"><div class="c-icon">🌾</div><div class="c-title">Smart Farmer</div><div class="c-desc">Grid-based resource synthesis. Balance moisture & nutrients.</div><div class="c-score">RECORD: ${scores.farmer}</div></div>
                <div class="card" onclick="window.launch('disaster')"><div class="c-icon">🌊</div><div class="c-title">Disaster Matrix</div><div class="c-desc">Tactical radar response. Deploy countermeasures to seismic events.</div><div class="c-score">RECORD: ${scores.disaster}</div></div>
                <div class="card" onclick="window.launch('pollution')"><div class="c-icon">🌫️</div><div class="c-title">Aero-Purifier</div><div class="c-desc">Kinetic drone operation. Absorb toxic particulate clouds.</div><div class="c-score">RECORD: ${scores.pollution}</div></div>
            </div>
        </div>
        <div id="sim-wrapper">
            <button class="btn-panic" onclick="window._abort()">ABORT</button>
            <div id="hud">
                <div class="lbl">SCORE</div>
                <div class="val" id="h-v1">0</div>
                <div class="lbl" style="margin-top: 15px;">INTEGRITY</div>
                <div class="val" id="h-v2" style="color:#ef4444;">100%</div>
            </div>
            <div id="cnv-mount"></div>
            <div id="go-screen">
                <div class="go-title">SYSTEM FAILURE</div>
                <div id="fs" style="font-size: 30px; color: #fff; margin-bottom: 10px; font-family: monospace;">FINAL SCORE: 0</div>
                <div id="bs" style="color: #4ade80; font-size: 20px; font-family: monospace; margin-bottom: 40px;">RECORD: 0</div>
                <div>
                    <button class="btn-sci" onclick="window.launch(window.curGame)">REBOOT</button>
                    <button class="btn-sci" style="border-color:#64748b; color:#94a3b8;" onclick="window._abort()">MENU</button>
                </div>
            </div>
        </div>
    `;
};

// --- ENGINE CORE ---
const initCnv = () => {
    const m = document.getElementById('cnv-mount');
    m.innerHTML = '<canvas id="gm-cnv"></canvas>';
    canvas = document.getElementById('gm-cnv');
    ctx = canvas.getContext('2d', { alpha: false });
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    rect = canvas.getBoundingClientRect();
    particles = [];
    shakeFactor = 0;
};

const setHUD = (v1, v2) => {
    document.getElementById('h-v1').innerText = v1;
    document.getElementById('h-v2').innerText = v2;
};

const gOver = (s) => {
    isPlaying = false;
    cancelAnimationFrame(curAnim);
    saveScore(curGame, s);
    document.getElementById('go-screen').style.display = 'flex';
    document.getElementById('fs').innerText = `FINAL SCORE: ${s}`;
    document.getElementById('bs').innerText = `DATA RECORD: ${scores[curGame]}`;
    shakeFactor = 50; 
};

// --- VFX SYSTEM ---
const spawnExt = (x, y, color, cnt, spd) => {
    for(let i=0; i<cnt; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = Math.random() * spd;
        particles.push({
            x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v,
            life: 1, shrink: 0.94 + Math.random()*0.04,
            color, size: Math.random()*5+2
        });
    }
};

const tickP = () => {
    ctx.globalCompositeOperation = 'lighter';
    for(let i=particles.length-1; i>=0; i--) {
        let p = particles[i];
        p.x += p.vx; p.y += p.vy;
        p.life *= p.shrink;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2); ctx.fill();
        if(p.life < 0.05) particles.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
};

const doShake = () => {
    ctx.save();
    if (shakeFactor > 0.5) {
        ctx.translate((Math.random()-0.5)*shakeFactor, (Math.random()-0.5)*shakeFactor);
        shakeFactor *= 0.9;
    }
};

// ===================================
// GAME 1: SATELLITE (Glowing Trails)
// ===================================
const g_sat = () => {
    initCnv();
    let s=0, hp=100, tick=0;
    const sat = { x: w/4, y: h/2, tx: w/4, ty: h/2, angle: 0 };
    const deb=[], stars=[], trails=[];

    for(let i=0; i<150; i++) stars.push({ x: Math.random()*w, y: Math.random()*h, s: Math.random()*2.5, z: Math.random()*3+0.5 });
    canvas.onmousemove = e => { sat.tx = e.clientX-rect.left; sat.ty = e.clientY-rect.top; };

    const loop = () => {
        if(!isPlaying) return;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.3)'; // Motion blur trailing
        ctx.fillRect(0,0,w,h);
        doShake(); tick++;
        if(tick%5===0) s++; setHUD(s, `${Math.floor(hp)}%`);
        
        // Parallax Stars
        ctx.fillStyle = '#fff';
        stars.forEach(st => {
            st.x -= st.z * (1 + s/3000);
            if(st.x < 0) { st.x = w; st.y = Math.random()*h; }
            ctx.globalAlpha = 0.3 + Math.sin(tick*0.05 + st.x)*0.5;
            ctx.fillRect(st.x, st.y, st.s, st.s);
        });
        ctx.globalAlpha = 1;

        // Physics & Steering
        const dx = sat.tx - sat.x; const dy = sat.ty - sat.y;
        sat.angle = Math.atan2(dy, dx);
        sat.x += dx * 0.1; sat.y += dy * 0.1;

        // Glowing Trail
        trails.push({x: sat.x, y: sat.y, a: 1});
        if(trails.length > 40) trails.shift();
        trails.forEach(t => {
            t.a -= 0.025;
            if(t.a > 0) {
                ctx.fillStyle = `rgba(56, 189, 248, ${t.a})`;
                ctx.beginPath(); ctx.arc(t.x, t.y, 3, 0, Math.PI*2); ctx.fill();
            }
        });

        // Thruster Particles
        if(Math.hypot(dx, dy) > 10) {
            spawnExt(sat.x - Math.cos(sat.angle)*15, sat.y - Math.sin(sat.angle)*15, '#0ea5e9', 2, 4);
        }

        // Draw Sat
        ctx.save(); ctx.translate(sat.x, sat.y); ctx.rotate(sat.angle + Math.PI/2);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-5, -12, 10, 24);
        ctx.fillStyle = '#0284c7'; ctx.fillRect(-22, -6, 15, 12); ctx.fillRect(7, -6, 15, 12);
        ctx.restore();

        // Debris Spawn
        if(tick % Math.max(8, 30 - Math.floor(s/100)) === 0) {
            deb.push({ x: w+50, y: Math.random()*h, r: Math.random()*15+5, vx: Math.random()*8+4+(s/150), rot: 0, vrot: Math.random()*0.1-0.05, type: Math.random()>0.8?'flare':'rock' });
        }

        // Debris Physics
        for(let i=deb.length-1; i>=0; i--) {
            let d = deb[i]; d.x -= d.vx; d.rot += d.vrot;
            ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot);
            if(d.type === 'flare') {
                ctx.beginPath(); ctx.arc(0,0, d.r, 0, Math.PI*2); ctx.fillStyle = '#fb923c'; ctx.fill();
                ctx.shadowBlur = 20; ctx.shadowColor = '#ea580c'; ctx.fill(); ctx.shadowBlur = 0;
            } else {
                ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth=2;
                ctx.beginPath();
                for(let j=0; j<6; j++) { const a=(j/6)*Math.PI*2; const r=d.r*(0.8+Math.sin(j*3)*0.2); j===0?ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r):ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); }
                ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            ctx.restore();

            if(Math.hypot(sat.x-d.x, sat.y-d.y) < d.r+15) {
                hp -= 25; shakeFactor += 25; spawnExt(sat.x, sat.y, d.type==='flare'?'#fb923c':'#ef4444', 40, 10);
                deb.splice(i,1);
                if(hp<=0) gOver(s);
            } else if(d.x < -50) deb.splice(i,1);
        }
        tickP(); ctx.restore(); curAnim = requestAnimationFrame(loop);
    }; loop();
};

// ===================================
// GAME 2: CLIMATE (Heat Shockwaves)
// ===================================
const g_clim = () => {
    initCnv();
    let s=0, t=15, tick=0, shks=[];
    const em=[];
    
    canvas.onmousedown = e => {
        const mx = e.clientX-rect.left, my = e.clientY-rect.top;
        for(let i=em.length-1; i>=0; i--) {
            let m = em[i];
            if(Math.hypot(m.x-mx, m.y-my) < m.r*1.5 + 30) {
                spawnExt(m.x, m.y, '#4ade80', 25, 10);
                shks.push({x:m.x, y:m.y, r:0, o:1});
                em.splice(i,1); s+=50; t=Math.max(13, t-0.3); shakeFactor+=5;
            }
        }
    };

    const loop = () => {
        if(!isPlaying) return;
        ctx.fillStyle = '#020617'; ctx.fillRect(0,0,w,h);
        doShake(); tick++; setHUD(s, `${t.toFixed(1)}°C`);

        // Draw Earth glow
        const earthColor = t>25?'#ef4444':(t>18?'#f59e0b':'#38bdf8');
        const earthG = ctx.createRadialGradient(w/2, h+400, 480, w/2, h+400, 550);
        earthG.addColorStop(0, '#0f172a'); earthG.addColorStop(1, earthColor);
        ctx.beginPath(); ctx.arc(w/2, h+400, 500, 0, Math.PI*2); ctx.fillStyle = earthG; ctx.fill();

        // Shockwaves
        for(let i=shks.length-1; i>=0; i--) {
            let k = shks[i]; k.r += 12; k.o -= 0.04;
            ctx.strokeStyle = `rgba(74, 222, 128, ${k.o})`; ctx.lineWidth=3;
            ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, Math.PI*2); ctx.stroke();
            if(k.o<=0) shks.splice(i,1);
        }

        if(tick % Math.max(15, 50 - Math.floor(s/300)) === 0) {
            em.push({ x: Math.random()*w, y: -50, r: Math.random()*15+15, vy: Math.random()*4+2 + (s/800) });
        }

        for(let i=em.length-1; i>=0; i--) {
            let m = em[i]; m.y += m.vy;
            particles.push({x: m.x+(Math.random()-0.5)*m.r, y: m.y-m.r, vx: (Math.random()-0.5), vy: -Math.random()*3, life:1, shrink:0.9, color:'#f97316', size: m.r/2});
            
            ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth=3;
            ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI*2); ctx.fill(); ctx.stroke();
            
            if(m.y > h-100) {
                t += 2; shakeFactor += 20; spawnExt(m.x, m.y, '#ef4444', 50, 15);
                em.splice(i,1);
            }
        }
        tickP(); ctx.restore();
        if(t>=35) { document.getElementById('h-v2').innerText="CRITICAL"; gOver(s); }
        else curAnim = requestAnimationFrame(loop);
    }; loop();
};

// ===================================
// GAME 3: FARMER (Canvas Grid)
// ===================================
const g_farm = () => {
    initCnv();
    let s=0, tick=0, scanTimer=0;
    const cols=6, rows=4;
    const cw = Math.min(120, w/cols), ch = Math.min(120, h/rows);
    const ox = (w - cw*cols)/2, oy = (h - ch*rows)/2;
    const g=[];
    for(let i=0; i<cols; i++) for(let j=0; j<rows; j++) { g.push({ x: ox+i*cw, y: oy+j*ch, w: cw, h: ch, m: 50, n: 50, pop:0, dead: false }); }

    canvas.onmousedown = e => {
        const mx = e.clientX-rect.left, my = e.clientY-rect.top;
        let hit = false;
        g.forEach(c => {
            if(mx>c.x && mx<c.x+c.w && my>c.y && my<c.y+c.h && !c.dead) {
                c.m = Math.min(100, c.m+40); c.n = Math.min(100, c.n+20); c.pop=10; shakeFactor+=2; hit=true;
                spawnExt(mx, my, '#38bdf8', 15, 6); 
            }
        });
        if(!hit && scanTimer <= 0) scanTimer = 60; // Drone scan click outside
    };

    const loop = () => {
        if(!isPlaying) return;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(0,0,w,h);
        doShake(); tick++; if(scanTimer>0) scanTimer--;
        
        let alive = 0;
        g.forEach(c => {
            if(!c.dead) {
                alive++;
                c.m -= 0.15 + (s*0.005); c.n -= 0.05;
                if(c.m<=0 || c.m>100 || c.n<=0) { c.dead=true; spawnExt(c.x+c.w/2, c.y+c.h/2, '#ef4444', 30, 8); shakeFactor+=8; }
                else if(c.m>30 && c.m<80 && c.n>30) {
                    if(Math.random()<0.05) spawnExt(c.x+c.w/2, c.y+c.h/2, '#4ade80', 2, 3);
                    if(tick%30===0) s+=5;
                }
                if(c.pop>0) c.pop-=1;
            }

            // Draw Tile
            let p = 15 - c.pop;
            ctx.fillStyle = c.dead ? '#1e1b4b' : `hsl(${100 + (c.m-50)}, 60%, 20%)`;
            ctx.fillRect(c.x+p, c.y+p, c.w-p*2, c.h-p*2);
            ctx.strokeStyle = c.dead ? '#4c1d95' : (scanTimer>0 ? '#38bdf8' : 'rgba(74, 222, 128, 0.2)'); 
            ctx.lineWidth=2; ctx.strokeRect(c.x+p, c.y+p, c.w-p*2, c.h-p*2);

            if(!c.dead) {
                ctx.fillStyle = '#38bdf8'; ctx.fillRect(c.x+20, c.y+c.h-25, (c.w-40)*(c.m/100), 5); // Water
                ctx.fillStyle = '#facc15'; ctx.fillRect(c.x+20, c.y+c.h-15, (c.w-40)*(c.n/100), 5); // Nutrients
                
                if(scanTimer > 0) {
                    ctx.fillStyle = '#fff'; ctx.font="12px monospace"; ctx.textAlign="center";
                    ctx.fillText(`H2O:${Math.floor(c.m)}`, c.x+c.w/2, c.y+c.h/2);
                }
            } else {
                ctx.fillStyle = '#ef4444'; ctx.font="24px monospace"; ctx.textAlign="center";
                ctx.fillText("X", c.x+c.w/2, c.y+c.h/2+8);
            }
        });

        setHUD(s, `${alive}/${cols*rows} BIO`);
        tickP(); ctx.restore();
        if(alive===0) gOver(s); else curAnim = requestAnimationFrame(loop);
    }; loop();
};

// ===================================
// GAME 4: DISASTER (Radar Sweep)
// ===================================
const g_dis = () => {
    initCnv();
    let s=0, hp=100, tick=0;
    const d=[];
    
    canvas.onmousedown = e => {
        const mx = e.clientX-rect.left, my = e.clientY-rect.top;
        for(let i=d.length-1; i>=0; i--) {
            let n = d[i];
            if(Math.hypot(n.x-mx, n.y-my) < n.r + 25) {
                s+=150; spawnExt(n.x, n.y, '#38bdf8', 40, 15);
                shakeFactor+=10; d.splice(i,1);
            }
        }
    };

    const loop = () => {
        if(!isPlaying) return;
        ctx.fillStyle = '#020617'; ctx.fillRect(0,0,w,h); 
        
        // HQ Radar Sweep
        const sweepAngle = (tick * 0.02) % (Math.PI * 2);
        ctx.save(); ctx.translate(w/2, h/2);
        ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0, Math.max(w,h), sweepAngle, sweepAngle+0.3);
        const sweepGrad = ctx.createRadialGradient(0,0,0, 0,0,Math.max(w,h));
        sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.3)'); sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = sweepGrad; ctx.fill();
        ctx.restore();

        // Grid lines
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)'; ctx.lineWidth=1;
        for(let x=0; x<w; x+=60) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
        for(let y=0; y<h; y+=60) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

        doShake(); tick++; setHUD(s, `${Math.floor(hp)}%`);

        if(tick % Math.max(25, 70 - Math.floor(s/400)) === 0) {
            d.push({ x: 100+Math.random()*(w-200), y: 100+Math.random()*(h-200), r: 5, m: 120 });
            spawnExt(d[d.length-1].x, d[d.length-1].y, '#ef4444', 20, 5);
        }

        d.forEach((n, i) => {
            n.r += 1 + (s/4000);
            const a = 1 - (n.r/n.m);
            ctx.strokeStyle = `rgba(239, 68, 68, ${a})`; ctx.shadowBlur=15; ctx.shadowColor='#ef4444';
            ctx.lineWidth = 4 + (2 * Math.sin(tick*0.3));
            ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(n.x, n.y, 4, 0, Math.PI*2); ctx.fill();
            ctx.shadowBlur=0;
            
            ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.font = "12px monospace"; ctx.textAlign = "center";
            ctx.fillText(`SEISMIC ${Math.floor(n.m - n.r)}`, n.x, n.y - n.r - 10);

            if(n.r >= n.m) {
                hp -= 30; shakeFactor += 40;
                ctx.fillStyle = 'rgba(239,68,68,0.4)'; ctx.fillRect(0,0,w,h);
                spawnExt(n.x, n.y, '#ef4444', 80, 20);
                d.splice(i,1);
            }
        });

        // HQ Marker
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(w/2-10, h/2-10, 20, 20);

        tickP(); ctx.restore();
        if(hp<=0) gOver(s); else curAnim = requestAnimationFrame(loop);
    }; loop();
};

// ===================================
// GAME 5: POLLUTION (Tilting Drone)
// ===================================
const g_pol = () => {
    initCnv();
    let s=0, aqi=50, tick=0;
    const dr = { x: w/2, y: h/2, tx: w/2, ty: h/2, tilt: 0 };
    const fg = [];
    
    canvas.onmousemove = e => { dr.tx = e.clientX-rect.left; dr.ty = e.clientY-rect.top; };

    const loop = () => {
        if(!isPlaying) return;
        
        // Dynamic Sky Color based on AQI
        const aqiRatio = Math.min(1, aqi/300);
        ctx.fillStyle = `rgb(${15+aqiRatio*80}, ${23+(1-aqiRatio)*40}, ${42-aqiRatio*30})`;
        ctx.fillRect(0,0,w,h);
        doShake(); tick++;
        
        const dx = dr.tx - dr.x; const dy = dr.ty - dr.y;
        dr.x += dx * 0.1; dr.y += dy * 0.1;
        dr.tilt = dx * 0.006; // Tilt based on velocity

        // Spawn Smog
        if(tick % Math.max(8, 20 - Math.floor(s/1000)) === 0) {
            fg.push({ x: w+100, y: Math.random()*h, r: Math.random()*50+30, vx: Math.random()*5+3 });
        }

        ctx.globalCompositeOperation = 'screen';
        for(let i=fg.length-1; i>=0; i--) {
            let f = fg[i]; f.x -= f.vx; f.y += Math.sin(tick*0.05 + f.x)*1.5;
            
            const dist = Math.hypot(dr.x - f.x, dr.y - f.y);
            if(dist < 80 + f.r) {
                f.x += (dr.x - f.x)*0.15; f.y += (dr.y - f.y)*0.15; // Pull in
                f.r *= 0.85; s+=15; aqi = Math.max(50, aqi-0.6);
                spawnExt(f.x, f.y, '#10b981', 2, 8); // Absorb spark
                if(f.r < 10) fg.splice(i,1);
            } else if(f.x < -100) {
                aqi += 20; shakeFactor+=5; fg.splice(i,1);
            } else {
                const xG = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
                xG.addColorStop(0, `rgba(${150+aqiRatio*100}, 150, 100, 0.5)`); xG.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = xG; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI*2); ctx.fill();
            }
        }
        ctx.globalCompositeOperation = 'source-over';

        // Draw Drone with Tilt
        ctx.save(); ctx.translate(dr.x, dr.y); ctx.rotate(dr.tilt);
        
        // Aura
        const drG = ctx.createRadialGradient(0, 0, 10, 0, 0, 80);
        drG.addColorStop(0, 'rgba(16, 185, 129, 0.3)'); drG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = drG; ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI*2); ctx.fill();

        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#10b981'; ctx.lineWidth=3; ctx.stroke();
        
        const pt = tick * 0.3;
        for (let i = 0; i < 4; i++) {
            const pa = pt + (i * Math.PI / 2);
            ctx.strokeStyle = "rgba(186,230,253,0.8)"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(Math.cos(pa)*12, Math.sin(pa)*12); ctx.lineTo(Math.cos(pa)*25, Math.sin(pa)*25); ctx.stroke();
        }
        ctx.restore();

        if(aqi > 250) { ctx.fillStyle = `rgba(239, 68, 68, ${Math.sin(tick*0.2)*0.15})`; ctx.fillRect(0,0,w,h); }

        setHUD(`${s}m³`, `AQI: ${Math.floor(aqi)}`);
        tickP(); ctx.restore();
        if(aqi >= 350) { document.getElementById('h-v2').innerText="TOXIC"; gOver(s); }
        else curAnim = requestAnimationFrame(loop);
    }; loop();
};

// --- ROUTES ---
window.launch = (game) => {
    window.curGame = game;
    curGame = game;
    document.getElementById('arc-menu').style.display = 'none';
    document.getElementById('go-screen').style.display = 'none';
    document.getElementById('sim-wrapper').style.display = 'block';
    isPlaying = true;

    if(game === 'satellite') g_sat();
    else if(game === 'climate') g_clim();
    else if(game === 'farmer') g_farm();
    else if(game === 'disaster') g_dis();
    else if(game === 'pollution') g_pol();
};

window._abort = () => {
    isPlaying = false;
    if(curAnim) cancelAnimationFrame(curAnim);
    document.getElementById('sim-wrapper').style.display = 'none';
    document.getElementById('arc-menu').style.display = 'block';
};

window.addEventListener('resize', () => {
    if(canvas) {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
        rect = canvas.getBoundingClientRect();
    }
});

// INITIALIZE
export const init = (container) => {
    injectStyles();
    renderMenu(container);
};