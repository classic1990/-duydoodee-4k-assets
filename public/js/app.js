// 💠 Sportcut Premium - Home Application
import { db, collection, getDocs, query, orderBy } from './firebase-config.js';
import { fetchLeagues } from './api.js';
import { UI } from './ui.js';
import { trackEvent } from './amplitude-init.js';

const LEAGUE_ASSETS = {
    "premier-league": "assets/leagues/PREMIER LEAGUE.png",
    "laliga": "assets/leagues/La Liga.png",
    "serie-a": "assets/leagues/Serie A 2019_20 Logo.png",
    "bundesliga": "assets/leagues/Bundesliga.png",
    "ligue-1": "assets/leagues/Ligue1.png"
};

let allAssets = [];

export async function init() {
    const grid = document.getElementById('league-grid');
    if (!grid) return;

    setupGlobalSearch();

    try {
        const leagues = await fetchLeagues();
        
        if (!leagues || leagues.length === 0) {
            grid.innerHTML = `<p class="col-span-full py-20 text-center text-slate-500 uppercase tracking-widest text-xs Thai-font">ไม่พบข้อมูลเซกเตอร์ในฐานข้อมูล</p>`;
            return;
        }

        // จัดลำดับให้ Premier League อยู่บนสุด
        const sortedLeagues = [...leagues].sort((a, b) => {
            if (a.id === 'premier-league') return -1;
            if (b.id === 'premier-league') return 1;
            return 0;
        });

        grid.innerHTML = '';

        sortedLeagues.forEach((league, index) => {
            const logo = LEAGUE_ASSETS[league.id] || 'assets/logo/logo.png';
            const isFeatured = league.id === 'premier-league';
            
            const card = document.createElement('a');
            card.href = `league.html?id=${league.id}`;
            card.className = `group animate-fade relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] transition-all duration-700 hover:border-cyan-500/30 hover:bg-white/[0.04] ${isFeatured ? 'md:col-span-2 md:row-span-2 p-12' : 'p-10'}`;
            card.style.animationDelay = `${index * 0.1}s`;
            
            card.innerHTML = `
                <!-- 🌠 Dynamic Glow -->
                <div class="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/5 blur-[80px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                
                <div class="flex flex-col items-center justify-center h-full text-center relative z-10">
                    <div class="relative ${isFeatured ? 'w-48 h-48 md:w-64 md:h-64' : 'w-24 h-24 md:w-32 md:h-32'} mb-8 transition-all duration-1000 group-hover:scale-110 group-hover:-translate-y-4">
                        <img src="${logo}" alt="${league.name}" class="w-full h-full object-contain filter drop-shadow-2xl group-hover:drop-shadow-[0_20px_40px_rgba(6,182,212,0.3)] transition-all duration-700" onerror="this.src='assets/logo/logo.png'">
                    </div>
                    <div class="space-y-3">
                        <div class="flex items-center justify-center gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                            <span class="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                            <p class="text-[10px] font-black text-white uppercase tracking-[0.4em] Thai-font">${league.country || 'International'}</p>
                            <span class="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                        </div>
                        <h3 class="${isFeatured ? 'text-3xl md:text-5xl' : 'text-xl md:text-2xl'} font-black uppercase text-white tracking-tighter leading-tight">${league.nameTh || league.name}</h3>
                        <div class="pt-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
                            <span class="text-[9px] font-black uppercase tracking-[0.3em] text-cyan-400 bg-cyan-400/10 px-4 py-2 rounded-full border border-cyan-400/20">Access Database</span>
                        </div>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        // Load all assets for search
        const snap = await getDocs(query(collection(db, 'images')));
        allAssets = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    } catch (error) {
        console.error("Home Init Error:", error);
    }
}

function setupGlobalSearch() {
    const input = document.getElementById('global-search');
    const resultsOverlay = document.getElementById('search-results');
    const resultsList = document.getElementById('results-list');

    if (!input || !resultsOverlay) return;

    input.oninput = (e) => {
        const term = e.target.value.toLowerCase().trim();
        if (term.length < 2) {
            resultsOverlay.classList.add('hidden');
            return;
        }

        const filtered = allAssets.filter(a => 
            (a.playerName || '').toLowerCase().includes(term) || 
            (a.teamId || '').toLowerCase().includes(term)
        ).slice(0, 8);

        // 📈 Amplitude: Search Performed
        trackEvent('Search Performed', {
            'search query': term,
            'search scope': 'Global',
            'results count': filtered.length
        });

        if (filtered.length > 0) {
            resultsOverlay.classList.remove('hidden');
            resultsList.innerHTML = filtered.map((a, index) => `
                <a href="league.html?id=${a.teamId}" 
                   onclick="trackSearchSelection('${term}', ${index}, '${a.type || 'Render'}', '${a.id}', ${filtered.length})"
                   class="flex items-center gap-6 p-6 hover:bg-white/[0.03] border-b border-white/5 transition-colors group">
                    <div class="w-16 h-16 bg-black rounded-xl overflow-hidden border border-white/10 p-1 group-hover:border-cyan-500/30 transition-all">
                        <img src="${a.imageUrl}" class="w-full h-full object-contain" onerror="this.src='assets/logo/logo.png'">
                    </div>
                    <div>
                        <p class="text-sm font-black text-white uppercase tracking-tight group-hover:text-cyan-400 transition-colors">${a.playerName || 'Unknown Asset'}</p>
                        <p class="text-[10px] text-white/20 font-bold uppercase tracking-widest">${a.teamId} • ${a.type || 'Render'}</p>
                    </div>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 ml-auto text-white/10 group-hover:text-cyan-400 transition-all"></i>
                </a>
            `).join('');
            lucide.createIcons();
        } else {
            resultsList.innerHTML = `<div class="p-10 text-center text-white/20 text-xs font-bold uppercase tracking-widest">No matching assets found</div>`;
            resultsOverlay.classList.remove('hidden');
        }
    };

    // Close search on click outside
    document.addEventListener('click', (e) => {
        if (!resultsOverlay.contains(e.target) && e.target !== input) {
            resultsOverlay.classList.add('hidden');
        }
    });
}

// 📈 Amplitude: Search Result Selected
window.trackSearchSelection = (query, pos, type, id, count) => {
    trackEvent('Search Result Selected', {
        'search query': query,
        'result position': pos + 1,
        'result type': type,
        'result id': id,
        'results count': count
    });
};

