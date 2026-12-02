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

    // Proposal 1: Early Warning Supply Deficit Alerts
    const EARLY_WARNING_ALERTS = [
        {
            id: 'ew-1',
            severity: 'warning',
            commodity: 'طماطم محمية',
            region: 'منطقة مكة المكرمة وجدة',
            coveragePct: 103,
            safetyHours: 36,
            recommendation: 'إعادة توجيه 180 طن فائض من مزارع الخرج والقصيم إلى سوق جدة المركزي خلال 9 ساعات'
        },
        {
            id: 'ew-2',
            severity: 'watch',
            commodity: 'بصل محلي',
            region: 'منطقة عسير والجنوب',
            coveragePct: 108,
            safetyHours: 44,
            recommendation: 'تفعيل شحنة دعم مبردة (95 طن) من مستودعات حائل عبر مسار B2B السريع'
        },
        {
            id: 'ew-3',
            severity: 'healthy',
            commodity: 'بطاطس سبونتا وخيار',
            region: 'منطقة الرياض والشرقية',
            coveragePct: 126,
            safetyHours: 96,
            recommendation: 'وفرة استراتيجية آمنة — لا يلزم تدخل تمويني عاجل'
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
            this.updateQuickRegionButtons();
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

                const primaryTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                    subdomains: 'abcd',
                    attribution: '&copy; OpenStreetMap &copy; CARTO',
                    maxZoom: 19
                }).addTo(this.map);

                let switchedFallback = false;
                primaryTiles.on('tileerror', () => {
                    if (switchedFallback) return;
                    switchedFallback = true;
                    this.map.removeLayer(primaryTiles);
                    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
                        attribution: '&copy; Esri',
                        maxZoom: 18
                    }).addTo(this.map);
                });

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
