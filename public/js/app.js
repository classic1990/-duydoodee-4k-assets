// 💠 DUYDOODEE SPORT - Home Application (STABLE MASTER VERSION)
import { db, collection, getDocs, query, orderBy } from "./firebase-config.js";
import { fetchLeagues } from "./api.js";
import { UI } from "./ui.js";

let allAssets = [];

export async function init() {
  const grid = document.getElementById("league-grid");
  if (!grid) return;

  setupGlobalSearch();

  try {
    let leagues = await fetchLeagues();

    if (!leagues || leagues.length === 0) {
      grid.innerHTML = '<div class="col-span-full py-20 text-center opacity-30 uppercase tracking-[0.5em] text-xs Thai-font">ไม่พบข้อมูลเซกเตอร์ในฐานข้อมูล</div>';
      return;
    }

    // จัดลำดับตามฟิลด์ order
    const sortedLeagues = [...leagues].sort((a, b) => (a.order || 99) - (b.order || 99));

    grid.innerHTML = "";

    sortedLeagues.forEach((league, index) => {
      // 🚀 ใช้ UI.getSafeUrl เพื่อจัดการ Path และ Proxy ให้ถูกต้อง
      const logo = UI.getSafeUrl(league.logo);
      const isFeatured = index === 0;

      const card = document.createElement("a");
      card.href = `/league.html?id=${league.id}`;
      card.className = `tactile-card group animate-fade ${isFeatured ? "md:col-span-2 md:row-span-2 p-12 md:p-20" : "p-10 md:p-14"}`;
      card.style.animationDelay = `${index * 0.08}s`;

      card.innerHTML = `
                <div class="absolute -top-32 -right-32 w-96 h-96 bg-brand-cyan/15 blur-[120px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                <div class="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000 delay-200"></div>
                
                <div class="flex flex-col items-center justify-center h-full text-center relative z-20">
                    <div class="logo-container ${isFeatured ? "w-48 h-48 md:w-64 md:h-64 !rounded-[60px]" : "w-32 h-32 md:w-40 md:h-40 rounded-[40px]"} mb-8">
                        <img src="${logo}" alt="${league.name}" class="logo-img w-2/3 h-2/3 object-contain group-hover:scale-110 transition-transform duration-500" onerror="this.src='/assets/logo/logo.png'">
                    </div>
                    <div class="space-y-4">
                        <div class="flex items-center justify-center gap-3 opacity-50 group-hover:opacity-100 transition-opacity">
                            <span class="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-lg shadow-brand-cyan/50"></span>
                            <p class="text-[9px] font-black text-white uppercase tracking-[0.5em] Thai-font">${league.country || "International"}</p>
                            <span class="w-1.5 h-1.5 rounded-full bg-brand-cyan shadow-lg shadow-brand-cyan/50"></span>
                        </div>
                        <h3 class="${isFeatured ? "text-3xl md:text-5xl" : "text-xl md:text-3xl"} font-black uppercase text-white tracking-tighter leading-tight drop-shadow-lg Thai-font">${league.nameTh || league.name}</h3>
                        <div class="pt-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
                            <span class="text-[10px] font-[1000] uppercase tracking-[0.4em] text-brand-cyan bg-brand-cyan/15 px-8 py-4 rounded-2xl border border-brand-cyan/40 backdrop-blur-md shadow-lg shadow-brand-cyan/20">เริ่มต้นการเข้าถึง</span>
                        </div>
                    </div>
                </div>
            `;
      grid.appendChild(card);
    });

    const snap = await getDocs(query(collection(db, "images"), orderBy("createdAt", "desc")));
    allAssets = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Home Init Error:", error);
  }
}

function setupGlobalSearch() {
  const input = document.getElementById("global-search");
  const resultsOverlay = document.getElementById("search-results");
  const resultsList = document.getElementById("results-list");

  if (!input || !resultsOverlay) return;

  input.oninput = (e) => {
    const term = e.target.value.toLowerCase().trim();
    if (term.length < 2) {
      resultsOverlay.classList.add("hidden");
      return;
    }

    const filtered = allAssets
      .filter(
        (a) =>
          (a.playerName || "").toLowerCase().includes(term) ||
          (a.teamId || "").toLowerCase().includes(term),
      )
      .slice(0, 8);

    if (filtered.length > 0) {
      resultsOverlay.classList.remove("hidden");
      resultsList.innerHTML = filtered
        .map(
          (a) => {
            // 🚀 ใช้ UI.getSafeUrl สำหรับรูปทีมใน Search
            const imgSource = UI.getSafeUrl(a.url || a.imageUrl);
            return `
                <a href="/team.html?id=${a.teamId}" 
                   class="flex items-center gap-6 p-6 hover:bg-white/[0.03] border-b border-white/5 transition-colors group no-underline">
                    <div class="w-16 h-16 bg-black rounded-xl overflow-hidden border border-white/10 p-1 group-hover:border-brand-cyan/30 transition-all">
                        <img src="${imgSource}" class="w-full h-full object-contain" onerror="this.src='/assets/logo/logo.png'">
                    </div>
                    <div>
                        <p class="text-sm font-black text-white uppercase tracking-tight group-hover:text-brand-cyan transition-colors Thai-font">${a.playerName || "ไม่พบข้อมูลทรัพยากร"}</p>
                        <p class="text-[10px] text-white/20 font-bold uppercase tracking-widest">${a.teamId} • ${a.type || "RENDER"}</p>
                    </div>
                    <i data-lucide="arrow-up-right" class="w-4 h-4 ml-auto text-white/10 group-hover:text-brand-cyan transition-all"></i>
                </a>
            `;}
        )
        .join("");
      if (window.lucide) window.lucide.createIcons();
    } else {
      resultsList.innerHTML = `<div class="p-10 text-center text-white/20 text-xs font-black uppercase tracking-widest Thai-font">ไม่พบข้อมูลที่ตรงกับการค้นหา</div>`;
      resultsOverlay.classList.remove("hidden");
    }
  };

  document.addEventListener("click", (e) => {
    if (resultsOverlay && !resultsOverlay.contains(e.target) && e.target !== input) {
      resultsOverlay.classList.add("hidden");
    }
  });
}
