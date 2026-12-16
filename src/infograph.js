/* =========================================================
   infograph.js
   Space Visual Library
   Pinterest-style grid with simulated API data
   ========================================================= */

// --- DATA ---
const TOPICS = [
    {
        title: "NASA Harvest",
        category: "Earth Solutions",
        img: "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?q=80&w=1000&auto=format&fit=crop",
        desc: "NASA's Food Security and Agriculture program. It uses satellite data to monitor crop conditions globally, providing early warnings for food shortages and helping farmers optimize their yields."
    },
    {
        title: "Sentinel-6 Michael Freilich",
        category: "Earth Solutions",
        img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop",
        desc: "A U.S.-European satellite that measures sea-level rise with millimeter-scale accuracy. This data is critical for coastal cities to prepare for rising tides and storm surges."
    },
    {
        title: "Landsat 9",
        category: "Earth Solutions",
        img: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1000&auto=format&fit=crop",
        desc: "Monitoring Earth's land surface for over 50 years. It tracks deforestation, urban sprawl, and water usage, providing essential data for sustainable resource management."
    },
    {
        title: "James Webb Telescope",
        category: "Deep Space",
        img: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?q=80&w=1000&auto=format&fit=crop",
        desc: "The premier observatory of the next decade, JWST uses infrared vision to peer through cosmic dust and see the first stars and galaxies ever formed in the universe."
    },
    {
        title: "Pillars of Creation",
        category: "Nebulae",
        img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1000&auto=format&fit=crop",
        desc: "Located in the Eagle Nebula, these towering clouds of gas and dust are being eroded by the light from nearby stars while also birthing new stars within their depths."
    },
    {
        title: "The Great Red Spot",
        category: "Planetary Science",
        img: "https://images.unsplash.com/photo-1630839437035-dac17da580d0?q=80&w=1000&auto=format&fit=crop",
        desc: "A massive storm on Jupiter that has been raging for at least 350 years. It is large enough to swallow the entire Earth twice over."
    },
    {
        title: "Saturn's Hexagon",
        category: "Anomalies",
        img: "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?q=80&w=1000&auto=format&fit=crop",
        desc: "A persistent hexagonal cloud pattern around the north pole of Saturn. This bizarre geometric storm has sides longer than the diameter of Earth."
    },
    {
        title: "The Kuiper Belt",
        category: "Solar System",
        img: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1000&auto=format&fit=crop",
        desc: "A region beyond Neptune filled with icy objects, including Pluto. It is a remnants of the early solar system's formation."
    },
    {
        title: "Supernova Remnants",
        category: "Stellar Death",
        img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1000&auto=format&fit=crop",
        desc: "A supernova is the largest explosion that takes place in space. It happens when a star at least 5x the mass of our Sun goes out with a bang!"
    },
    {
        title: "Black Holes",
        category: "Cosmic Anomalies",
        img: "https://images.unsplash.com/photo-1464802686167-b939a6910659?q=80&w=1000&auto=format&fit=crop",
        desc: "A region of spacetime where gravity is so strong that nothing—no particles or even electromagnetic radiation such as light—can escape from it."
    },
    {
        title: "Space Debris",
        category: "Human Impact",
        img: "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?q=80&w=1000&auto=format&fit=crop",
        desc: "Over 27,000 pieces of orbital debris are tracked by the Department of Defense. Much more exists that is too small to track but large enough to damage satellites."
    },
    {
        title: "The Milky Way",
        category: "Galaxies",
        img: "https://images.unsplash.com/photo-1538370965046-79c0d6907d47?q=80&w=1000&auto=format&fit=crop",
        desc: "Our home galaxy is a barred spiral galaxy with a diameter between 100,000 and 200,000 light-years."
    },
    {
        title: "Red Giants",
        category: "Star Evolution",
        img: "https://images.unsplash.com/photo-1465101162946-4377e57745c3?q=80&w=1000&auto=format&fit=crop",
        desc: "A luminous giant star of low or intermediate mass in a late phase of stellar evolution. Our Sun will become one in about 5 billion years."
    },
    {
        title: "Nebulae",
        category: "Star Nurseries",
        img: "https://images.unsplash.com/photo-1543722530-d2c3201371e7?q=80&w=1000&auto=format&fit=crop",
        desc: "A giant cloud of dust and gas in space. Some nebulae come from the gas and dust thrown out by the explosion of a dying star, such as a supernova."
    },
    {
        title: "Exoplanets",
        category: "Planetary Science",
        img: "https://images.unsplash.com/photo-1614730341194-75c60740a070?q=80&w=1000&auto=format&fit=crop",
        desc: "Planets that orbit stars outside our solar system. NASA has confirmed over 5,000 exoplanets to date."
    },
    {
        title: "Dark Matter",
        category: "Theoretical Physics",
        img: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop",
        desc: "Hypothetical matter that constitutes 85% of the matter in the universe. It does not interact with electromagnetic force, making it invisible."
    }
];

// --- STYLES ---
function injectStyles() {
    if (document.getElementById('info-styles')) return;
    const css = `
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 20px;
            padding: 30px;
            overflow-y: auto;
            height: 100%;
            scrollbar-width: thin;
            scrollbar-color: #d946ef #222;
        }

        .info-card {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 15px;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            cursor: pointer;
            position: relative;
        }

        .info-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(217, 70, 239, 0.2);
            border-color: #d946ef;
        }

        .card-img {
            height: 180px;
            width: 100%;
            background-size: cover;
            background-position: center;
        }

        .card-content {
            padding: 15px;
        }

        .category-tag {
            font-size: 10px;
            color: #d946ef;
            text-transform: uppercase;
            letter-spacing: 1px;
            font-weight: bold;
        }

        .card-title {
            margin: 5px 0 10px 0;
            font-size: 18px;
            font-weight: 600;
        }

        .card-desc {
            font-size: 13px;
            color: #aaa;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
        
        /* Modal for expansion */
        .info-modal {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.9);
            z-index: 2000;
            display: flex;
            justify-content: center;
            align-items: center;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s;
        }
        
        .info-modal.active {
            opacity: 1;
            pointer-events: all;
        }

        .modal-content {
            width: 80%;
            max-width: 800px;
            background: #111;
            border: 1px solid #d946ef;
            border-radius: 20px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            box-shadow: 0 0 50px rgba(217, 70, 239, 0.3);
        }

        @media(min-width: 768px) {
            .modal-content { flex-direction: row; height: 400px; }
        }
    `;
    const style = document.createElement('style');
    style.id = 'info-styles';
    style.innerHTML = css;
    document.head.appendChild(style);
}

// --- LOGIC ---
export function init(container) {
    injectStyles();

    // Grid Container
    const grid = document.createElement('div');
    grid.className = 'info-grid';

    // Modal Container
    const modal = document.createElement('div');
    modal.className = 'info-modal';
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove('active');
    };
    document.body.appendChild(modal); // Append to body to overlay everything

    // Generate Cards
    TOPICS.forEach(topic => {
        const card = document.createElement('div');
        card.className = 'info-card';
        card.innerHTML = `
            <div class="card-img" style="background-image: url('${topic.img}')"></div>
            <div class="card-content">
                <div class="category-tag">${topic.category}</div>
                <h3 class="card-title">${topic.title}</h3>
                <p class="card-desc">${topic.desc}</p>
            </div>
        `;

        // Click Event -> Open Modal
        card.onclick = () => {
            modal.innerHTML = `
                <div class="modal-content">
                    <div style="flex:1; background-image: url('${topic.img}'); background-size:cover; background-position:center; min-height:200px;"></div>
                    <div style="flex:1; padding:40px; display:flex; flex-direction:column; justify-content:center;">
                        <span style="color:#d946ef; text-transform:uppercase; letter-spacing:2px; font-size:12px; margin-bottom:10px;">${topic.category}</span>
                        <h2 style="font-size:32px; margin:0 0 20px 0;">${topic.title}</h2>
                        <p style="color:#ccc; line-height:1.6; font-size:16px;">${topic.desc}</p>
                        <button onclick="document.querySelector('.info-modal').classList.remove('active')" style="margin-top:20px; padding:10px 20px; background:transparent; border:1px solid #fff; color:#fff; cursor:pointer; align-self:flex-start; border-radius:5px;">CLOSE</button>
                    </div>
                </div>
            `;
            modal.classList.add('active');
        };

        grid.appendChild(card);
    });

    container.innerHTML = '';
    container.appendChild(grid);
}