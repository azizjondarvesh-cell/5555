// =========================================================================
// МУҲАРРИКИ 4D ORBITAL SATELLITE ENGINE (ЗАМИН + 1,000 СИТОРА + МОҲВОРАИ 10-ҚИСМА)
// =========================================================================
class OrbitalSatellite4D {
    constructor(canvas, themeColor = '#00f5d4', satName = 'SOMONI-1') {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.themeColor = themeColor;
        this.satName = satName;
        this.explode = 0;       // Аз 0 то 1 ҳангоми скролл бо мушак
        this.rotY = -0.35;      // Гардиши 360° бо муш
        this.rotX = 0.22;
        this.time = 0;
        this.laserPulse = 0;    // Лазери сканкунӣ
        this.auroraOn = true;   // Шафақи қутбӣ

        // 450 ситораи дурахшон дар фазои кайҳон
        this.stars = [];
        for (let i = 0; i < 450; i++) {
            this.stars.push({
                x: Math.random() * 1400,
                y: Math.random() * 900,
                r: 0.6 + Math.random() * 1.8,
                blink: Math.random() * Math.PI * 2
            });
        }
    }

    resize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width || 700;
        this.canvas.height = rect.height || 550;
    }

    project(x, y, z, cx, cy) {
        const cosY = Math.cos(this.rotY);
        const sinY = Math.sin(this.rotY);
        const cosX = Math.cos(this.rotX);
        const sinX = Math.sin(this.rotX);

        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;

        const fov = 580;
        const scale = fov / (fov + z2 + 340);
        return { px: cx + x1 * scale, py: cy + y2 * scale, scale };
    }

    drawBox3D(cx, cy, x, y, z, w, h, fill, stroke, label = "") {
        const ctx = this.ctx;
        const p = this.project(x, y, z, cx, cy);
        const sw = w * p.scale;
        const sh = h * p.scale;

        ctx.fillStyle = fill;
        ctx.fillRect(p.px - sw / 2, p.py - sh / 2, sw, sh);

        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.6;
            ctx.strokeRect(p.px - sw / 2, p.py - sh / 2, sw, sh);
        }

        if (label && p.scale > 0.55) {
            ctx.fillStyle = '#ffffff';
            ctx.font = `bold ${Math.round(10 * p.scale)}px Orbitron, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillText(label, p.px, p.py + 4);
        }
    }

    render(speedMult = 1) {
        if (!this.canvas.width) this.resize();
        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;
        const cx = W / 2;
        const cy = H / 2 - 20;
        const e = this.explode;

        this.time += 0.025 * speedMult;
        if (this.laserPulse > 0) this.laserPulse *= 0.94;

        ctx.clearRect(0, 0, W, H);

        // 1. Ситораҳои дурахшони кайҳон
        this.stars.forEach(s => {
            const alpha = 0.35 + Math.sin(this.time * 2 + s.blink) * 0.45;
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, alpha)})`;
            ctx.beginPath();
            ctx.arc(s.x % W, s.y % H, s.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 2. Уфуқи Сайёраи Замин ва Шафақи Қутбӣ (Дар поёни экран)
        const earthGrad = ctx.createRadialGradient(cx, H + 260, 180, cx, H + 260, 460);
        earthGrad.addColorStop(0, '#0284c7');
        earthGrad.addColorStop(0.65, '#0369a1');
        earthGrad.addColorStop(0.85, this.auroraOn ? '#00f5d4' : '#38bdf8');
        earthGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = earthGrad;
        ctx.beginPath();
        ctx.arc(cx, H + 260, 460, 0, Math.PI * 2);
        ctx.fill();

        // 3. Шуои Лазерии Сканкунии Замин (Ҳангоми пахши тугмаи Лазер)
        if (this.laserPulse > 0.05) {
            const pDish = this.project(0, 75 + e * 65, 0, cx, cy);
            ctx.strokeStyle = `rgba(255, 0, 85, ${this.laserPulse})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(pDish.px, pDish.py);
            ctx.lineTo(cx, H);
            ctx.stroke();
        }

        // Ҷойивазкунии 10 қисми дохилии моҳвора ҳангоми скролл (Exploded Stack)
        const wingDist = 145 + e * 115;

        // 4. ПАНЕЛҲОИ ОФТОБИИ ТИЛЛОӢ (ЧАП ВА РОСТ)
        this.drawBox3D(cx, cy, -wingDist, 0, 0, 165, 58, '#1e3a8a', '#ffb703', 'SOLAR ARRAY L');
        this.drawBox3D(cx, cy, wingDist, 0, 0, 165, 58, '#1e3a8a', '#ffb703', 'SOLAR ARRAY R');

        // 5. ЯДРОИ ЭНЕРГЕТИКӢ ВА ПРОТСЕССОРИ КВАНТӢ (ДАР ДОХИЛ)
        if (e > 0.08) {
            this.drawBox3D(cx, cy, 0, -e * 38, 25, 64, 48, '#ffb703', '#ffffff', 'CORE AI');
            this.drawBox3D(cx, cy, 0, e * 38, -25, 58, 42, '#ff0055', '#00f5d4', 'REACTOR');
        }

        // 6. КОРПУСИ АСОСИИ ТИТАНИИ МОҲВОРА (MAIN BUS)
        this.drawBox3D(cx, cy, 0, -e * 15, 0, 92, 105, 'rgba(15, 23, 42, 0.92)', this.themeColor, this.satName);

        // 7. АНТЕНАИ МОҲВОРАИИ БОЛОӢ (HIGH-GAIN DISH)
        const antY = -85 - e * 85;
        this.drawBox3D(cx, cy, 0, antY, 0, 74, 22, '#334155', '#ffb703', 'LASER LINK');

        // 8. КАМЕРАИ 16K-И ЗАМИНШИНОСӢ ВА ТЕЛЕСКОП (ПОЁН)
        const camY = 82 + e * 85;
        this.drawBox3D(cx, cy, 0, camY, 0, 62, 46, '#090d16', '#00f5d4', '16K OPTICS');

        // Хатти лазерии меҳвари марказӣ ҳангоми разбор
        if (e > 0.05) {
            const pTop = this.project(0, antY, 0, cx, cy);
            const pBot = this.project(0, camY, 0, cx, cy);
            ctx.strokeStyle = 'rgba(0, 245, 212, 0.5)';
            ctx.setLineDash();
            ctx.beginPath();
            ctx.moveTo(pTop.px, pTop.py);
            ctx.lineTo(pBot.px, pBot.py);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
}
// =========================================================================
// 1. ПАЙВАСТ КАРДАНИ 4D МОҲВОРА БА МУШАК (SCROLL) ВА ГАРДИШИ 360° БО МУШ
// =========================================================================
const spaceCanvas = document.getElementById('space4DCanvas');
const mainSat4D = new OrbitalSatellite4D(spaceCanvas, '#00f5d4', 'SOMONI-1');

window.addEventListener('resize', () => mainSat4D.resize());
mainSat4D.resize();

let targetSatExp = 0;
let satDragging = false;
let lastSatX = 0;
let lastSatY = 0;
let globalSpeedMult = 1;

spaceCanvas.addEventListener('mousedown', e => {
    satDragging = true;
    lastSatX = e.clientX;
    lastSatY = e.clientY;
});
window.addEventListener('mouseup', () => satDragging = false);
window.addEventListener('mousemove', e => {
    if (satDragging) {
        mainSat4D.rotY += (e.clientX - lastSatX) * 0.008;
        mainSat4D.rotX += (e.clientY - lastSatY) * 0.008;
        lastSatX = e.clientX;
        lastSatY = e.clientY;
    }
});

window.addEventListener('scroll', () => {
    const stage = document.getElementById('orbital-4d-cinema');
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const maxScroll = stage.offsetHeight - window.innerHeight;

    if (rect.top <= 0 && maxScroll > 0) {
        targetSatExp = Math.min(1, Math.max(0, Math.abs(rect.top) / maxScroll));
    } else if (rect.top > 0) {
        targetSatExp = 0;
    }
});

function animateOrbitalLoop() {
    requestAnimationFrame(animateOrbitalLoop);
    if (!satDragging) mainSat4D.rotY += 0.005 * globalSpeedMult;
    mainSat4D.explode += (targetSatExp - mainSat4D.explode) * 0.1;
    mainSat4D.render(globalSpeedMult);

    const pct = Math.round(mainSat4D.explode * 100);
    document.getElementById('satExplodeHud').textContent = `${pct}%`;

    const partHud = document.getElementById('satPartHud');
    if (pct < 20) partHud.textContent = "Моҳвораи пурраи SOMONI-1 (Парвоз)";
    else if (pct < 55) partHud.textContent = "Панелҳои Офтобии 18-Метра ва Камераи 16K";
    else if (pct < 85) partHud.textContent = "Ядрои AI Core ва Реактори Энергетикӣ";
    else partHud.textContent = "100% Разбори 4D — Ҳамаи 10 Қисм Кушода Шуданд!";
}
animateOrbitalLoop();

// =========================================================================
// 2. ПУЛТИ ИДОРАКУНИИ ПАРВОЗ ВА РАДАРИ ЗИНДАИ ТОҶИКИСТОН
// =========================================================================
const radarCanvas = document.getElementById('radarMapCanvas');
const rCtx = radarCanvas.getContext('2d');
let radarAngle = 0;
let regionIdx = 0;

const tajikRegions = [
    { name: "ВОДИИ ҲИСОР ВА ДУШАНБЕ", glacier: "98.4% (Устувор)", nurek: "910.5 м", net: "10.4 Гбит/с" },
    { name: "ПИРЯХИ ФЕДЧЕНКО (ПОМИР)", glacier: "99.1% (Назорати 24/7)", nurek: "910.8 м", net: "8.9 Гбит/с" },
    { name: "ВИЛОЯТИ СУҒД ВА БАҲРИ ТОҶИК", glacier: "97.8% (Муътадил)", nurek: "910.2 м", net: "11.2 Гбит/с" },
    { name: "ВОДИИ ВАХШ ВА НОРАК", glacier: "98.6% (Аъло)", nurek: "911.0 м", net: "10.8 Гбит/с" }
];

function updateOrbitSpeed(val) {
    globalSpeedMult = parseFloat(val);
    document.getElementById('orbitSpeedLabel').textContent = `${val}x`;
}

function fireLaserScan() {
    mainSat4D.laserPulse = 1.5;
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.5);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
    } catch (e) {}
}

function toggleAuroraWave() {
    mainSat4D.auroraOn = !mainSat4D.auroraOn;
}

function switchTargetRegion() {
    regionIdx = (regionIdx + 1) % tajikRegions.length;
    const reg = tajikRegions[regionIdx];
    document.getElementById('scanRegionName').textContent = reg.name;
    document.getElementById('glacierData').textContent = reg.glacier;
    document.getElementById('nurekData').textContent = reg.nurek;
    document.getElementById('netData').textContent = reg.net;
    fireLaserScan();
}

function drawRadarLoop() {
    requestAnimationFrame(drawRadarLoop);
    if (!radarCanvas.width) {
        const rect = radarCanvas.parentElement.getBoundingClientRect();
        radarCanvas.width = rect.width || 500;
        radarCanvas.height = rect.height || 340;
    }

    const W = radarCanvas.width;
    const H = radarCanvas.height;
    const cx = W / 2;
    const cy = H / 2 - 10;
    radarAngle += 0.03;

    rCtx.fillStyle = 'rgba(3, 7, 18, 0.25)';
    rCtx.fillRect(0, 0, W, H);

    // Доираҳои радар
    rCtx.strokeStyle = 'rgba(0, 245, 212, 0.25)';
    rCtx.lineWidth = 1;
    [45, 90, 135].forEach(rad => {
        rCtx.beginPath();
        rCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        rCtx.stroke();
    });

    // Шуои чархзанандаи радар
    rCtx.strokeStyle = '#00f5d4';
    rCtx.lineWidth = 2.5;
    rCtx.beginPath();
    rCtx.moveTo(cx, cy);
    rCtx.lineTo(cx + Math.cos(radarAngle) * 135, cy + Math.sin(radarAngle) * 135);
    rCtx.stroke();

    // Нуқтаи Душанбе дар марказ
    rCtx.fillStyle = '#ffb703';
    rCtx.beginPath();
    rCtx.arc(cx, cy, 5, 0, Math.PI * 2);
    rCtx.fill();
}
drawRadarLoop();

// =========================================================================
// 3. ФЛОТИ 6 МОҲВОРА ВА УТОҚИ 4D БАРОИ ҲАР ЯК МОҲВОРА
// =========================================================================
const satelliteFleet = [
    {
        id: 1,
        name: "SOMONI-1 (Назорати Иқлим ва Пиряхҳо)",
        code: "SOMONI-1",
        color: "#00f5d4",
        orbit: "540 км (Синхронӣ)",
        desc: "Моҳвораи асосии Ҷумҳурии Тоҷикистон барои омӯзиши пиряхҳои Помир, обанборҳо ва пешгӯии обу ҳаво."
    },
    {
        id: 2,
        name: "PAMIR-NET 6G (Интернети Моҳвораӣ)",
        code: "PAMIR-6G",
        color: "#ffb703",
        orbit: "620 км (LEO Constellation)",
        desc: "Таъмини тамоми деҳаҳои дурдасти кӯҳистони Тоҷикистон бо интернети баландсуръати бесим."
    },
    {
        id: 3,
        name: "KHATLON-AGRO EYE (Кишоварзии Ҳушманд)",
        code: "AGRO-EYE",
        color: "#00e676",
        orbit: "490 км",
        desc: "Таҳлили ҳосилнокии заминҳо, назорати обёрӣ ва муҳофизати боғу киштзорҳо аз фазо."
    }
];

const fleetGrid = document.getElementById('satelliteFleetGrid');
if (fleetGrid) {
    satelliteFleet.forEach(s => {
        const card = document.createElement('div');
        card.className = 'sat-card';
        card.onclick = () => openSatModal(s);
        card.innerHTML = `
            <span class="sat-tag"><i class="fas fa-satellite"></i> 4D ORBITAL TWIN</span>
            <h3>${s.name}</h3>
            <p>${s.desc}</p>
            <div style="color:#00f5d4; font-family:'Orbitron',sans-serif; font-size:13px;">Мадор: ${s.orbit} →</div>
        `;
        fleetGrid.appendChild(card);
    });
}

let modalSatObj = null;
let modalSatAnim = null;

function openSatModal(sat) {
    const modal = document.getElementById('sat4DModal');
    modal.style.display = 'flex';
    document.getElementById('modalSatSlider').value = 60;
    document.getElementById('modalSatPct').textContent = '60%';

    document.getElementById('modalSatSpecs').innerHTML = `
        <span class="sat-tag">4D SATELLITE INSPECTOR</span>
        <h2 style="font-family:'Orbitron',sans-serif; font-size:23px; color:#ffb703; margin:10px 0;">${sat.name}</h2>
        <p style="color:#cbd5e1; font-size:16px; line-height:1.6; margin-bottom:15px;">${sat.desc}</p>
        <div style="background:rgba(0,245,212,0.1); border-left:4px solid #00f5d4; padding:12px; margin-bottom:18px;">
            🛰️ Баландии мадор: <b>${sat.orbit}</b><br>
            ⚡ Иқтидори панелҳо: <b>24,000 Ватт</b>
        </div>
        <button class="btn-space-gold" style="width:100%; text-align:center;" onclick="fireLaserScan()">
            <i class="fas fa-crosshairs"></i> САНҶИШИ ЛАЗЕРИИ ИН МОҲВОРА
        </button>
    `;

    const mCanvas = document.getElementById('modalSatCanvas');
    modalSatObj = new OrbitalSatellite4D(mCanvas, sat.color, sat.code);
    modalSatObj.resize();
    modalSatObj.explode = 0.6;

    const mLeft = document.querySelector('.modal-left');
    mLeft.onwheel = e => {
        e.preventDefault();
        const slider = document.getElementById('modalSatSlider');
        let val = parseInt(slider.value) + (e.deltaY > 0 ? 8 : -8);
        val = Math.min(100, Math.max(0, val));
        slider.value = val;
        setModalSatExp(val);
    };

    cancelAnimationFrame(modalSatAnim);
    function loopSatModal() {
        if (modal.style.display !== 'flex') return;
        modalSatAnim = requestAnimationFrame(loopSatModal);
        modalSatObj.rotY += 0.01;
        modalSatObj.render(1.5);
    }
    loopSatModal();
}

function setModalSatExp(val) {
    document.getElementById('modalSatPct').textContent = `${val}%`;
    if (modalSatObj) modalSatObj.explode = val / 100;
}

function closeSatModal() {
    document.getElementById('sat4DModal').style.display = 'none';
    cancelAnimationFrame(modalSatAnim);
}
