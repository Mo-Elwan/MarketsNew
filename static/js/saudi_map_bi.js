/**
 * Saudi Arabia Interactive National Logistics & Market Map (Leaflet + OpenStreetMap)
 * Matches the official MEWA / Naama executive map design:
 *  - OpenStreetMap tiles with automatic ResizeObserver + invalidateSize()
 *  - Custom green rounded-square L.divIcon pins & dashed green cold-chain route polylines
 *  - Level 1: Kingdom-wide regional trading volume & central hubs
 *  - Level 2: Region drill-down showing Public Benefit Markets (أسواق النفع العام) & Certified Farms (المزارع المعتمدة)
 *  - Early Warning Supply Deficit Monitor + Image BI Charts
 */
(function (global) {
    'use strict';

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
            zoom: 9,
            entities: [
                { type: 'market', city: 'الرياض', name: 'سوق عتيقة المركزي للخضار والفواكه', sub: 'مركز خدمة عتيقة النموذجي', lat: 24.618, lng: 46.712, tons: 3450, supplyDays: 22, compliance: 99.8, gmv: '9,840,000 ر.س' },
                { type: 'market', city: 'الرياض', name: 'سوق العزيزية المركزي للخضار والتمور', sub: 'مركز فرز وتدريج جنوب الرياض', lat: 24.565, lng: 46.775, tons: 2850, supplyDays: 24, compliance: 99.4, gmv: '8,736,000 ر.س' },
                { type: 'market', city: 'الخرج', name: 'سوق الخرج المركزي للخضار والتمور', sub: 'بوابة الإمداد الزراعي بالخرج', lat: 24.155, lng: 47.334, tons: 2180, supplyDays: 26, compliance: 99.1, gmv: '5,240,000 ر.س' },
                { type: 'farm', city: 'الخرج', name: 'مزارع الخرج الحديثة للبيوت المحمية', sub: 'سعودي جاب • طماطم وخيار', lat: 24.22, lng: 47.22, tons: 1850, supplyDays: 19, compliance: 99.5, gmv: '2,410,000 ر.س' },
                { type: 'farm', city: 'ضرما', name: 'مزارع ضرما والمزاحمية الزراعية', sub: 'سعودي جاب • ورقيات وكوسا', lat: 24.61, lng: 46.13, tons: 1120, supplyDays: 18, compliance: 98.9, gmv: '1,420,000 ر.س' }
            ]
        },
        {
            id: 'makkah',
            name: 'المنطقة الغربية (مكة وجدة)',
            shortName: 'الغربية',
            lat: 21.55, lng: 39.65,
            share: 24.2,
            baseGmv: 11676500,
            baseVol: 8430,
            cold: 98.1,
            zoom: 8,
            entities: [
                { type: 'market', city: 'جدة', name: 'سوق الخضار والفواكه المركزي بجدة (الكندرة)', sub: 'مركز خدمة غرب المملكة المعتمد', lat: 21.485, lng: 39.198, tons: 3120, supplyDays: 20, compliance: 99.6, gmv: '7,450,000 ر.س' },
                { type: 'market', city: 'جدة', name: 'سوق جدة المركزي (الصفا)', sub: 'بوابة التموين الساحلي والحرمين', lat: 21.586, lng: 39.216, tons: 2640, supplyDays: 21, compliance: 98.9, gmv: '4,226,500 ر.س' },
                { type: 'market', city: 'الطائف', name: 'سوق الطائف المركزي للفواكه والخضار', sub: 'مركز الفواكه الموسمية الجبلية', lat: 21.27, lng: 40.415, tons: 1450, supplyDays: 23, compliance: 98.5, gmv: '3,190,000 ر.س' },
                { type: 'farm', city: 'الطائف', name: 'مزارع الهدا والشفا للفواكه الجبلية', sub: 'سعودي جاب • رمان وعنب وتين', lat: 21.35, lng: 40.28, tons: 780, supplyDays: 16, compliance: 99.2, gmv: '1,540,000 ر.س' },
                { type: 'farm', city: 'رابغ', name: 'مزارع رابغ وخليص المحمية', sub: 'بيوت محمية • طماطم وفلفل', lat: 22.15, lng: 39.32, tons: 1240, supplyDays: 17, compliance: 98.7, gmv: '1,690,000 ر.س' }
            ]
        },
        {
            id: 'eastern',
            name: 'المنطقة الشرقية',
            shortName: 'الشرقية',
            lat: 26.05, lng: 49.85,
            share: 17.8,
            baseGmv: 8588500,
            baseVol: 6200,
            cold: 99.0,
            zoom: 8,
            entities: [
                { type: 'market', city: 'الدمام', name: 'سوق الخضار والفواكه المركزي بالدمام', sub: 'مركز خدمة وتبريد الشرقية', lat: 26.42, lng: 50.088, tons: 2240, supplyDays: 26, compliance: 99.2, gmv: '5,488,500 ر.س' },
                { type: 'market', city: 'الأحساء', name: 'سوق الأحساء المركزي للتمور والخضار', sub: 'مدينة التمور والمنتجات الواحية', lat: 25.38, lng: 49.585, tons: 1890, supplyDays: 28, compliance: 99.4, gmv: '3,100,000 ر.س' },
                { type: 'farm', city: 'الأحساء', name: 'مزارع واحة الأحساء (تمر خلاص)', sub: 'سعودي جاب • تمور فاخرة', lat: 25.43, lng: 49.64, tons: 1450, supplyDays: 30, compliance: 99.7, gmv: '2,980,000 ر.س' },
                { type: 'farm', city: 'القطيف', name: 'مزارع القطيف والجبيل المائية', sub: 'زراعة مائية • خضار طازجة', lat: 26.55, lng: 49.98, tons: 860, supplyDays: 19, compliance: 98.8, gmv: '1,180,000 ر.س' }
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
            zoom: 9,
            entities: [
                { type: 'market', city: 'بريدة', name: 'سوق مدينة التمور والخضار (بريدة)', sub: 'أكبر سوق تمور وخضار محمية', lat: 26.326, lng: 43.975, tons: 2680, supplyDays: 29, compliance: 99.5, gmv: '4,120,000 ر.س' },
                { type: 'market', city: 'عنيزة', name: 'سوق عنيزة المركزي للمنتجات الزراعية', sub: 'مركز الفرز والتبريد بالقصيم', lat: 26.084, lng: 43.993, tons: 1600, supplyDays: 25, compliance: 99.0, gmv: '1,814,750 ر.س' },
                { type: 'farm', city: 'البكيرية', name: 'مزارع البكيرية والرس العضوية', sub: 'سعودي جاب • بطاطس وخضار', lat: 26.14, lng: 43.65, tons: 1620, supplyDays: 24, compliance: 99.3, gmv: '2,290,000 ر.س' },
                { type: 'farm', city: 'بريدة', name: 'بساتين نخيل القصيم النموذجية', sub: 'سعودي جاب • سكري وخلاص', lat: 26.41, lng: 44.04, tons: 1340, supplyDays: 32, compliance: 99.6, gmv: '2,750,000 ر.س' }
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
            zoom: 8,
            entities: [
                { type: 'market', city: 'حائل', name: 'سوق حائل المركزي للخضار والدرنات', sub: 'مركز شحن البطاطس والمحاصيل', lat: 27.511, lng: 41.72, tons: 1430, supplyDays: 22, compliance: 98.4, gmv: '1,980,000 ر.س' },
                { type: 'farm', city: 'بقعاء', name: 'مزارع الخطة وبقعاء للبطاطس', sub: 'سعودي جاب • بطاطس سبونتا', lat: 27.94, lng: 42.38, tons: 2150, supplyDays: 27, compliance: 99.1, gmv: '2,640,000 ر.س' },
                { type: 'farm', city: 'جبة', name: 'مزارع جبة للحمضيات والزيتون', sub: 'سعودي جاب • حمضيات محلية', lat: 28.01, lng: 40.94, tons: 680, supplyDays: 21, compliance: 98.6, gmv: '1,120,000 ر.س' }
            ]
        },
        {
            id: 'asir',
            name: 'منطقة عسير والجنوب',
            shortName: 'عسير',
            lat: 18.45, lng: 42.55,
            share: 3.1,
            baseGmv: 1494250,
            baseVol: 1080,
            cold: 97.4,
            zoom: 8,
            entities: [
                { type: 'market', city: 'خميس مشيط', name: 'سوق عسير المركزي والفواكه (خميس مشيط)', sub: 'مركز خدمة المنطقة الجنوبية', lat: 18.309, lng: 42.733, tons: 1080, supplyDays: 19, compliance: 98.2, gmv: '1,494,250 ر.س' },
                { type: 'farm', city: 'أبها', name: 'مزارع السودة وتنومة المدرجة', sub: 'سعودي جاب • فواكه ومناحل', lat: 18.27, lng: 42.36, tons: 590, supplyDays: 15, compliance: 98.9, gmv: '1,150,000 ر.س' },
                { type: 'farm', city: 'بيشة', name: 'مزارع بيشة للتمور والفواكه', sub: 'سعودي جاب • تمر صفري', lat: 19.99, lng: 42.60, tons: 820, supplyDays: 25, compliance: 99.0, gmv: '1,340,000 ر.س' }
            ]
        }
    ];

    // Proposal 2: Cold-chain supply routes across the Kingdom
    const LOGISTICS_FLOWS = [
        { from: [26.326, 43.975], to: [24.618, 46.712], label: 'القصيم ← الرياض (860 طن مبرد)' },
        { from: [26.326, 43.975], to: [26.42, 50.088], label: 'القصيم ← الدمام (420 طن مبرد)' },
        { from: [27.511, 41.72], to: [26.326, 43.975], label: 'حائل ← القصيم (540 طن مبرد)' },
        { from: [24.618, 46.712], to: [21.485, 39.198], label: 'الرياض ← جدة (620 طن مبرد)' },
        { from: [24.618, 46.712], to: [18.309, 42.733], label: 'الرياض ← عسير (310 طن مبرد)' },
        { from: [28.38, 36.56], to: [24.46, 39.61], label: 'تبوك ← المدينة المنورة (490 طن مبرد)' },
        { from: [24.46, 39.61], to: [21.485, 39.198], label: 'المدينة المنورة ← جدة (510 طن مبرد)' }
    ];

    // Proposal 1: Clear, actionable Food Security & Logistics Rerouting Radar
    const EARLY_WARNING_ALERTS = [
        {
            id: 'ew-1',
            severity: 'warning',
            commodity: 'طماطم محمية',
            region: 'منطقة مكة المكرمة (سوق جدة)',
            dailyDemand: '420 طن/يوم',
            availableStock: '310 طن',
            gapText: 'عجز متوقع -110 طن خلال 36 ساعة',
            coveragePct: 74,
            recommendation: 'تحويل 180 طن من فائض مزارع الخرج والقصيم ← سوق جدة المركزي (زمن الوصول: 9 ساعات)'
        },
        {
            id: 'ew-2',
            severity: 'watch',
            commodity: 'بصل محلي',
            region: 'منطقة عسير والجنوب',
            dailyDemand: '190 طن/يوم',
            availableStock: '165 طن',
            gapText: 'انخفاض طفيف -25 طن خلال 44 ساعة',
            coveragePct: 87,
            recommendation: 'تفعيل شحنة دعم مبردة (95 طن) من مستودعات حائل عبر مسار B2B السريع'
        },
        {
            id: 'ew-3',
            severity: 'healthy',
            commodity: 'بطاطس سبونتا وخيار',
            region: 'منطقة الرياض والشرقية',
            dailyDemand: '650 طن/يوم',
            availableStock: '980 طن',
            gapText: 'فائض آمن +330 طن (تغطية 96 ساعة)',
            coveragePct: 151,
            recommendation: 'الرصيد يتجاوز خط الأمان الاستراتيجي — جاهز لدعم المناطق الأخرى عند الطلب'
        }
    ];

    function makeGreenBadgeIcon(isMarket, isSelected) {
        const bg = isMarket ? '#006837' : '#1d4ed8';
        const emoji = isMarket ? '🏪' : '🌱';
        const ring = isSelected ? 'box-shadow:0 0 0 4px rgba(197,155,39,0.45),0 6px 14px rgba(0,0,0,0.25);' : 'box-shadow:0 4px 10px rgba(0,0,0,0.22);';
        return L.divIcon({
            className: 'custom-naama-pin',
            html: `<div style="width:32px;height:32px;border-radius:10px;background:${bg};border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;font-size:15px;${ring}">${emoji}</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -16]
        });
    }

    const SaudiMapBI = {
        map: null,
        layerGroup: null,
        resizeObserver: null,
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
                levelBadgeId: 'map-level-badge',
                backBtnId: 'map-back-btn',
                layerFiltersId: 'map-layer-filters',
                flowToggleId: 'map-flow-toggle',
                earlyWarningId: 'early-warning-container',
                regionalDashboardId: 'regional-trading-dashboard',
                onRegionChange: null
            }, opts || {});

            this.renderMap();
            this.renderEarlyWarning();
            this.renderRegionalDashboard();
        },

        setMultiplier(mult) {
            this.state.mult = mult || 1.0;
            this.renderMap();
            this.renderRegionalDashboard();
        },

        selectRegion(regionId) {
            this.state.selectedRegion = regionId || 'all';
            this.state.activeEntityName = null;
            this.updateQuickRegionButtons();
            this.renderMap();
            this.renderRegionalDashboard();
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
                    ? 'px-3 py-1.5 rounded-xl bg-emerald-50 text-mewa-800 border border-emerald-200 font-black text-xs transition flex items-center gap-1.5'
                    : 'px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs transition flex items-center gap-1.5';
            }
            this.renderMap();
        },

        updateQuickRegionButtons() {
            ['all', 'riyadh', 'makkah', 'qassim', 'eastern', 'hail', 'asir'].forEach(id => {
                const btn = document.getElementById('qreg-' + id);
                if (!btn) return;
                if (id === this.state.selectedRegion) {
                    btn.className = 'px-3 py-1.5 rounded-xl bg-mewa-700 text-white font-black text-xs transition flex items-center gap-1.5 shadow-xs';
                } else {
                    btn.className = 'px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition';
                }
            });
        },

        focusEntity(lat, lng, name) {
            this.state.activeEntityName = name;
            if (this.map) {
                this.map.flyTo([lat, lng], Math.max(this.map.getZoom(), 9), { duration: 0.7 });
            }
            this.renderMap(true);
        },

        triggerReroute(alertId) {
            this.state.reroutedIds[alertId] = true;
            this.renderEarlyWarning();
        },

        renderMap(skipFly) {
            const container = document.getElementById(this.opts.mapContainerId);
            if (!container) return;

            if (typeof L === 'undefined') {
                container.innerHTML = '<div class="flex items-center justify-center h-full text-sm font-bold text-slate-500">جاري تحميل مكتبة الخريطة...</div>';
                return;
            }

            if (!this.map) {
                container.innerHTML = '';
                this.map = L.map(this.opts.mapContainerId, {
                    zoomControl: true,
                    scrollWheelZoom: true
                }).setView([24.2, 44.6], 5);

                L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
                    attribution: '&copy; Esri, HERE, Garmin, OpenStreetMap',
                    maxZoom: 18
                }).addTo(this.map);

                this.layerGroup = L.layerGroup().addTo(this.map);

                // Ensure Leaflet always sizes properly after layout & tab transitions
                setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 200);
                setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 700);
                if (typeof ResizeObserver !== 'undefined') {
                    this.resizeObserver = new ResizeObserver(() => {
                        if (this.map) this.map.invalidateSize();
                    });
                    this.resizeObserver.observe(container);
                }
            }

            this.layerGroup.clearLayers();
            this.updateQuickRegionButtons();

            const backBtn = document.getElementById(this.opts.backBtnId);
            const layerFilters = document.getElementById(this.opts.layerFiltersId);
            const levelBadge = document.getElementById(this.opts.levelBadgeId);
            const sideList = document.getElementById(this.opts.sideListId);

            const reg = REGIONS.find(r => r.id === this.state.selectedRegion);

            if (!reg) {
                // LEVEL 1: Kingdom view showing major hubs + dashed green logistics lines + side cards
                if (backBtn) backBtn.classList.add('hidden');
                if (layerFilters) layerFilters.classList.add('hidden');
                if (levelBadge) levelBadge.innerText = 'مستوى المملكة (11 موقعاً معتمداً)';

                if (!skipFly) {
                    this.map.flyTo([24.2, 44.6], 5, { duration: 0.7 });
                }

                // Dashed green logistics lines (Proposal 2)
                if (this.state.showFlows) {
                    LOGISTICS_FLOWS.forEach(fl => {
                        const line = L.polyline([fl.from, fl.to], {
                            color: '#006837',
                            weight: 2.2,
                            opacity: 0.65,
                            dashArray: '6, 8'
                        }).addTo(this.layerGroup);
                        line.bindTooltip(`<div dir="rtl" style="font-family:Tajawal,sans-serif;font-weight:800;font-size:11px;">${fl.label}</div>`, { sticky: true });
                    });
                }

                // Plot region primary markets on the Kingdom map
                const featuredCards = [];
                REGIONS.forEach(r => {
                    const rGmv = Math.round(r.baseGmv * this.state.mult);
                    const rVol = Math.round(r.baseVol * this.state.mult);
                    const primary = r.entities[0];
                    if (primary) {
                        const marker = L.marker([primary.lat, primary.lng], {
                            icon: makeGreenBadgeIcon(true, false)
                        }).addTo(this.layerGroup);

                        marker.bindPopup(
                            `<div dir="rtl" style="font-family:Tajawal,sans-serif;min-width:200px;text-align:right;">
                                <div style="font-size:10px;font-weight:800;color:#006837;">${r.name} • حصة ${r.share}%</div>
                                <div style="font-size:13px;font-weight:900;color:#0f172a;margin:2px 0;">${primary.name}</div>
                                <div style="font-size:11px;font-weight:800;color:#006837;">تداول المنطقة: ${rGmv.toLocaleString()} ر.س (${rVol.toLocaleString()} طن)</div>
                                <button onclick="SaudiMapBI.selectRegion('${r.id}')" style="margin-top:6px;width:100%;padding:5px 8px;border-radius:8px;background:#006837;color:#fff;font-weight:900;font-size:11px;border:none;cursor:pointer;">عرض المزارع وأسواق المنطقة ←</button>
                            </div>`
                        );
                    }
                    r.entities.filter(e => e.type === 'market').slice(0, 2).forEach(e => {
                        featuredCards.push(Object.assign({ regionId: r.id }, e));
                    });
                });

                if (sideList) {
                    sideList.innerHTML = featuredCards.map(item => `
                    <div onclick="SaudiMapBI.selectRegion('${item.regionId}')" class="cursor-pointer p-3.5 bg-white rounded-2xl border border-slate-200 hover:border-mewa-700 hover:shadow-xs transition space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10.5px]">${item.city}</span>
                            <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-black text-[10.5px] border border-emerald-200">${Math.round(item.tons * this.state.mult).toLocaleString()} طن</span>
                        </div>
                        <div>
                            <div class="font-black text-xs text-slate-900">${item.name}</div>
                            <div class="text-[10.5px] text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                                <span>📍</span><span>${item.sub}</span>
                            </div>
                        </div>
                        <div class="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
                            <span class="text-slate-500 font-bold">وفرة: ${item.supplyDays} يوم</span>
                            <span class="font-black text-emerald-700">امتثال ${item.compliance}%</span>
                        </div>
                    </div>`).join('');
                }
            } else {
                // LEVEL 2: Region drill-down showing Markets & Farms inside the selected region
                if (backBtn) backBtn.classList.remove('hidden');
                if (layerFilters) layerFilters.classList.remove('hidden');
                if (levelBadge) levelBadge.innerText = `${reg.name} • المزارع وأسواق النفع العام`;

                if (!skipFly) {
                    this.map.flyTo([reg.lat, reg.lng], reg.zoom, { duration: 0.75 });
                }

                const filtered = reg.entities.filter(e => this.state.entityFilter === 'all' || e.type === this.state.entityFilter);

                // Connect farms to the region's primary market with dashed green lines
                const markets = filtered.filter(e => e.type === 'market');
                const farms = filtered.filter(e => e.type === 'farm');
                if (markets.length > 0 && farms.length > 0) {
                    farms.forEach(f => {
                        L.polyline([[f.lat, f.lng], [markets[0].lat, markets[0].lng]], {
                            color: '#006837',
                            weight: 2,
                            opacity: 0.65,
                            dashArray: '5, 7'
                        }).addTo(this.layerGroup);
                    });
                }

                filtered.forEach(ent => {
                    const isMarket = ent.type === 'market';
                    const isSelected = this.state.activeEntityName === ent.name;
                    const marker = L.marker([ent.lat, ent.lng], {
                        icon: makeGreenBadgeIcon(isMarket, isSelected)
                    }).addTo(this.layerGroup);

                    marker.bindPopup(
                        `<div dir="rtl" style="font-family:Tajawal,sans-serif;min-width:195px;text-align:right;">
                            <div style="font-size:10px;font-weight:800;color:${isMarket ? '#006837' : '#1d4ed8'};">
                                ${isMarket ? '🏪 سوق نفع عام معتمد' : '🌱 مزرعة معتمدة'} • ${ent.city}
                            </div>
                            <div style="font-size:13px;font-weight:900;color:#0f172a;margin:2px 0;">${ent.name}</div>
                            <div style="font-size:11px;font-weight:800;color:#006837;">${ent.tons.toLocaleString()} طن • ${ent.gmv}</div>
                            <div style="font-size:10px;color:#475569;margin-top:2px;">${ent.sub} • امتثال ${ent.compliance}%</div>
                        </div>`
                    );
                    if (isSelected) marker.openPopup();
                });

                if (sideList) {
                    sideList.innerHTML = filtered.map(item => {
                        const isMarket = item.type === 'market';
                        const isSelected = this.state.activeEntityName === item.name;
                        return `
                        <div onclick="SaudiMapBI.focusEntity(${item.lat}, ${item.lng}, '${item.name}')" class="cursor-pointer p-3.5 bg-white rounded-2xl border transition space-y-2 ${isSelected ? 'border-mewa-700 ring-2 ring-mewa-600/20' : 'border-slate-200 hover:border-mewa-700'}">
                            <div class="flex items-center justify-between gap-2">
                                <span class="px-2.5 py-0.5 rounded-full font-black text-[10.5px] ${isMarket ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-blue-50 text-blue-800 border border-blue-200'}">
                                    ${isMarket ? '🏪 سوق نفع عام' : '🌱 مزرعة معتمدة'} • ${item.city}
                                </span>
                                <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-black text-[10.5px]">${Math.round(item.tons * this.state.mult).toLocaleString()} طن</span>
                            </div>
                            <div>
                                <div class="font-black text-xs text-slate-900">${item.name}</div>
                                <div class="text-[10.5px] text-slate-500 font-medium mt-0.5">${item.sub}</div>
                            </div>
                            <div class="flex items-center justify-between text-[11px] pt-1.5 border-t border-slate-100">
                                <span class="text-slate-600 font-bold">${item.gmv}</span>
                                <span class="font-black text-emerald-700">امتثال ${item.compliance}%</span>
                            </div>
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
                    ? 'bg-red-50/70 border-red-200 text-slate-900'
                    : a.severity === 'watch' && !isRerouted
                        ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                        : 'bg-emerald-50/70 border-emerald-200 text-slate-900';

                const pillCls = a.severity === 'warning' && !isRerouted
                    ? 'bg-red-100 text-red-800 border-red-300'
                    : a.severity === 'watch' && !isRerouted
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300';

                const statusLabel = isRerouted
                    ? '✅ تم تفعيل التوجيه اللوجستي'
                    : a.severity === 'warning'
                        ? '⚠️ عجز قريب عن حد الأمان'
                        : a.severity === 'watch'
                            ? '👁️ تحت المراقبة التموينية'
                            : '🟢 مخزون استراتيجي آمن';

                return `
                <div class="p-4 rounded-2xl border ${badgeCls} flex flex-col justify-between gap-3">
                    <div class="space-y-2.5">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-[10.5px] font-black px-2.5 py-0.5 rounded-full border ${pillCls}">${statusLabel}</span>
                            <span class="text-xs font-black font-mono text-slate-700">تغطية: ${a.coveragePct}%</span>
                        </div>
                        <div>
                            <div class="font-black text-sm text-slate-900">${a.commodity}</div>
                            <div class="text-[11px] font-bold text-slate-500">${a.region}</div>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-[11px] bg-white/80 p-2.5 rounded-xl border border-slate-200/80">
                            <div>
                                <div class="text-slate-400 font-bold">الطلب اليومي</div>
                                <div class="font-black text-slate-900">${a.dailyDemand}</div>
                            </div>
                            <div>
                                <div class="text-slate-400 font-bold">المخزون المتاح</div>
                                <div class="font-black text-mewa-800">${a.availableStock}</div>
                            </div>
                            <div class="col-span-2 pt-1 border-t border-slate-100 font-bold ${a.severity === 'warning' && !isRerouted ? 'text-red-700' : a.severity === 'watch' && !isRerouted ? 'text-amber-800' : 'text-emerald-700'}">
                                ${a.gapText}
                            </div>
                        </div>
                        <p class="text-[11px] font-semibold leading-relaxed text-slate-700">💡 <strong>التوصية:</strong> ${a.recommendation}</p>
                    </div>
                </div>`;
            }).join('');
        },

        renderRegionalDashboard() {
            const el = document.getElementById(this.opts.regionalDashboardId);
            if (!el) return;

            const m = this.state.mult || 1.0;
            const totalGmv = REGIONS.reduce((acc, r) => acc + Math.round(r.baseGmv * m), 0);
            const totalVol = REGIONS.reduce((acc, r) => acc + Math.round(r.baseVol * m), 0);
            const colors = ['#006837', '#c59b27', '#0284c7', '#059669', '#7c3aed', '#0d9488'];

            const barsHtml = REGIONS.map((r, idx) => {
                const gmv = Math.round(r.baseGmv * m);
                const vol = Math.round(r.baseVol * m);
                const b2b = Math.round(gmv * 0.68);
                const b2c = gmv - b2b;
                const avgPrice = vol > 0 ? Math.round(gmv / vol) : 0;
                const isSelected = this.state.selectedRegion === r.id;
                const marketsCount = r.entities.filter(e => e.type === 'market').length;
                const farmsCount = r.entities.filter(e => e.type === 'farm').length;
                const barColor = colors[idx % colors.length];

                return `
                <div onclick="SaudiMapBI.selectRegion('${r.id}')" class="cursor-pointer p-4 rounded-2xl border transition space-y-2.5 ${isSelected ? 'bg-emerald-50/70 border-mewa-700 ring-2 ring-mewa-600/20' : 'bg-slate-50/80 border-slate-200 hover:bg-white hover:border-mewa-700'}">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5">
                            <span class="w-7 h-7 rounded-lg text-white font-black text-xs flex items-center justify-center shrink-0" style="background:${barColor};">${idx + 1}</span>
                            <div>
                                <div class="font-black text-xs sm:text-sm text-slate-900">${r.name}</div>
                                <div class="text-[10.5px] text-slate-500 font-semibold">${marketsCount} أسواق نفع عام • ${farmsCount} مزارع معتمدة</div>
                            </div>
                        </div>
                        <div class="text-left">
                            <div class="font-black text-sm text-slate-900 font-mono">${gmv.toLocaleString()} ر.س</div>
                            <div class="text-[11px] font-black text-emerald-700">${vol.toLocaleString()} طن (${r.share}%)</div>
                        </div>
                    </div>
                    <div class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div class="h-2.5 rounded-full transition-all duration-500" style="width:${Math.max(6, r.share * 2.2)}%;background:${barColor};"></div>
                    </div>
                    <div class="grid grid-cols-3 gap-2 text-center text-[10.5px] font-bold pt-0.5">
                        <div class="bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-600">مزادات B2B: <strong class="text-mewa-800">${(b2b / 1000000).toFixed(2)} م.ر</strong></div>
                        <div class="bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-600">مباشر B2C: <strong class="text-amber-800">${(b2c / 1000000).toFixed(2)} م.ر</strong></div>
                        <div class="bg-white px-2 py-1 rounded-lg border border-slate-200 text-slate-600">متوسط الطن: <strong class="text-slate-900">${avgPrice.toLocaleString()} ر.س</strong></div>
                    </div>
                </div>`;
            }).join('');

            el.innerHTML = `
            <div class="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm naama-card border-t-4 border-t-emerald-700 space-y-5">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div class="flex items-center gap-3">
                        <div class="w-11 h-11 rounded-2xl bg-emerald-50 text-mewa-700 flex items-center justify-center shrink-0">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>
                        </div>
                        <div>
                            <h3 class="text-base sm:text-lg font-black text-slate-900">داشبورد حجم التداول والمبالغ لكل منطقة</h3>
                            <p class="text-xs text-slate-500">تفصيل المبالغ المالية (ر.س) والكميات المتداولة (طن) وتوزيع B2B / B2C على مستوى مناطق المملكة</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span class="px-3 py-1.5 rounded-xl bg-emerald-50 text-mewa-800 border border-emerald-200 font-black">الإجمالي: ${totalGmv.toLocaleString()} ر.س</span>
                        <span class="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 font-black">الكمية: ${totalVol.toLocaleString()} طن</span>
                    </div>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    ${barsHtml}
                </div>
            </div>`;
        },

        renderImageCharts(scale, stabilityPct) {
            const s = scale || 1.0;

            // 1. حجم الواردات اليومية للأسواق (بالطن) - SVG مضمون 100%
            const dailyEl = document.getElementById('dailySupplyChart');
            if (dailyEl && dailyEl.parentElement) {
                const days = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة (اليوم)'];
                const vals = [13200, 14100, 13800, 14600, 15100, 15800, 15450].map(v => Math.round(v * s));
                const target = Math.round(13000 * s);
                const minV = Math.round(target * 0.96);
                const maxV = Math.max(...vals, target) * 1.03;

                const W = 720, H = 225, padL = 58, padR = 24, padT = 18, padB = 30;
                const plotW = W - padL - padR, plotH = H - padT - padB;
                const xAt = i => padL + (i / (vals.length - 1)) * plotW;
                const yAt = v => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

                let yGrid = '';
                for (let g = 0; g <= 4; g++) {
                    const gv = Math.round(minV + ((maxV - minV) * g) / 4);
                    const gy = yAt(gv);
                    yGrid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#f1f5f9" stroke-width="1.2"/>
                              <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" fill="#64748b" font-family="Tajawal" font-size="10.5" font-weight="700">${gv.toLocaleString()}</text>`;
                }

                const pts = vals.map((v, i) => ({ x: xAt(i), y: yAt(v), v, label: days[i] }));
                let lineD = `M ${pts[0].x} ${pts[0].y}`;
                for (let i = 0; i < pts.length - 1; i++) {
                    const mx = (pts[i].x + pts[i + 1].x) / 2;
                    lineD += ` C ${mx} ${pts[i].y}, ${mx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`;
                }
                const areaD = `${lineD} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`;
                const targetY = yAt(target);

                const dots = pts.map(p => `
                    <g>
                        <circle cx="${p.x}" cy="${p.y}" r="5" fill="#006a38" stroke="#ffffff" stroke-width="2"/>
                        <text x="${p.x}" y="${p.y - 10}" text-anchor="middle" fill="#0f172a" font-family="Tajawal" font-size="10" font-weight="800">${p.v.toLocaleString()}</text>
                        <text x="${p.x}" y="${H - 8}" text-anchor="middle" fill="#334155" font-family="Tajawal" font-size="11" font-weight="800">${p.label}</text>
                        <title>${p.label}: ${p.v.toLocaleString()} طن</title>
                    </g>`).join('');

                dailyEl.parentElement.innerHTML = `
                <div class="flex flex-wrap items-center justify-center gap-5 text-[11px] font-bold text-slate-700 pb-2">
                    <span class="flex items-center gap-2"><span class="w-5 h-2.5 rounded-xs bg-emerald-100 border-2 border-[#006a38] inline-block"></span><span>الوارد الفعلي (طن)</span></span>
                    <span class="flex items-center gap-2"><span class="w-5 h-2.5 rounded-xs bg-amber-100 border border-dashed border-[#c49a2c] inline-block"></span><span>خط الأمان الاستراتيجي (${target.toLocaleString()} طن)</span></span>
                </div>
                <svg id="dailySupplyChart" viewBox="0 0 ${W} ${H}" class="w-full h-[225px]">
                    <defs>
                        <linearGradient id="dailyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#006a38" stop-opacity="0.22"/>
                            <stop offset="100%" stop-color="#006a38" stop-opacity="0.01"/>
                        </linearGradient>
                    </defs>
                    ${yGrid}
                    <line x1="${padL}" y1="${targetY}" x2="${W - padR}" y2="${targetY}" stroke="#c49a2c" stroke-width="2.2" stroke-dasharray="6 5"/>
                    <path d="${areaD}" fill="url(#dailyAreaGrad)"/>
                    <path d="${lineD}" fill="none" stroke="#006a38" stroke-width="3" stroke-linecap="round"/>
                    ${dots}
                </svg>`;
            }

            // 2. توزيع التوريد حسب المناطق (Donut SVG مضمون 100%)
            const donutEl = document.getElementById('regionalSupplyDonut');
            if (donutEl && donutEl.parentElement) {
                const slices = [
                    { label: 'منطقة القصيم', pct: 28, color: '#006a38' },
                    { label: 'الرياض والخرج', pct: 26, color: '#b5891b' },
                    { label: 'المنطقة الشرقية', pct: 18, color: '#0284c7' },
                    { label: 'حائل والجوف', pct: 16, color: '#059669' },
                    { label: 'مكة والجنوب', pct: 12, color: '#d97706' }
                ];
                const cx = 110, cy = 95, r = 68, circ = 2 * Math.PI * r;
                let offset = 0;
                const arcs = slices.map(sl => {
                    const dash = (sl.pct / 100) * circ;
                    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${sl.color}" stroke-width="26" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${sl.label}: ${sl.pct}%</title></circle>`;
                    offset += dash;
                    return seg;
                }).join('');

                donutEl.parentElement.innerHTML = `
                <svg id="regionalSupplyDonut" viewBox="0 0 220 190" class="w-full h-full mx-auto">
                    ${arcs}
                    <circle cx="${cx}" cy="${cy}" r="48" fill="#ffffff"/>
                    <text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="#0f172a" font-family="Tajawal" font-size="16" font-weight="900">100%</text>
                    <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#64748b" font-family="Tajawal" font-size="10" font-weight="700">توريد المملكة</text>
                </svg>`;
            }

            // 3. مؤشر استقرار أسعار السلع الاستراتيجية (آخر 30 يوماً) - SVG مضمون 100%
            const priceEl = document.getElementById('strategicPriceChart');
            if (priceEl && priceEl.parentElement) {
                const pill = document.getElementById('strategic-stability-pill');
                if (pill && stabilityPct) pill.innerText = `معدل ثبات الأسعار ${stabilityPct}%`;

                const days = ['يوم 1', 'يوم 5', 'يوم 10', 'يوم 15', 'يوم 20', 'يوم 25', 'اليوم 30'];
                const series = [
                    { name: 'الطماطم المحمية', color: '#dc2626', data: [98.2, 98.8, 99.1, 98.4, 98.9, 99.3, 98.7] },
                    { name: 'البطاطس (سبونتا)', color: '#d97706', data: [99.0, 98.7, 98.9, 99.2, 99.1, 98.8, 99.0] },
                    { name: 'البصل المحلي', color: '#7c3aed', data: [97.4, 97.9, 98.1, 97.8, 98.3, 98.5, 98.2] },
                    { name: 'الخيار', color: '#006a38', data: [98.5, 98.1, 98.6, 98.9, 98.4, 98.7, 98.6] }
                ];
                const W = 900, H = 185, padL = 48, padR = 24, padT = 16, padB = 30;
                const plotW = W - padL - padR, plotH = H - padT - padB;
                const xAt = i => padL + (i / (days.length - 1)) * plotW;
                const yAt = v => padT + plotH - ((v - 96) / 4) * plotH;

                let grid = '';
                [96, 97, 98, 99, 100].forEach(gv => {
                    const gy = yAt(gv);
                    grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#f1f5f9" stroke-width="1.2"/>
                             <text x="${padL - 8}" y="${gy + 4}" text-anchor="end" fill="#64748b" font-family="Tajawal" font-size="10" font-weight="700">${gv}%</text>`;
                });

                const xLabels = days.map((d, i) => `<text x="${xAt(i)}" y="${H - 8}" text-anchor="middle" fill="#475569" font-family="Tajawal" font-size="10.5" font-weight="800">${d}</text>`).join('');

                const linesSvg = series.map(sr => {
                    const dPath = sr.data.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(v)}`).join(' ');
                    const pts = sr.data.map((v, i) => `<circle cx="${xAt(i)}" cy="${yAt(v)}" r="3.8" fill="${sr.color}" stroke="#fff" stroke-width="1.5"><title>${sr.name} (${days[i]}): ${v}%</title></circle>`).join('');
                    return `<path d="${dPath}" fill="none" stroke="${sr.color}" stroke-width="2.5" stroke-linecap="round"/>${pts}`;
                }).join('');

                const legendHtml = series.map(sr => `
                    <span class="flex items-center gap-2">
                        <span class="w-3 h-3 rounded-full inline-block shrink-0" style="background:${sr.color};"></span>
                        <span>${sr.name}</span>
                    </span>`).join('');

                priceEl.parentElement.innerHTML = `
                <svg id="strategicPriceChart" viewBox="0 0 ${W} ${H}" class="w-full h-[185px]">
                    ${grid}
                    ${xLabels}
                    ${linesSvg}
                </svg>
                <div class="flex flex-wrap items-center justify-center gap-6 text-xs font-bold text-slate-700 pt-2">
                    ${legendHtml}
                </div>`;
            }
        }
    };

    global.SaudiMapBI = SaudiMapBI;
})(window);
