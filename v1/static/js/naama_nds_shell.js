/**
 * Official Unified Naama E-Services Header Shell (NDS / DGA)
 * Single clean header across all system screens:
 *   Right:  Naama Logo -> System Name (السوق الزراعي الرقمي)
 *   Center: وضع B2C -> وضع B2B -> دليل المنصة (Infographic)
 *   Left:   محفظتي (Live synced Wallet Pill)
 */
(function (global) {
    'use strict';

    function currentFile() {
        const p = (window.location.pathname || '').split('/').pop();
        return p || 'index.html';
    }

    function getActiveSection(file) {
        if (file === 'future_infographic.html') return 'guide';
        if (file === 'future_wallet.html') return 'wallet';
        if (file.startsWith('future_')) return 'b2b';
        if (file === 'index.html') return '';
        return 'b2c';
    }

    function detectWalletRole(file) {
        try {
            const sp = new URLSearchParams(window.location.search || '');
            const r = (sp.get('role') || '').toLowerCase();
            if (r === 'buyer' || file.includes('buyer') || file.includes('store') || file.includes('orders') || file.includes('checkout')) {
                return 'buyer';
            }
        } catch (e) {}
        return 'seller';
    }

    function buildNaamaHeader() {
        const file = currentFile();
        const active = getActiveSection(file);
        const walletRole = detectWalletRole(file);

        const navItems = [
            { id: 'b2c', label: 'وضع B2C', href: 'portal.html' },
            { id: 'b2b', label: 'وضع B2B', href: 'future_portal.html' },
            { id: 'guide', label: 'دليل المنصة', href: 'future_infographic.html' }
        ];

        const navHtml = navItems.map(item => `
            <a href="${item.href}" class="naama-nav-link ${active === item.id ? 'is-active' : ''}">
                <span>${item.label}</span>
            </a>`).join('');

        let walletBalance = '0.00';
        try {
            if (window.WalletStore && typeof window.WalletStore.getWallet === 'function') {
                const ws = window.WalletStore.getWallet(walletRole);
                walletBalance = Number(ws.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
        } catch (e) {}

        return `
        <div id="naama-nds-shell-wrapper" class="no-print" dir="rtl" style="font-family: 'IBM Plex Sans Arabic', 'Tajawal', sans-serif;">
            <header class="naama-main-nav sticky top-0 z-40">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 h-[68px]">

                    <!-- اليمين: شعار نما + اسم النظام + روابط المسارات -->
                    <div class="flex items-center gap-4 sm:gap-5 min-w-0">
                        <a href="index.html" class="flex items-center gap-3 shrink-0 py-1 group">
                            <img src="static/images/naama_logo.png" alt="منصة نماء" class="h-9 sm:h-10 w-auto object-contain">
                            <span class="h-6 w-px bg-[#d2d6db]"></span>
                            <span class="text-sm sm:text-base font-bold text-[#161616] group-hover:text-[#1b8354] transition whitespace-nowrap">السوق الزراعي الرقمي</span>
                        </a>

                        <span class="hidden md:block h-6 w-px bg-[#e5e7eb]"></span>

                        <nav class="hidden md:flex items-center gap-1 h-[68px]">
                            ${navHtml}
                        </nav>
                    </div>

                    <!-- الزاوية اليسار في النهاية: محفظتي -->
                    <div class="flex items-center gap-2 shrink-0">
                        <a href="future_wallet.html?role=${walletRole}" id="naama-shell-wallet-pill" class="inline-flex items-center gap-2 bg-[#f3fcf6] border border-[#b8eacb] px-3 sm:px-3.5 py-1.5 rounded-lg text-[#0d5937] hover:bg-[#e6f7ec] transition text-xs font-semibold ${active === 'wallet' ? 'ring-2 ring-[#1b8354]/30' : ''}">
                            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-[#1b8354] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>
                            <span class="hidden sm:inline">محفظتي:</span>
                            <strong id="naama-shell-wallet-bal" class="font-mono font-bold">${walletBalance} ر.س</strong>
                        </a>
                    </div>
                </div>

                <!-- شريط تنقل مختصر للشاشات الصغيرة فقط -->
                <div class="md:hidden border-t border-[#e5e7eb] bg-[#f9fafb] px-4 py-1.5 flex items-center justify-center gap-4 text-xs font-semibold">
                    ${navItems.map(item => `<a href="${item.href}" class="${active === item.id ? 'text-[#1b8354] font-bold' : 'text-[#384250]'}">${item.label}</a>`).join('<span class="text-[#d2d6db]">|</span>')}
                </div>
            </header>
        </div>`;
    }

    function hideLegacyInnerNavBars() {
        const file = currentFile();
        // لا نلمس الصفحة الرئيسية أو بوابة المنظومة الرئيسية أو الإنفوجرافيك
        if (file === 'index.html' || file === 'future_portal.html' || file === 'future_infographic.html') return;

        const main = document.querySelector('main');
        if (!main) return;

        const topChildren = Array.from(main.children).slice(0, 5);
        topChildren.forEach(el => {
            if (el.id === 'beneficiary-tabs-bar') return;
            const txt = (el.innerText || '').trim();
            const isRoleBar = txt.includes('لوحة المنظومة الشاملة');
            const isSubNavBar =
                (el.classList.contains('overflow-x-auto') || el.querySelectorAll('a').length >= 2) &&
                (
                    txt.includes('1. طلب فحص في الموقع') ||
                    txt.includes('2. شهادة الفحص والجودة') ||
                    txt.includes('3. عروض المزايدين والترسية') ||
                    txt.includes('4. تجهيز وتعبئة الشحنات') ||
                    txt.includes('1. قاعة المزاد الوطني') ||
                    txt.includes('2. مزايداتي وفواتيري') ||
                    txt.includes('1. فحص الجودة والرتب') ||
                    txt.includes('5. المؤشرات الوطنية والتقارير')
                );
            if (isRoleBar || isSubNavBar) {
                el.style.display = 'none';
            }
        });
    }

    function mountNaamaShell() {
        if (document.getElementById('naama-nds-shell-wrapper')) return;
        const oldHeader = document.querySelector('header');
        if (!oldHeader) return;

        // إزالة أي شريط علوي قديم يسبق الهيدر لمنع تعدد الأشرطة
        let prev = oldHeader.previousElementSibling;
        while (prev) {
            const toCheck = prev;
            prev = prev.previousElementSibling;
            const txt = (toCheck.innerText || '').trim();
            if (
                toCheck.classList.contains('gold-line') ||
                txt.includes('منظومة نما') ||
                txt.includes('المملكة العربية السعودية') ||
                txt.includes('السوق الزراعي الرقمي')
            ) {
                toCheck.remove();
            }
        }

        oldHeader.outerHTML = buildNaamaHeader();

        const dupPill = document.getElementById('global-header-wallet-pill');
        if (dupPill) dupPill.remove();

        hideLegacyInnerNavBars();

        // Sync live wallet updates
        window.addEventListener('wallet:updated', () => {
            try {
                const file = currentFile();
                const role = detectWalletRole(file);
                if (window.WalletStore && typeof window.WalletStore.getWallet === 'function') {
                    const balEl = document.getElementById('naama-shell-wallet-bal');
                    if (balEl) {
                        const ws = window.WalletStore.getWallet(role);
                        balEl.innerText = Number(ws.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ر.س';
                    }
                }
            } catch (e) {}
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountNaamaShell);
    } else {
        mountNaamaShell();
    }
})(window);
