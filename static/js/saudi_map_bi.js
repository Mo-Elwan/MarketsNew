/**
 * Saudi Arabia Interactive Geo-Vector BI Map & Executive Analytics Module
 * Zero external tile dependencies — works 100% reliably offline, on file://, and online.
 * Supports:
 *  - Level 1: Kingdom-wide regional trading volume (SAR & Tons) + O-D Cold-Chain Logistics Flows
 *  - Level 2: Region drill-down showing Public Benefit Markets (أسواق النفع العام) & Certified Farms (المزارع المعتمدة)
 *  - Early Warning Supply Deficit Monitor (مؤشر الإنذار المبكر للفجوة التموينية)
 *  - Daily Imports vs Strategic Safety Line, Regional Supply Donut, Strategic Commodity Price Stability
 */
(function (global) {
    'use strict';

    // Accurate geographic bounding box for Saudi Arabia projection onto 800x620 SVG
    const BOUNDS = { minLng: 34.4, maxLng: 55.8, minLat: 16.2, maxLat: 32.3 };

    function project(lat, lng, box) {
        const b = box || BOUNDS;
        const x = ((lng - b.minLng) / (b.maxLng - b.minLng)) * 720 + 40;
        const y = ((b.maxLat - lat) / (b.maxLat - b.minLat)) * 540 + 40;
        return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    }

    // Simplified accurate polygon outline of Saudi Arabia (lat, lng pairs)
    const KSA_OUTLINE = [
        [29.15, 34.95], [29.35, 36.10], [31.50, 37.05], [32.15, 39.20], [31.10, 41.30],
        [29.90, 43.90], [29.10, 46.55], [28.50, 48.45], [27.05, 49.65], [26.25, 50.22],
        [25.10, 50.75], [24.05, 51.60], [22.70, 55.20], [20.00, 55.00], [18.90, 52.00],
        [17.45, 47.20], [17.10, 45.10], [16.40, 42.80], [17.90, 41.65], [19.80, 40.65],
        [21.55, 39.12], [23.95, 38.15], [25.60, 37.00], [27.70, 35.50], [29.15, 34.95]
    ];

    const REGIONS = [
        {
            id: 'riyadh',
            name: 'منطقة الرياض',
            shortName: 'الرياض',
            lat: 24.65, lng: 46.72,
            share: 38.5,
            baseGmv: 18576000,
            baseVol: 13420,
            cold: 99.4,
            box: { minLng: 44.5, maxLng: 48.4, minLat: 23.2, maxLat: 25.8 },
            entities: [
                { type: 'market', name: 'سوق الرياض المركزي (العزيزية)', lat: 24.585, lng: 46.765, volume: '13,420 طن', gmv: '18,576,000 ر.س', badge: 'تبريد 99.4% • المزاد الرئيسي' },
                { type: 'market', name: 'سوق الخرج المركزي للخضار والتمور', lat: 24.155, lng: 47.334, volume: '4,180 طن', gmv: '5,240,000 ر.س', badge: 'تبريد 98.9% • تغذية مباشرة' },
                { type: 'farm', name: 'مزارع الخرج الحديثة للبيوت المحمية', lat: 24.25, lng: 47.18, volume: '1,850 طن', gmv: '2,410,000 ر.س', badge: 'سعودي جاب • طماطم وخيار' },
                { type: 'farm', name: 'مزرعة اليمامة للتمور والمحاصيل', lat: 23.95, lng: 47.42, volume: '940 طن', gmv: '1,680,000 ر.س', badge: 'سجل المربي/المزارع موثق' },
                { type: 'farm', name: 'مزارع ضرما والمزاحمية الزراعية', lat: 24.61, lng: 45.85, volume: '1,120 طن', gmv: '1,420,000 ر.س', badge: 'سعودي جاب • ورقيات وكوسا' }
            ]
        },
        {
            id: 'makkah',
            name: 'منطقة مكة المكرمة وجدة',
            shortName: 'مكة وجدة',
            lat: 21.55, lng: 39.75,
            share: 24.2,
            baseGmv: 11676500,
            baseVol: 8430,
            cold: 98.1,
            box: { minLng: 38.6, maxLng: 41.2, minLat: 20.6, maxLat: 22.8 },
            entities: [
                { type: 'market', name: 'سوق جدة المركزي (الصفا)', lat: 21.586, lng: 39.216, volume: '8,430 طن', gmv: '11,676,500 ر.س', badge: 'تبريد 98.1% • بوابة الساحل الغربي' },
                { type: 'market', name: 'سوق الطائف المركزي للفواكه والخضار', lat: 21.27, lng: 40.415, volume: '2,350 طن', gmv: '3,190,000 ر.س', badge: 'تبريد 98.5% • فواكه موسمية' },
                { type: 'farm', name: 'مزارع الهدا والشفا للفواكه الجبلية', lat: 21.38, lng: 40.18, volume: '780 طن', gmv: '1,540,000 ر.س', badge: 'سعودي جاب • رمان وعنب وتين' },
                { type: 'farm', name: 'مزارع رابغ وخليص المحمية', lat: 22.25, lng: 39.32, volume: '1,240 طن', gmv: '1,690,000 ر.س', badge: 'بيوت محمية • طماطم وفلفل' }
            ]
        },
        {
            id: 'eastern',
            name: 'المنطقة الشرقية',
            shortName: 'الشرقية',
            lat: 26.00, lng: 49.85,
            share: 17.8,
            baseGmv: 8588500,
            baseVol: 6200,
            cold: 99.0,
            box: { minLng: 48.8, maxLng: 50.8, minLat: 24.8, maxLat: 27.1 },
            entities: [
                { type: 'market', name: 'سوق الدمام المركزي والخضار', lat: 26.42, lng: 50.088, volume: '6,200 طن', gmv: '8,588,500 ر.س', badge: 'تبريد 99.0% • شريان الخليج' },
                { type: 'market', name: 'سوق الأحساء المركزي للتمور والخضار', lat: 25.38, lng: 49.585, volume: '2,890 طن', gmv: '4,120,000 ر.س', badge: 'تبريد 99.2% • مدينة التمور' },
                { type: 'farm', name: 'مزارع واحة الأحساء (تمر خلاص)', lat: 25.48, lng: 49.69, volume: '1,450 طن', gmv: '2,980,000 ر.س', badge: 'سعودي جاب • تمور فاخرة' },
                { type: 'farm', name: 'مزارع القطيف والجبيل المائية', lat: 26.62, lng: 49.88, volume: '860 طن', gmv: '1,180,000 ر.س', badge: 'زراعة مائية • خضار طازجة' }
            ]
        },
        {
            id: 'qassim',
            name: 'منطقة القصيم',
            shortName: 'القصيم',
            lat: 26.32, lng: 43.96,
            share: 12.3,
            baseGmv: 5934750,
            baseVol: 4280,
            cold: 98.8,
            box: { minLng: 42.9, maxLng: 44.8, minLat: 25.5, maxLat: 27.0 },
            entities: [
                { type: 'market', name: 'سوق مدينة التمور والخضار (بريدة)', lat: 26.326, lng: 43.975, volume: '4,280 طن', gmv: '5,934,750 ر.س', badge: 'تبريد 98.8% • جودة 92.4%' },
                { type: 'market', name: 'سوق عنيزة المركزي للمنتجات الزراعية', lat: 26.084, lng: 43.993, volume: '1,920 طن', gmv: '2,650,000 ر.س', badge: 'تبريد 98.6% • مزاد يومي' },
                { type: 'farm', name: 'مزارع البكيرية والرس العضوية', lat: 26.14, lng: 43.55, volume: '1,620 طن', gmv: '2,290,000 ر.س', badge: 'سعودي جاب • بطاطس وخضار' },
                { type: 'farm', name: 'بساتين نخيل القصيم النموذجية', lat: 26.45, lng: 44.12, volume: '1,340 طن', gmv: '2,750,000 ر.س', badge: 'سعودي جاب • سكري وخلاص' }
            ]
        },
        {
            id: 'hail',
            name: 'منطقة حائل',
            shortName: 'حائل',
            lat: 27.51, lng: 41.72,
            share: 4.1,
            baseGmv: 1980000,
            baseVol: 1430,
            cold: 97.9,
            box: { minLng: 40.4, maxLng: 43.0, minLat: 26.8, maxLat: 28.5 },
            entities: [
                { type: 'market', name: 'سوق حائل المركزي للخضار والدرنات', lat: 27.511, lng: 41.72, volume: '1,430 طن', gmv: '1,980,000 ر.س', badge: 'تبريد 97.9% • مركز الدرنات' },
                { type: 'farm', name: 'مزارع الخطة وبقعاء للبطاطس', lat: 27.94, lng: 42.38, volume: '2,150 طن', gmv: '2,640,000 ر.س', badge: 'سعودي جاب • بطاطس سبونتا' },
                { type: 'farm', name: 'مزارع جبة للحمضيات والزيتون', lat: 28.01, lng: 40.94, volume: '680 طن', gmv: '1,120,000 ر.س', badge: 'سعودي جاب • حمضيات محلية' }
            ]
        },
        {
            id: 'asir',
            name: 'منطقة عسير والجنوب',
            shortName: 'عسير والجنوب',
            lat: 18.45, lng: 42.55,
            share: 3.1,
            baseGmv: 1494250,
            baseVol: 1080,
            cold: 97.4,
            box: { minLng: 41.6, maxLng: 43.6, minLat: 17.6, maxLat: 20.3 },
            entities: [
                { type: 'market', name: 'سوق عسير المركزي والفواكه (خميس مشيط)', lat: 18.309, lng: 42.733, volume: '1,080 طن', gmv: '1,494,250 ر.س', badge: 'تبريد 97.4% • محاصيل جبلية' },
                { type: 'farm', name: 'مزارع السودة وتنومة المدرجة', lat: 18.27, lng: 42.26, volume: '590 طن', gmv: '1,150,000 ر.س', badge: 'سعودي جاب • فواكه ومناحل' },
                { type: 'farm', name: 'مزارع بيشة للتمور والفواكه', lat: 19.95, lng: 42.60, volume: '820 طن', gmv: '1,340,000 ر.س', badge: 'سعودي جاب • تمر صفري' }
            ]
        }
    ];

    // Proposal 2: Origin-Destination Cold-Chain Logistics Flows
    const LOGISTICS_FLOWS = [
        { from: 'qassim', to: 'riyadh', tons: 860, temp: '3.8°C', eta: '3.5 ساعة', label: 'خضار محمية وتمور' },
        { from: 'hail', to: 'riyadh', tons: 540, temp: '4.1°C', eta: '6 ساعات', label: 'بطاطس سبونتا ودرنات' },
        { from: 'qassim', to: 'eastern', tons: 420, temp: '3.9°C', eta: '5.5 ساعة', label: 'تمور وخضار طازجة' },
        { from: 'hail', to: 'makkah', tons: 390, temp: '4.0°C', eta: '8.5 ساعة', label: 'درنات وحمضيات' },
        { from: 'asir', to: 'makkah', tons: 310, temp: '4.3°C', eta: '5 ساعات', label: 'فواكه موسمية جبلية' },
        { from: 'riyadh', to: 'eastern', tons: 680, temp: '3.7°C', eta: '4 ساعات', label: 'تغذية لوجستية مبردة' }
    ];

    // Proposal 1: Early Warning Supply Deficit Alerts
    const EARLY_WARNING_ALERTS = [
        {
            id: 'ew-1',
            regionId: 'makkah',
            severity: 'warning',
            commodity: 'طماطم محمية',
            region: 'منطقة مكة المكرمة وجدة',
            coveragePct: 103,
            safetyHours: 36,
            recommendation: 'إعادة توجيه 180 طن فائض من مزارع الخرج والقصيم إلى سوق جدة المركزي خلال 9 ساعات'
        },
        {
            id: 'ew-2',
            regionId: 'asir',
            severity: 'watch',
            commodity: 'بصل محلي',
            region: 'منطقة عسير والجنوب',
            coveragePct: 108,
            safetyHours: 44,
            recommendation: 'تفعيل شحنة دعم مبردة (95 طن) من مستودعات حائل عبر مسار B2B السريع'
        },
        {
            id: 'ew-3',
            regionId: 'riyadh',
            severity: 'healthy',
            commodity: 'بطاطس سبونتا وخيار',
            region: 'منطقة الرياض والشرقية',
            coveragePct: 126,
            safetyHours: 96,
            recommendation: 'وفرة استراتيجية آمنة — لا يلزم تدخل تمويني عاجل'
        }
    ];

    const SaudiMapBI = {
        state: {
            selectedRegion: 'all',
            entityFilter: 'all',
            showFlows: true,
            mult: 1.0,
            activeEntityName: null,
            reroutedIds: {}
        },

        charts: {
            dailySupply: null,
            regionalDonut: null,
            strategicPrice: null
        },

        init(opts) {
            this.opts = Object.assign({
                mapContainerId: 'saudi-vector-map',
                sideListId: 'map-side-list',
                sideTitleId: 'map-side-title',
                sideCountId: 'map-side-count',
                levelBadgeId: 'map-level-badge',
                backBtnId: 'map-back-btn',
                layerFiltersId: 'map-layer-filters',
                flowToggleId: 'map-flow-toggle',
                earlyWarningId: 'early-warning-container',
                onRegionChange: null
            }, opts || {});

            this.renderMap();
            this.renderEarlyWarning();
        },

        setMultiplier(mult) {
            this.state.mult = mult || 1.0;
            this.renderMap();
        },

        selectRegion(regionId) {
            this.state.selectedRegion = regionId || 'all';
            this.state.activeEntityName = null;
            this.renderMap();
            if (typeof this.opts.onRegionChange === 'function') {
                this.opts.onRegionChange(this.state.selectedRegion);
            }
        },

        drillOut() {
            this.selectRegion('all');
        },

        setEntityFilter(filterType) {
            this.state.entityFilter = filterType;
            ['all', 'market', 'farm'].forEach(t => {
                const btn = document.getElementById('mef-' + t);
                if (!btn) return;
                btn.className = (t === filterType)
                    ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-white text-mewa-800 shadow-xs transition'
                    : 'px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-slate-900 transition';
            });
            this.renderMap();
        },

        toggleFlows() {
            this.state.showFlows = !this.state.showFlows;
            const btn = document.getElementById(this.opts.flowToggleId);
            if (btn) {
                btn.className = this.state.showFlows
                    ? 'px-3 py-1.5 rounded-xl bg-blue-600 text-white font-black text-xs transition flex items-center gap-1.5 shadow-xs'
                    : 'px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs transition flex items-center gap-1.5';
            }
            this.renderMap();
        },

        focusEntity(name) {
            this.state.activeEntityName = name;
            this.renderMap();
        },

        triggerReroute(alertId) {
            this.state.reroutedIds[alertId] = true;
            this.renderEarlyWarning();
        },

        renderMap() {
            const container = document.getElementById(this.opts.mapContainerId);
            if (!container) return;

            const backBtn = document.getElementById(this.opts.backBtnId);
            const layerFilters = document.getElementById(this.opts.layerFiltersId);
            const levelBadge = document.getElementById(this.opts.levelBadgeId);
            const sideTitle = document.getElementById(this.opts.sideTitleId);
            const sideCount = document.getElementById(this.opts.sideCountId);
            const sideList = document.getElementById(this.opts.sideListId);

            const reg = REGIONS.find(r => r.id === this.state.selectedRegion);

            if (!reg) {
                // LEVEL 1: Kingdom Overview + Animated Logistics Flows
                if (backBtn) backBtn.classList.add('hidden');
                if (layerFilters) layerFilters.classList.add('hidden');
                if (levelBadge) levelBadge.innerText = 'مستوى المملكة (6 مناطق رئيسية)';
                if (sideTitle) sideTitle.innerText = 'حجم التداول على مستوى المناطق';
                if (sideCount) sideCount.innerText = `${REGIONS.length} مناطق`;

                const ksaPoints = KSA_OUTLINE.map(([la, ln]) => {
                    const p = project(la, ln);
                    return `${p.x},${p.y}`;
                }).join(' ');

                // Grid lines for cartographic precision
                let gridLines = '';
                for (let gx = 100; gx < 760; gx += 110) {
                    gridLines += `<line x1="${gx}" y1="20" x2="${gx}" y2="600" stroke="#e2e8f0" stroke-width="0.8" stroke-dasharray="4 4"/>`;
                }
                for (let gy = 80; gy < 580; gy += 100) {
                    gridLines += `<line x1="20" y1="${gy}" x2="780" y2="${gy}" stroke="#e2e8f0" stroke-width="0.8" stroke-dasharray="4 4"/>`;
                }

                // O-D Logistics Flow Curves
                let flowsSvg = '';
                if (this.state.showFlows) {
                    flowsSvg = LOGISTICS_FLOWS.map((fl, idx) => {
                        const fromR = REGIONS.find(r => r.id === fl.from);
                        const toR = REGIONS.find(r => r.id === fl.to);
                        if (!fromR || !toR) return '';
                        const p1 = project(fromR.lat, fromR.lng);
                        const p2 = project(toR.lat, toR.lng);
                        const cx = (p1.x + p2.x) / 2;
                        const cy = Math.min(p1.y, p2.y) - 38;
                        const pathD = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
                        return `
                        <g class="cursor-pointer group">
                            <path id="flow-path-${idx}" d="${pathD}" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.65"/>
                            <circle r="4" fill="#1d4ed8">
                                <animateMotion dur="${2.8 + idx * 0.4}s" repeatCount="indefinite" path="${pathD}" />
                            </circle>
                            <title>${fromR.shortName} ← ${toR.shortName} | ${fl.tons} طن (${fl.label}) • تبريد ${fl.temp} • ${fl.eta}</title>
                        </g>`;
                    }).join('');
                }

                // Region Nodes
                const nodesSvg = REGIONS.map(r => {
                    const p = project(r.lat, r.lng);
                    const radius = Math.max(18, Math.min(34, r.share * 0.92));
                    const gmv = Math.round(r.baseGmv * this.state.mult);
                    const vol = Math.round(r.baseVol * this.state.mult);
                    const gmvM = (gmv / 1000000).toFixed(1);
                    return `
                    <g onclick="SaudiMapBI.selectRegion('${r.id}')" class="cursor-pointer" style="transition: transform 0.2s;">
                        <circle cx="${p.x}" cy="${p.y}" r="${radius + 7}" fill="#006837" opacity="0.14">
                            <animate attributeName="r" values="${radius + 4};${radius + 11};${radius + 4}" dur="2.8s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="${p.x}" cy="${p.y}" r="${radius}" fill="#006837" stroke="#ffffff" stroke-width="2.5"/>
                        <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#ffffff" font-family="Tajawal" font-weight="900" font-size="11">${r.share}%</text>
                        <rect x="${p.x - 52}" y="${p.y + radius + 5}" width="104" height="32" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
                        <text x="${p.x}" y="${p.y + radius + 18}" text-anchor="middle" fill="#0f172a" font-family="Tajawal" font-weight="900" font-size="10.5">${r.shortName}</text>
                        <text x="${p.x}" y="${p.y + radius + 31}" text-anchor="middle" fill="#006837" font-family="Tajawal" font-weight="800" font-size="9.5">${gmvM} م.ر • ${vol.toLocaleString()} طن</text>
                        <title>${r.name} — التداول: ${gmv.toLocaleString()} ر.س (${vol.toLocaleString()} طن) — انقر لعرض المزارع وأسواق النفع العام</title>
                    </g>`;
                }).join('');

                container.innerHTML = `
                <svg viewBox="0 0 800 620" class="w-full h-full select-none" style="background: radial-gradient(circle at 50% 45%, #f8fafc 0%, #eef5f1 100%);">
                    <defs>
                        <linearGradient id="ksaFill" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#e7f3ec"/>
                            <stop offset="100%" stop-color="#d5eadf"/>
                        </linearGradient>
                    </defs>
                    ${gridLines}
                    <!-- البحر الأحمر والخليج العربي -->
                    <text x="115" y="420" fill="#64748b" font-family="Tajawal" font-weight="700" font-size="12" opacity="0.65" transform="rotate(-55 115 420)">البحر الأحمر</text>
                    <text x="645" y="190" fill="#64748b" font-family="Tajawal" font-weight="700" font-size="12" opacity="0.65">الخليج العربي</text>
                    <!-- حدود المملكة العربية السعودية -->
                    <polygon points="${ksaPoints}" fill="url(#ksaFill)" stroke="#006837" stroke-width="2.2" stroke-linejoin="round"/>
                    ${flowsSvg}
                    ${nodesSvg}
                </svg>`;

                if (sideList) {
                    sideList.innerHTML = REGIONS.map(r => {
                        const gmv = Math.round(r.baseGmv * this.state.mult);
                        const vol = Math.round(r.baseVol * this.state.mult);
                        return `
                        <div onclick="SaudiMapBI.selectRegion('${r.id}')" class="cursor-pointer p-3 bg-white rounded-xl border border-slate-200 hover:border-mewa-700 hover:shadow-xs transition space-y-1.5">
                            <div class="flex items-center justify-between">
                                <span class="font-black text-xs text-slate-900">${r.name}</span>
                                <span class="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">${r.share}%</span>
                            </div>
                            <div class="flex items-center justify-between text-[11px] font-bold text-slate-600">
                                <span>${gmv.toLocaleString()} ر.س</span>
                                <span class="text-slate-400">${vol.toLocaleString()} طن</span>
                            </div>
                            <div class="text-[10px] text-mewa-700 font-bold flex items-center justify-between pt-0.5 border-t border-slate-100">
                                <span>عرض ${r.entities.length} أسواق نفع عام ومزارع</span>
                                <span>←</span>
                            </div>
                        </div>`;
                    }).join('');
                }
            } else {
                // LEVEL 2: Region Drill-Down showing Public Benefit Markets & Certified Farms
                if (backBtn) backBtn.classList.remove('hidden');
                if (layerFilters) layerFilters.classList.remove('hidden');
                if (levelBadge) levelBadge.innerText = `${reg.name} • المزارع وأسواق النفع العام`;
                if (sideTitle) sideTitle.innerText = `منشآت ${reg.name}`;

                const filtered = reg.entities.filter(e => this.state.entityFilter === 'all' || e.type === this.state.entityFilter);
                if (sideCount) sideCount.innerText = `${filtered.length} موقع`;

                let gridLines = '';
                for (let gx = 80; gx < 760; gx += 120) {
                    gridLines += `<line x1="${gx}" y1="20" x2="${gx}" y2="600" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="4 4"/>`;
                }
                for (let gy = 70; gy < 580; gy += 110) {
                    gridLines += `<line x1="20" y1="${gy}" x2="780" y2="${gy}" stroke="#cbd5e1" stroke-width="0.8" stroke-dasharray="4 4"/>`;
                }

                // Connect farms to markets inside the region with subtle supply lines
                const markets = filtered.filter(e => e.type === 'market');
                const farms = filtered.filter(e => e.type === 'farm');
                let supplyLinks = '';
                if (markets.length > 0 && farms.length > 0) {
                    const primaryMarket = project(markets[0].lat, markets[0].lng, reg.box);
                    supplyLinks = farms.map(f => {
                        const fp = project(f.lat, f.lng, reg.box);
                        return `<line x1="${fp.x}" y1="${fp.y}" x2="${primaryMarket.x}" y2="${primaryMarket.y}" stroke="#0ea5e9" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.6"/>`;
                    }).join('');
                }

                const pinsSvg = filtered.map((ent, idx) => {
                    const p = project(ent.lat, ent.lng, reg.box);
                    const isMarket = ent.type === 'market';
                    const isActive = this.state.activeEntityName === ent.name;
                    const fill = isMarket ? '#d97706' : '#2563eb';
                    const ring = isMarket ? '#fef3c7' : '#dbeafe';
                    const icon = isMarket ? '🏛️' : '🌱';
                    const labelW = Math.min(200, Math.max(120, ent.name.length * 6.2));
                    const labelY = (idx % 2 === 0) ? (p.y + 20) : (p.y - 46);
                    return `
                    <g onclick="SaudiMapBI.focusEntity('${ent.name}')" class="cursor-pointer">
                        <circle cx="${p.x}" cy="${p.y}" r="${isActive ? 24 : 17}" fill="${ring}" opacity="0.85"/>
                        <circle cx="${p.x}" cy="${p.y}" r="${isMarket ? 13 : 10}" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>
                        <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11">${icon}</text>
                        <rect x="${p.x - labelW / 2}" y="${labelY}" width="${labelW}" height="32" rx="8" fill="#ffffff" stroke="${isActive ? fill : '#cbd5e1'}" stroke-width="${isActive ? 2 : 1}"/>
                        <text x="${p.x}" y="${labelY + 13}" text-anchor="middle" fill="#0f172a" font-family="Tajawal" font-weight="900" font-size="10">${ent.name.length > 28 ? ent.name.slice(0, 26) + '..' : ent.name}</text>
                        <text x="${p.x}" y="${labelY + 26}" text-anchor="middle" fill="${fill}" font-family="Tajawal" font-weight="800" font-size="9">${ent.volume} • ${ent.gmv}</text>
                    </g>`;
                }).join('');

                container.innerHTML = `
                <svg viewBox="0 0 800 620" class="w-full h-full select-none" style="background: radial-gradient(circle at 50% 50%, #f8fafc 0%, #e8f2ed 100%);">
                    ${gridLines}
                    <rect x="24" y="24" width="752" height="572" rx="20" fill="rgba(255,255,255,0.45)" stroke="#006837" stroke-width="1.5" stroke-dasharray="6 4"/>
                    <text x="400" y="54" text-anchor="middle" fill="#00542c" font-family="Tajawal" font-weight="900" font-size="16">نطاق ${reg.name} — توزيع المزارع وأسواق النفع العام</text>
                    ${supplyLinks}
                    ${pinsSvg}
                </svg>`;

                if (sideList) {
                    sideList.innerHTML = filtered.map(ent => {
                        const isMarket = ent.type === 'market';
                        const isActive = this.state.activeEntityName === ent.name;
                        return `
                        <div onclick="SaudiMapBI.focusEntity('${ent.name}')" class="cursor-pointer p-3 bg-white rounded-xl border transition space-y-1 ${isActive ? 'border-mewa-700 ring-2 ring-mewa-600/20' : 'border-slate-200 hover:border-mewa-700'}">
                            <div class="flex items-center justify-between gap-1.5">
                                <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${isMarket ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}">
                                    ${isMarket ? '🏛️ سوق نفع عام' : '🌱 مزرعة معتمدة'}
                                </span>
                                <span class="text-[10.5px] font-black text-emerald-700">${ent.volume}</span>
                            </div>
                            <div class="font-black text-xs text-slate-900">${ent.name}</div>
                            <div class="text-[10.5px] text-slate-500 font-semibold">${ent.badge}</div>
                            <div class="text-[11px] font-mono font-black text-slate-800 pt-0.5">${ent.gmv}</div>
                        </div>`;
                    }).join('');
                }
            }
        },

        renderEarlyWarning() {
            const el = document.getElementById(this.opts.earlyWarningId);
            if (!el) return;

            el.innerHTML = EARLY_WARNING_ALERTS.map(a => {
                const isRerouted = !!this.state.reroutedIds[a.id];
                const badgeCls = a.severity === 'warning' && !isRerouted
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : a.severity === 'watch' && !isRerouted
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-900';

                const statusLabel = isRerouted
                    ? '✅ تم تفعيل إعادة التوجيه اللوجستي'
                    : a.severity === 'warning'
                        ? `⚠️ إنذار مبكر (${a.safetyHours} ساعة)`
                        : a.severity === 'watch'
                            ? `👁️ مراقبة (${a.safetyHours} ساعة)`
                            : '🟢 مخزون استراتيجي آمن';

                return `
                <div class="p-4 rounded-2xl border ${badgeCls} flex flex-col justify-between gap-3">
                    <div class="space-y-1.5">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[10.5px] font-black px-2.5 py-0.5 rounded-full bg-white/80 border border-current/20">${statusLabel}</span>
                            <span class="text-xs font-black font-mono">تغطية: ${a.coveragePct}%</span>
                        </div>
                        <div class="font-black text-sm">${a.commodity} — ${a.region}</div>
                        <p class="text-[11px] font-medium leading-relaxed opacity-90">${a.recommendation}</p>
                    </div>
                    ${(a.severity !== 'healthy' && !isRerouted) ? `
                    <button onclick="SaudiMapBI.triggerReroute('${a.id}')" class="w-full py-2 px-3 rounded-xl bg-mewa-700 hover:bg-mewa-800 text-white font-black text-[11px] transition flex items-center justify-center gap-1.5 shadow-xs">
                        <span>تفعيل التوجيه اللوجستي وتغطية الفجوة</span>
                    </button>` : ''}
                </div>`;
            }).join('');
        },

        renderImageCharts(scale, stabilityPct) {
            if (typeof Chart === 'undefined') return;
            const s = scale || 1.0;

            // 1. حجم الواردات اليومية للأسواق (بالطن)
            const dailyEl = document.getElementById('dailySupplyChart');
            if (dailyEl) {
                if (this.charts.dailySupply) this.charts.dailySupply.destroy();
                const baseDaily = [13200, 14100, 13800, 14600, 15100, 15800, 15450].map(v => Math.round(v * s));
                const safetyTarget = Math.round(13000 * s);
                const grad = dailyEl.getContext('2d').createLinearGradient(0, 0, 0, 240);
                grad.addColorStop(0, 'rgba(0, 106, 56, 0.22)');
                grad.addColorStop(1, 'rgba(0, 106, 56, 0.01)');

                this.charts.dailySupply = new Chart(dailyEl, {
                    type: 'line',
                    data: {
                        labels: ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة (اليوم)'],
                        datasets: [
                            {
                                label: 'الوارد الفعلي (طن)',
                                data: baseDaily,
                                borderColor: '#006a38',
                                backgroundColor: grad,
                                borderWidth: 2.8,
                                fill: true,
                                tension: 0.38,
                                pointRadius: 4.5,
                                pointBackgroundColor: '#006a38',
                                pointBorderColor: '#ffffff',
                                pointBorderWidth: 1.5
                            },
                            {
                                label: 'خط الأمان الاستراتيجي المستهدف',
                                data: new Array(7).fill(safetyTarget),
                                borderColor: '#c49a2c',
                                backgroundColor: 'rgba(196, 154, 44, 0.12)',
                                borderWidth: 2,
                                borderDash: [6, 5],
                                pointRadius: 0,
                                fill: false
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'top', labels: { boxWidth: 28, font: { size: 11, weight: 'bold' } } } },
                        scales: {
                            y: { position: 'left', suggestedMin: Math.round(safetyTarget * 0.96), grid: { color: '#f1f5f9' }, ticks: { font: { size: 10.5 } } },
                            x: { grid: { display: false }, ticks: { font: { size: 11, weight: 'bold' } } }
                        }
                    }
                });
            }

            // 2. توزيع التوريد حسب المناطق
            const donutEl = document.getElementById('regionalSupplyDonut');
            if (donutEl) {
                if (this.charts.regionalDonut) this.charts.regionalDonut.destroy();
                this.charts.regionalDonut = new Chart(donutEl, {
                    type: 'doughnut',
                    data: {
                        labels: ['منطقة القصيم', 'الرياض والخرج', 'المنطقة الشرقية', 'حائل والجوف', 'مكة والجنوب'],
                        datasets: [{
                            data: [28, 26, 18, 16, 12],
                            backgroundColor: ['#006a38', '#b5891b', '#0284c7', '#059669', '#d97706'],
                            borderWidth: 2.5,
                            borderColor: '#ffffff',
                            hoverOffset: 6
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '62%',
                        plugins: { legend: { display: false } }
                    }
                });
            }

            // 3. مؤشر استقرار أسعار السلع الاستراتيجية (آخر 30 يوماً)
            const priceEl = document.getElementById('strategicPriceChart');
            if (priceEl) {
                if (this.charts.strategicPrice) this.charts.strategicPrice.destroy();
                const pill = document.getElementById('strategic-stability-pill');
                if (pill && stabilityPct) pill.innerText = `معدل ثبات الأسعار ${stabilityPct}%`;

                this.charts.strategicPrice = new Chart(priceEl, {
                    type: 'line',
                    data: {
                        labels: ['يوم 1', 'يوم 5', 'يوم 10', 'يوم 15', 'يوم 20', 'يوم 25', 'اليوم 30'],
                        datasets: [
                            { label: 'الطماطم المحمية', data: [98.2, 98.8, 99.1, 98.4, 98.9, 99.3, 98.7], borderColor: '#dc2626', borderWidth: 2, tension: 0.35, pointRadius: 3 },
                            { label: 'البطاطس (سبونتا)', data: [99.0, 98.7, 98.9, 99.2, 99.1, 98.8, 99.0], borderColor: '#d97706', borderWidth: 2, tension: 0.35, pointRadius: 3 },
                            { label: 'البصل المحلي', data: [97.4, 97.9, 98.1, 97.8, 98.3, 98.5, 98.2], borderColor: '#7c3aed', borderWidth: 2, tension: 0.35, pointRadius: 3 },
                            { label: 'الخيار', data: [98.5, 98.1, 98.6, 98.9, 98.4, 98.7, 98.6], borderColor: '#006a38', borderWidth: 2.5, tension: 0.35, pointRadius: 3 }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, font: { size: 11, weight: 'bold' } } } },
                        scales: {
                            y: { min: 95, max: 100, position: 'right', grid: { color: '#f1f5f9' }, ticks: { callback: v => v + '%', font: { size: 10 } } },
                            x: { grid: { display: false }, ticks: { font: { size: 10.5, weight: 'bold' } } }
                        }
                    }
                });
            }
        }
    };

    global.SaudiMapBI = SaudiMapBI;
})(window);
