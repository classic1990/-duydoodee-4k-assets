/**
 * ⚡ ADMIN UPLOAD CONTROLLER
 * จัดการระบบเพิ่มข้อมูลมวลชน (ภาษาไทย 100% - ระบบใหม่คลิกได้ทุกปุ่ม)
 * สะอาด | เสถียร | ไร้ตรรกะซ้ำซ้อน
 */
import { fetchTeams, fetchLeagues, addImage } from './api.js';
import { UI } from './ui.js';
import { checkAdminAccess } from './auth-guard.js';

let allTeams = [];
let leagues = [];

async function init() {
    try {
        const authData = await checkAdminAccess();
        if (!authData) return;
        
        UI.initAdminSidebar(authData.user);
        UI.showLoader(true);
        
        // ดึงข้อมูลพื้นฐานขนานกันเพื่อความเร็ว
        const [teamsData, leaguesData] = await Promise.all([
            fetchTeams().catch(() => []),
            fetchLeagues().catch(() => [])
        ]);
        
        allTeams = teamsData;
        leagues = leaguesData;
        
        populateLeagues();
        setupEventListeners();
        
        if (window.lucide) window.lucide.createIcons();
    } catch (error) {
        console.error("Init Error:", error);
        UI.toast("เกิดข้อผิดพลาดในการเริ่มต้นระบบ", "error");
    } finally {
        UI.showLoader(false);
    }
}

function populateLeagues() {
    const select = document.getElementById('league-select');
    if (!select) return;
    
    if (leagues.length > 0) {
        select.innerHTML = leagues.map(l => `
            <option value="${l.id}">${(l.nameTh || l.name).toUpperCase()}</option>
        `).join('');
    } else {
        // Fallback หาก Firestore ยังว่างเปล่า
        const defaultLeagues = [
            { id: 'premier-league', name: 'PREMIER LEAGUE' },
            { id: 'la-liga', name: 'LA LIGA' },
            { id: 'bundesliga', name: 'BUNDESLIGA' },
            { id: 'serie-a', name: 'SERIE A' },
            { id: 'ligue-1', name: 'LIGUE 1' }
        ];
        select.innerHTML = defaultLeagues.map(l => `<option value="${l.id}">${l.name}</option>`).join('');
    }
}

function setupEventListeners() {
    const teamSearch = document.getElementById('team-search');
    const teamResults = document.getElementById('team-results');
    const bulkArea = document.getElementById('bulk-area');
    const startBtn = document.getElementById('start-bulk-btn');

    if (teamSearch && teamResults) {
        teamSearch.oninput = () => {
            const val = teamSearch.value.toUpperCase();
            if (!val) return teamResults.classList.add('hidden');
            
            const filtered = allTeams.filter(t => 
                (t.name || "").toUpperCase().includes(val) || 
                (t.nameTh || "").includes(val)
            );
            
            if (filtered.length > 0) {
                teamResults.innerHTML = filtered.slice(0, 10).map(t => `
                    <div class="p-4 hover:bg-brand-cyan/10 cursor-pointer border-b border-white/5 text-[11px] font-black uppercase tracking-widest transition-colors" 
                         onclick="window.selectTeam('${t.id}', '${(t.nameTh || t.name).replace(/'/g, "\\'")}')">
                        ${t.nameTh || t.name}
                    </div>
                `).join('');
                teamResults.classList.remove('hidden');
            } else {
                teamResults.innerHTML = '<div class="p-4 text-[10px] text-white/20 uppercase text-center">ไม่พบสโมสร</div>';
                teamResults.classList.remove('hidden');
            }
        };

        // ปิดผลการค้นหาเมื่อคลิกที่อื่น
        document.addEventListener('click', (e) => {
            if (!teamSearch.contains(e.target) && !teamResults.contains(e.target)) {
                teamResults.classList.add('hidden');
            }
        });
    }

    if (bulkArea) {
        bulkArea.oninput = () => {
            const urlRegex = /https?:\/\/[^\s"'<>]+\.(?:jpg|jpeg|png|gif|webp|bmp|svg)(?:\?[^\s"'<>]*)?/gi;
            const foundUrls = bulkArea.value.match(urlRegex) || [];
            const uniqueUrls = [...new Set(foundUrls)];
            const countEl = document.getElementById('url-count');
            if (countEl) countEl.innerText = `${uniqueUrls.length} รายการที่ตรวจพบ`;
        };
    }

    if (startBtn) {
        startBtn.onclick = () => window.startSync();
    }
}

// 🌐 Global Functions
window.selectTeam = (id, name) => {
    const teamSearch = document.getElementById('team-search');
    const teamIdHidden = document.getElementById('team-id-hidden');
    const teamResults = document.getElementById('team-results');
    
    if (teamSearch) teamSearch.value = name;
    if (teamIdHidden) teamIdHidden.value = id;
    if (teamResults) teamResults.classList.add('hidden');
};

window.startSync = async () => {
    const bulkArea = document.getElementById('bulk-area');
    const teamIdHidden = document.getElementById('team-id-hidden');
    const typeSelect = document.getElementById('type-select');
    const isVipOnly = document.getElementById('is-vip-only');
    
    const urlRegex = /https?:\/\/[^\s"'<>]+\.(?:jpg|jpeg|png|gif|webp|bmp|svg)(?:\?[^\s"'<>]*)?/gi;
    const content = bulkArea.value;
    const urls = [...new Set(content.match(urlRegex) || [])];
    const teamId = teamIdHidden.value;
    
    if (urls.length === 0) return UI.toast("ไม่พบลิงก์รูปภาพ!", "error");
    if (!teamId) return UI.toast("กรุณาเลือกสโมสรเป้าหมาย!", "error");

    UI.showLoader(true);
    let successCount = 0;
    
    for (const url of urls) {
        try {
            const fileName = url.split('/').pop().split('?')[0];
            let name = fileName.split('.')[0].replace(/[-_]/g, ' ').toUpperCase();
            if (name.length < 3 || /^[0-9]+$/.test(name)) name = "PREMIUM ASSET";

            await addImage({ 
                playerName: name, 
                teamId, 
                type: typeSelect.value, 
                vipOnly: isVipOnly.checked, 
                url: url, 
                imageUrl: url 
            });
            successCount++;
        } catch (e) {
            console.error("Upload failed for:", url, e);
        }
    }
    
    UI.showLoader(false);
    UI.toast(`ซิงโครไนซ์สำเร็จ ${successCount} รายการ!`);
    setTimeout(() => window.location.href = '/admin/manage.html', 1500);
};

// Start
init();
