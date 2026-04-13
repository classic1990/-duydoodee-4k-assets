// 💠 DUYDOODEE UI ENGINE - Refactored Master Edition
export const UI = {
    /**
     * ระบบจัดการแถบนำทาง (Navbar)
     */
    initNavbar: () => {
        const nav = document.getElementById('main-nav');
        if (!nav) return;
        
        const handleScroll = () => {
            if (window.scrollY > 50) {
                nav.classList.add('bg-[#0a0f1a]/90', 'backdrop-blur-xl', 'border-b', 'border-white/10', 'py-4');
                nav.classList.remove('py-6');
            } else {
                nav.classList.remove('bg-[#0a0f1a]/90', 'backdrop-blur-xl', 'border-b', 'border-white/10', 'py-4');
                nav.classList.add('py-6');
            }
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll();
    },

    /**
     * ระบบจัดการ Sidebar และข้อมูลแอดมินเบื้องต้น
     */
    initAdminSidebar: (userData = null) => {
        const sidebar = document.getElementById('sidebar');
        const openBtn = document.getElementById('open-sidebar');
        const closeBtn = document.getElementById('close-sidebar');

        if (sidebar) {
            if (openBtn) openBtn.onclick = (e) => { e.stopPropagation(); sidebar.classList.add('active'); };
            if (closeBtn) closeBtn.onclick = () => sidebar.classList.remove('active');
            
            document.addEventListener('click', (e) => {
                if (sidebar.classList.contains('active') && !sidebar.contains(e.target) && e.target !== openBtn) {
                    sidebar.classList.remove('active');
                }
            });
        }

        // อัปเดตข้อมูลแอดมินถ้ามี
        if (userData) {
            const nameEl = document.getElementById('admin-name');
            const photoEl = document.getElementById('admin-photo');
            if (nameEl) nameEl.innerText = userData.displayName || userData.email;
            if (photoEl) photoEl.src = userData.photoURL || 'assets/logo/logo.png';
        }
    },

    /**
     * ระบบจัดการ Loader
     */
    showLoader: (show = true) => {
        let loader = document.getElementById('global-loader');
        if (!loader && show) {
            loader = document.createElement('div');
            loader.id = 'global-loader';
            loader.className = 'fixed inset-0 z-[2000] flex items-center justify-center bg-[#0a0f1a] animate-fade';
            loader.innerHTML = `
                <div class="text-center space-y-6">
                    <div class="w-16 h-16 border-4 border-white/5 border-t-gold-500 border-r-crimson-500 border-b-gold-500 border-l-crimson-500 rounded-full animate-spin mx-auto" style="border-top-color: var(--clr-gold); border-right-color: var(--clr-crimson)"></div>
                    <div class="space-y-2">
                        <p class="text-[10px] font-black uppercase tracking-[0.5em] text-white Thai-font">กำลังเข้าถึงฐานข้อมูลส่วนกลาง</p>
                    </div>
                </div>
            `;
            document.body.appendChild(loader);
        }
        if (loader) {
            loader.style.display = show ? 'flex' : 'none';
        }
    },

    /**
     * แจ้งเตือน (Alert)
     */
    showAlert: (msg, type = 'info') => {
        alert(msg); // สำหรับตอนนี้ใช้ Alert ปกติ หรือสามารถเปลี่ยนเป็น Toast ได้ในอนาคต
    }
};
