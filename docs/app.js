/* 3D Car Mechanics & Maintenance Lab — Main Application Controller
 * Connects Three.js 3D Engine (scene3d.js), Vehicle Specs (vehicles.js),
 * Live CVT vs 6-Speed AT Kinematics, and SVG Visual Part-Wear Cross-Sections.
 */
import { CarMechanics3D } from "./scene3d.js";

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString("en-US");

const PART_INFO = {
  engine_block: {
    title: "4-Stroke Inline-4 Engine Block & Pistons",
    how: "Converts fuel energy into crankshaft torque via 4 strokes (720° crank rotation): 1) Intake (cyan downward stroke draws air), 2) Compression (amber upward squeeze), 3) Power (spark ignites mixture, driving piston down), 4) Exhaust (upward stroke expels burnt gas).",
    diff: "2015 Mobilio L15Z1 uses 1.5L SOHC 16V i-VTEC port injection (10.3:1). 2014 CX-5 SKYACTIV-G uses 2.0/2.5L DOHC high-compression 13.0:1 direct injection with domed cavity pistons and a 4-2-1 long exhaust header."
  },
  spark_plugs: {
    title: "Iridium Spark Plugs & Ignition Coils (×4)",
    how: "Each coil transforms 12V battery power into >25,000 volts, jumping a hot plasma spark across the 1.1 mm iridium gap right before Top Dead Center (firing order 1-3-4-2).",
    diff: "Mobilio uses NGK DIFR6D13 iridium (80–100k km). CX-5 SKYACTIV-G uses 14 mm NGK Laser Iridium PE5S-18-110 (up to 120k km) engineered for 13:1 cylinder pressure."
  },
  oil_pan: {
    title: "Engine Oil Sump & Pump (SAE 0W-20)",
    how: "Pressurized oil forms a hydrodynamic film between crankshaft bearings, cools piston undersides, actuates VTEC/VVT cam phasers, and tensions the timing chain.",
    diff: "Mobilio holds 3.6 L with filter; CX-5 holds 4.2 L (2.0L) or 4.5 L (2.5L). Overdue oil oxidizes into dark carbon sludge."
  },
  oil_filter: {
    title: "Spin-On Engine Oil Filter",
    how: "Oil enters outer perimeter holes, passes through pleated synthetic/cellulose media trapping >20-micron metal & soot particles, and exits the threaded center core.",
    diff: "If neglected past 10,000 km, clogged pleats spike pressure and pop open the internal spring bypass valve — sending dirty unfiltered oil straight into engine bearings!"
  },
  air_box: {
    title: "Engine Air Intake & Cabin AC Filters",
    how: "Blocks abrasive road silica dust before the throttle body & cylinders, while the cabin filter behind the glovebox cleans HVAC evaporator air.",
    diff: "Mobilio engine air filter every 30k km (20k dusty); CX-5 every 48–50k km (30k dusty). Cabin filters clog fast in humid urban traffic (15–20k km)."
  },
  belt_drive: {
    title: "Serpentine Accessory Drive Belt",
    how: "Driven by the crankshaft front pulley to spin the alternator (charging 12V battery), AC compressor, and water pump.",
    diff: "CX-5 SKYACTIV uses dual belts (main 6PK belt with hydraulic auto-tensioner + stretch water-pump belt); check CX-5 tensioner for oil weep around 50–70k km!"
  },
  radiator: {
    title: "Radiator, Electric Fan & Long-Life Coolant",
    how: "Circulates ethylene-glycol coolant through cylinder water jackets to absorb combustion heat, shedding it through aluminum radiator fins.",
    diff: "Mobilio uses Honda Type 2 Blue coolant (4.65 L). CX-5 uses Mazda FL22 Green coolant (6.8 L, 10-yr/192k first fill — due now by age on any 2014 CX-5!)."
  },
  torque_converter: {
    title: "Torque Converter & Lock-Up Clutch",
    how: "Replaces a manual clutch: engine spins the Red Impeller, flinging oil into the Blue Turbine via the Gold Stator (multiplying launch torque ~2×). At cruising speed, the Green Lock-Up Clutch clamps mechanically for zero slip!",
    diff: "Mobilio locks above ~22 km/h. Mazda SKYACTIV-Drive uses a tiny fluid coupling and clamps a multi-plate wet lock-up clutch above just ~10–12 km/h (>80% of driving)!"
  },
  transmission: {
    title: "Transmission Core (CVT Variator vs 6-Speed Planetary AT)",
    how: "Multiplies engine torque for launch and lowers engine RPM at highway cruise.",
    diff: "2015 Mobilio CVT squeezes conical steel pulleys on a segmented steel push-belt in HCF-2 oil (infinite stepless ratios 2.53–0.41). 2014 CX-5 6AT locks compound planetary gearsets via 5 multi-plate clutches in Blue ATF-FZ (6 crisp mechanical steps 3.55–0.60)."
  },
  brakes: {
    title: "Differential, Axles & Hydraulic Brakes",
    how: "Final drive ring gear multiplies gearbox torque and splits it to left/right CV half-shafts. Pressing the brake pedal pushes DOT 3/4 hydraulic fluid to clamp friction pads onto spinning rotors.",
    diff: "2015 Mobilio uses Front Ventilated Discs + Rear Drum brakes. 2014 CX-5 uses 4-Wheel Disc brakes (ventilated front, solid rear)."
  }
};

const STATE = {
  carId: "mobilio_2015",
  speedKmh: 45,
  throttlePct: 35,
  brakePct: 0,
  manualCvt: false,
  manualCvtRatio: 1.45,
  manualAt: false,
  manualAtGear: 1,
  odoKm: 12000,
  severeMode: false,
  // Stores odometer km when each maintenance item was last serviced (default 0)
  lastServicedKm: { mobilio_2015: {}, cx5_2014: {} },
  selectedPart: "transmission",
  scene3d: null
};

function currentVehicle() {
  return window.VEHICLE_DATA[STATE.carId];
}

function getItemAgeKm(itemId) {
  const last = STATE.lastServicedKm[STATE.carId][itemId] || 0;
  return Math.max(0, STATE.odoKm - last);
}

function getItemInterval(item) {
  return STATE.severeMode ? item.severeKm : item.intervalKm;
}

function computeWearMap() {
  const v = currentVehicle();
  const partMaxRatio = {};
  let dueCount = 0;
  for (const item of v.maintenance) {
    const age = getItemAgeKm(item.id);
    const limit = getItemInterval(item);
    const ratio = age / limit;
    if (ratio >= 0.85) dueCount++;
    partMaxRatio[item.part3d] = Math.max(partMaxRatio[item.part3d] || 0, ratio);
  }
  return { partMaxRatio, dueCount };
}

/* ==================== KINEMATICS: CVT vs 6-SPEED AT ==================== */
function computeKinematicsForCar(carId, speedKmh, throttlePct) {
  const v = window.VEHICLE_DATA[carId];
  const tireCircM = carId === "mobilio_2015" ? 1.93 : 2.26; // 185/65R15 vs 225/65R17
  const wheelRpm = (speedKmh * 1000 / 60) / tireCircM;
  const fd = v.specs.finalDrive;

  if (carId === "mobilio_2015") {
    // CVT kinematics
    let ratio;
    if (STATE.carId === "mobilio_2015" && STATE.manualCvt) {
      ratio = STATE.manualCvtRatio;
    } else if (speedKmh < 3) {
      ratio = v.specs.maxRatio;
    } else {
      // Target engine RPM depends smoothly on throttle load (1,400 light cruise -> 4,800 WOT)
      const targetRpm = 1150 + throttlePct * 34 + Math.min(900, speedKmh * 7.5);
      const rawRatio = targetRpm / Math.max(1, wheelRpm * fd);
      ratio = Math.max(v.specs.minRatio, Math.min(v.specs.maxRatio, rawRatio));
    }
    const locked = speedKmh >= v.specs.lockupSpeedKmh;
    const slipMult = speedKmh < 2 ? 1.0 : (locked ? 1.0 : 1.16);
    const rpm = speedKmh < 2
      ? v.specs.idleRpm + throttlePct * 12
      : Math.min(v.specs.redlineRpm, Math.max(v.specs.idleRpm + 200, wheelRpm * fd * ratio * slipMult));
    return { rpm, wheelRpm, ratio, gear: "D", gearNum: 1, locked, clutchesTxt: "Conical Variator + Push-Belt" };
  } else {
    // 6-Speed Stepped Automatic (Mazda FW6A-EL)
    const ratios = v.specs.gearRatios;
    let gNum = 1;
    if (STATE.carId === "cx5_2014" && STATE.manualAt) {
      gNum = STATE.manualAtGear;
    } else {
      // Shift thresholds shift higher with heavier throttle!
      const shiftBias = 1 + (throttlePct / 100) * 0.65;
      const upshifts = [18, 34, 52, 72, 95].map(s => s * shiftBias);
      gNum = 1;
      for (let i = 0; i < upshifts.length; i++) {
        if (speedKmh >= upshifts[i]) gNum = i + 2;
      }
    }
    const ratio = gNum === 0 ? 0 : (gNum < 0 ? v.specs.reverseRatio : ratios[gNum - 1]);
    const locked = gNum >= 1 && speedKmh >= v.specs.lockupSpeedKmh;
    const slipMult = gNum === 0 ? 0 : (locked ? 1.0 : 1.18);
    const rpm = (speedKmh < 2 || gNum === 0)
      ? v.specs.idleRpm + throttlePct * 15
      : Math.min(v.specs.redlineRpm, Math.max(v.specs.idleRpm + 150, wheelRpm * fd * ratio * slipMult));

    const clutchNames = {
      "-1": "Reverse: C3 + B2",
      "0": "Neutral: All Clutches Open",
      "1": "1st Gear (3.55:1): C1 + B2",
      "2": "2nd Gear (2.02:1): C1 + B1",
      "3": "3rd Gear (1.45:1): C1 + C3",
      "4": "4th Direct (1.00:1): C1 + C2",
      "5": "5th Overdrive (0.71:1): C2 + C3",
      "6": "6th Overdrive (0.60:1): C2 + B1"
    };
    const gearLabel = gNum < 0 ? "R" : (gNum === 0 ? "N" : `${gNum}${["st","nd","rd","th","th","th"][gNum-1]}`);
    return { rpm, wheelRpm, ratio, gear: gearLabel, gearNum: gNum, locked, clutchesTxt: clutchNames[String(gNum)] };
  }
}

/* ==================== UPDATE 3D & HUD ==================== */
function syncSimulation() {
  const v = currentVehicle();
  const k = computeKinematicsForCar(STATE.carId, STATE.speedKmh, STATE.throttlePct);

  if (STATE.scene3d) {
    STATE.scene3d.engineRpm = k.rpm;
    STATE.scene3d.outputRpm = k.wheelRpm * 2.2;
    STATE.scene3d.currentRatio = Math.max(0.4, k.ratio || 1.0);
    STATE.scene3d.activeGear = k.gearNum;
    STATE.scene3d.isLockedUp = k.locked;
    STATE.scene3d.brakePressure = STATE.brakePct;
  }

  $("hudRpm").innerHTML = `${fmt(k.rpm)} <span style="font-size:11px;color:#94A3B8;">rpm</span>`;
  $("hudEngineCode").textContent = STATE.carId === "mobilio_2015" ? "L15Z1 1.5L i-VTEC" : "SKYACTIV-G 13:1 DOHC";
  $("hudRatioTitle").textContent = STATE.carId === "mobilio_2015" ? "CVT Pulley Ratio" : "6AT Active Gear";
  $("hudRatio").textContent = STATE.carId === "mobilio_2015" ? `${k.ratio.toFixed(2)} : 1` : `${k.gear} (${k.ratio.toFixed(2)})`;
  $("hudGearSub").textContent = k.clutchesTxt;
  $("hudSpeed").innerHTML = `${fmt(STATE.speedKmh)} <span style="font-size:11px;color:#94A3B8;">km/h</span>`;
  $("hudWheelRpm").textContent = `Wheel ${fmt(k.wheelRpm)} rpm`;
  $("hudLockup").textContent = STATE.speedKmh < 2 ? "IDLE STANDBY" : (k.locked ? "LOCKED 1:1 ✓" : "FLUID TORQUE ×");
  $("hudLockup").style.color = k.locked ? "#10B981" : "#F59E0B";
  $("hudFluidName").textContent = STATE.carId === "mobilio_2015" ? "Honda HCF-2 Fluid" : "Mazda Blue ATF-FZ";

  $("activeClutchesNote").textContent = k.clutchesTxt;
  if (!STATE.manualAt && STATE.carId === "cx5_2014") {
    document.querySelectorAll("#gearButtons .gear-btn").forEach(b => {
      b.classList.toggle("active", parseInt(b.dataset.g, 10) === k.gearNum);
    });
  }
  drawComparisonChart();
}

/* ==================== SELECTED PART INSPECTOR ==================== */
function renderPartInspector(partId) {
  STATE.selectedPart = partId;
  const info = PART_INFO[partId] || PART_INFO.transmission;
  const v = currentVehicle();
  const { partMaxRatio } = computeWearMap();
  const r = partMaxRatio[partId] || 0;

  $("partTitle").textContent = info.title;
  $("partDesc").innerHTML = `<strong>How it works:</strong> ${info.how}<br/><br/><strong>Mobilio vs CX-5:</strong> ${info.diff}`;

  const hb = $("partHealthBadge");
  if (r >= 1.02) {
    hb.textContent = `OVERDUE (${Math.round(r * 100)}% life used)`;
    hb.className = "badge red";
  } else if (r >= 0.82) {
    hb.textContent = `DUE SOON (${Math.round(r * 100)}%)`;
    hb.className = "badge amber";
  } else {
    hb.textContent = `Fresh / OK (${Math.round(r * 100)}% interval)`;
    hb.className = "badge green";
  }

  const related = v.maintenance.filter(m => m.part3d === partId);
  $("partServiceNote").innerHTML = related.length
    ? related.map(m => `🔧 <strong>${m.name}:</strong> every <b>${fmt(getItemInterval(m))} km</b> (${m.qty} · ${m.spec})`).join("<br/>")
    : `🔧 Internal mechanical assembly — protected by clean engine oil / transmission fluid changes.`;
}

/* ==================== TAB 2: CVT VS 6AT RPM TELEMETRY CANVAS ==================== */
function drawComparisonChart() {
  const canvas = $("cvtVsAtCanvas");
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 640;
  const h = canvas.clientHeight || 220;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  ctx.fillStyle = "#090E1A";
  ctx.fillRect(0, 0, w, h);

  const padL = 48, padR = 46, padT = 18, padB = 30;
  const pw = w - padL - padR, ph = h - padT - padB;
  const maxSpd = 140, maxRpm = 5600;
  const xOf = s => padL + (s / maxSpd) * pw;
  const yOf = r => padT + (1 - r / maxRpm) * ph;

  // Shaded Mazda SKYACTIV >10 km/h lock-up region
  ctx.fillStyle = "rgba(16, 185, 129, 0.06)";
  ctx.fillRect(xOf(10), padT, xOf(140) - xOf(10), ph);

  // Gridlines
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#94A3B8";
  ctx.font = "10.5px Inter, sans-serif";
  [1000, 2000, 3000, 4000, 5000].forEach(rpm => {
    const y = yOf(rpm);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + pw, y); ctx.stroke();
    ctx.fillText(`${rpm}`, 8, y + 3);
  });
  [0, 20, 40, 60, 80, 100, 120, 140].forEach(s => {
    const x = xOf(s);
    ctx.fillText(`${s}`, x - 8, h - 9);
  });
  ctx.fillText("km/h", w - 32, h - 9);

  // Plot Mobilio CVT curve (smooth stepless blue)
  ctx.strokeStyle = "#3B82F6";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let s = 0; s <= maxSpd; s += 1) {
    const k = computeKinematicsForCar("mobilio_2015", s, STATE.throttlePct);
    const x = xOf(s), y = yOf(k.rpm);
    if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Plot Mazda CX-5 6AT curve (sawtooth stepped red)
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let s = 0; s <= maxSpd; s += 1) {
    const savedManual = STATE.manualAt;
    STATE.manualAt = false;
    const k = computeKinematicsForCar("cx5_2014", s, STATE.throttlePct);
    STATE.manualAt = savedManual;
    const x = xOf(s), y = yOf(k.rpm);
    if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Current Speed Cursor + Dots
  const cx = xOf(STATE.speedKmh);
  ctx.strokeStyle = "#FDE047";
  ctx.setLineDash([4, 3]);
  ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, padT + ph); ctx.stroke();
  ctx.setLineDash([]);

  const kCvt = computeKinematicsForCar("mobilio_2015", STATE.speedKmh, STATE.throttlePct);
  const kAt = computeKinematicsForCar("cx5_2014", STATE.speedKmh, STATE.throttlePct);
  [[kCvt.rpm, "#3B82F6", `Mobilio CVT: ${Math.round(kCvt.rpm)} rpm`], [kAt.rpm, "#EF4444", `CX-5 ${kAt.gear}: ${Math.round(kAt.rpm)} rpm`]].forEach(([r, col, txt], i) => {
    const cy = yOf(r);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, cy, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.fillText(txt, Math.min(w - 145, cx + 8), padT + 14 + i * 15);
  });
}

function renderTransDeepDive() {
  const v = currentVehicle();
  $("howTransHeading").textContent = `How ${v.specs.transCode} Works`;
  $("howTransSummary").textContent = v.summary;
  $("howTransSteps").innerHTML = v.howTransWorks.map(s =>
    `<div class="step-card"><strong>${s.title}</strong><span style="color:#CBD5E1;font-size:12.2px;">${s.detail}</span></div>`
  ).join("");
  drawComparisonChart();
}

/* ==================== TAB 3: SVG VISUAL NEW-VS-WORN CROSS-SECTIONS ==================== */
function makeVisualSvg(type, wearRatio) {
  const w = Math.min(1.5, Math.max(0, wearRatio));

  if (type === "oil" || type === "cvt_fluid" || type === "atf_fz" || type === "coolant") {
    const freshCol = type === "oil" ? "#F59E0B" : (type === "cvt_fluid" ? "#E07A5F" : (type === "atf_fz" ? "#0EA5E9" : (STATE.carId === "mobilio_2015" ? "#0284C7" : "#16A34A")));
    const wornCol = w < 0.7 ? freshCol : (w < 1.05 ? "#78350F" : "#1C1917");
    const opacityCurrent = Math.min(0.98, 0.65 + w * 0.25);
    const specks = w > 0.6 ? `<circle cx="35" cy="44" r="1.8" fill="#A1A1AA"/><circle cx="52" cy="36" r="2.1" fill="#71717A"/><circle cx="65" cy="48" r="1.6" fill="#D4D4D8"/><circle cx="43" cy="52" r="2.3" fill="#09090B"/>` : "";
    return {
      fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="18" y="8" width="64" height="50" rx="8" fill="#0F172A" stroke="#334155"/><rect x="21" y="22" width="58" height="33" rx="5" fill="${freshCol}" fill-opacity="0.78"/><text x="50" y="18" fill="#94A3B8" font-size="8" text-anchor="middle">Clean &amp; Translucent</text></svg>`,
      current: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="18" y="8" width="64" height="50" rx="8" fill="#0F172A" stroke="${w>=1?"#EF4444":"#334155"}"/><rect x="21" y="22" width="58" height="33" rx="5" fill="${wornCol}" fill-opacity="${opacityCurrent}"/>${specks}<text x="50" y="18" fill="${w>=1?"#FCA5A5":"#CBD5E1"}" font-size="8" text-anchor="middle">${w<0.7?"Clean Film":(w<1.05?"Darkening":"Oxidized / Debris")}</text></svg>`
    };
  }

  if (type === "oil_filter") {
    const pleatCol = w < 0.7 ? "#FACC15" : (w < 1.02 ? "#854D0E" : "#18181B");
    const bypassOpen = w >= 1.0;
    return {
      fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="16" y="8" width="68" height="50" rx="6" fill="#1E3A8A" stroke="#60A5FA"/><path d="M24 18 H76 M24 25 H76 M24 32 H76 M24 39 H76" stroke="#FACC15" stroke-width="3"/><circle cx="50" cy="50" r="4" fill="#10B981"/><text x="50" y="62" fill="#6EE7B7" font-size="7.5" text-anchor="middle">Bypass Closed ✓</text></svg>`,
      current: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="16" y="8" width="68" height="50" rx="6" fill="#0F172A" stroke="${bypassOpen?"#EF4444":"#64748B"}"/><path d="M24 18 H76 M24 25 H76 M24 32 H76 M24 39 H76" stroke="${pleatCol}" stroke-width="3.5"/><circle cx="50" cy="49" r="4.5" fill="${bypassOpen?"#EF4444":"#10B981"}"/><text x="50" y="62" fill="${bypassOpen?"#FCA5A5":"#CBD5E1"}" font-size="7.5" text-anchor="middle">${bypassOpen?"BYPASS OPEN (Dirty Oil!)":"Filtering Media OK"}</text></svg>`
    };
  }

  if (type === "spark_plug") {
    const gapPx = Math.min(13, 5 + w * 6.5);
    const sparkCol = w >= 1.0 ? "#F97316" : "#38BDF8";
    const soot = w >= 0.85 ? "#27272A" : "#F8FAFC";
    return {
      fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="42" y="6" width="16" height="22" fill="#F8FAFC"/><polygon points="47,28 53,28 51,38 49,38" fill="#E2E8F0"/><path d="M36 28 V46 H53" fill="none" stroke="#94A3B8" stroke-width="4"/><line x1="50" y1="38" x2="50" y2="44" stroke="#38BDF8" stroke-width="2.5"/><text x="50" y="60" fill="#7DD3FC" font-size="8" text-anchor="middle">1.1 mm Sharp Arc</text></svg>`,
      current: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="42" y="6" width="16" height="22" fill="${soot}"/><polygon points="46,28 54,28 52,${38 - Math.min(5, w*4)} 48,${38 - Math.min(5, w*4)}" fill="#94A3B8"/><path d="M36 28 V${38 + gapPx} H53" fill="none" stroke="#64748B" stroke-width="4"/><line x1="50" y1="${38 - Math.min(4, w*3)}" x2="50" y2="${36 + gapPx}" stroke="${sparkCol}" stroke-width="${w>=1?1.2:2.3}" stroke-dasharray="${w>=1?"2,2":"none"}"/><text x="50" y="61" fill="${w>=1?"#FCA5A5":"#CBD5E1"}" font-size="8" text-anchor="middle">${(1.1 + w*0.32).toFixed(2)} mm Gap</text></svg>`
    };
  }

  if (type === "brake") {
    const padThick = Math.max(3, Math.round(18 - w * 12));
    return {
      fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="46" y="8" width="8" height="46" fill="#CBD5E1"/><rect x="25" y="14" width="18" height="34" rx="2" fill="#10B981"/><rect x="57" y="14" width="18" height="34" rx="2" fill="#10B981"/><text x="50" y="62" fill="#6EE7B7" font-size="8" text-anchor="middle">10 mm Pad + Clear DOT4</text></svg>`,
      current: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="46" y="8" width="8" height="46" fill="${w>=1?"#F97316":"#CBD5E1"}"/><rect x="${43 - padThick}" y="14" width="${padThick}" height="34" rx="1" fill="${w>=1?"#EF4444":"#F59E0B"}"/><rect x="57" y="14" width="${padThick}" height="34" rx="1" fill="${w>=1?"#EF4444":"#F59E0B"}"/><text x="50" y="62" fill="${w>=1?"#FCA5A5":"#CBD5E1"}" font-size="8" text-anchor="middle">${Math.max(1.8, (10 - w*6.5)).toFixed(1)} mm Pad · ${(w*3.4).toFixed(1)}% H₂O</text></svg>`
    };
  }

  if (type === "belt") {
    const cracks = w >= 0.85 ? `<path d="M28 28 L32 36 M48 28 L45 36 M68 28 L71 36" stroke="#EF4444" stroke-width="1.8"/>` : "";
    return {
      fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="14" y="20" width="72" height="10" fill="#334155"/><polygon points="18,30 24,42 30,30 36,42 42,30 48,42 54,30 60,42 66,30 72,42 78,30" fill="#1E293B"/><text x="50" y="58" fill="#6EE7B7" font-size="8" text-anchor="middle">Suppleness &amp; Full V-Ribs</text></svg>`,
      current: `<svg viewBox="0 0 100 66" width="100%" height="62"><rect x="14" y="20" width="72" height="10" fill="#475569"/><polygon points="18,30 24,41 30,30 36,41 42,30 48,41 54,30 60,41 66,30 72,41 78,30" fill="#0F172A"/>${cracks}<text x="50" y="58" fill="${w>=1?"#FCA5A5":"#CBD5E1"}" font-size="8" text-anchor="middle">${w>=1?"Micro-Cracked Ribs!":"EPDM Ribs Intact"}</text></svg>`
    };
  }

  // Default: Air / Cabin pleated filter
  const shade = w < 0.65 ? "#E2E8F0" : (w < 1.0 ? "#64748B" : "#27272A");
  return {
    fresh: `<svg viewBox="0 0 100 66" width="100%" height="62"><polyline points="16,44 24,16 32,44 40,16 48,44 56,16 64,44 72,16 80,44" fill="none" stroke="#F8FAFC" stroke-width="3.2"/><text x="50" y="59" fill="#7DD3FC" font-size="8" text-anchor="middle">100% Free Airflow</text></svg>`,
    current: `<svg viewBox="0 0 100 66" width="100%" height="62"><polyline points="16,44 24,16 32,44 40,16 48,44 56,16 64,44 72,16 80,44" fill="none" stroke="${shade}" stroke-width="4"/><text x="50" y="59" fill="${w>=1?"#FCA5A5":"#CBD5E1"}" font-size="8" text-anchor="middle">${Math.max(35, Math.round(100 - w*45))}% Airflow</text></svg>`
  };
}

function updateMaintenanceAll() {
  const v = currentVehicle();
  const { partMaxRatio, dueCount } = computeWearMap();

  $("valQuickKm").textContent = `${fmt(STATE.odoKm)} km`;
  $("odoBigKm").textContent = fmt(STATE.odoKm);
  $("odoCarLabel").textContent = `${v.name} · ${STATE.severeMode ? "Severe / Tropical City Schedule" : "Normal Schedule"}`;
  const summaryTxt = dueCount === 0 ? "All items fresh ✓" : `${dueCount} item${dueCount > 1 ? "s" : ""} due / overdue`;
  $("quickDueSummary").textContent = summaryTxt;
  $("quickDueSummary").style.color = dueCount === 0 ? "#6EE7B7" : "#FCD34D";
  $("odoDueCount").textContent = summaryTxt;

  if (STATE.scene3d) STATE.scene3d.setWearState(partMaxRatio);
  renderPartInspector(STATE.selectedPart);

  // Render visual wear cards
  $("wearCardsGrid").innerHTML = v.maintenance.map(item => {
    const age = getItemAgeKm(item.id);
    const limit = getItemInterval(item);
    const ratio = age / limit;
    const pct = Math.min(100, Math.round(ratio * 100));
    const statusCls = ratio >= 1.02 ? "overdue" : (ratio >= 0.85 ? "due" : "");
    const badgeCls = ratio >= 1.02 ? "red" : (ratio >= 0.85 ? "amber" : "green");
    const statusTxt = ratio >= 1.02 ? `OVERDUE (+${fmt(age - limit)} km)` : (ratio >= 0.85 ? "DUE SOON" : "HEALTHY");
    const barCol = ratio >= 1.02 ? "#EF4444" : (ratio >= 0.85 ? "#F59E0B" : "#10B981");
    const svgs = makeVisualSvg(item.visualType, ratio);

    return `<div class="wear-card ${statusCls}">
      <div class="wear-top">
        <div>
          <strong style="font-size:13.5px;color:#fff;">${item.name}</strong>
          <div style="font-size:11.2px;color:#94A3B8;margin-top:2px;">Every <b>${fmt(limit)} km</b> or ${item.intervalMonths} mo · ${item.qty} (${item.spec})</div>
        </div>
        <span class="badge ${badgeCls}">${statusTxt}</span>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#CBD5E1;margin-bottom:4px;">
          <span>Used since last change: <b>${fmt(age)} km</b></span>
          <span>${Math.round(ratio * 100)}% of interval</span>
        </div>
        <div class="wear-bar-track"><div class="wear-bar-fill" style="width:${pct}%;background:${barCol};"></div></div>
      </div>

      <div class="wear-visual-box">
        <div class="vis-pane"><div class="vis-pane-label">Fresh (0 km)</div>${svgs.fresh}</div>
        <div class="vis-pane"><div class="vis-pane-label">At ${fmt(age)} km</div>${svgs.current}</div>
      </div>

      <div style="font-size:11.6px;color:#CBD5E1;line-height:1.45;">${item.whatHappens}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:4px;">
        <span style="font-size:10.8px;color:#64748B;">DIY: ${item.diyDifficulty}</span>
        <div style="display:flex;gap:6px;">
          <button class="btn sm locate-3d-btn" data-part="${item.part3d}">Locate in 3D</button>
          <button class="btn primary sm service-one-btn" data-id="${item.id}">Change Now ↺</button>
        </div>
      </div>
    </div>`;
  }).join("");

  document.querySelectorAll(".service-one-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      STATE.lastServicedKm[STATE.carId][btn.dataset.id] = STATE.odoKm;
      updateMaintenanceAll();
    });
  });

  document.querySelectorAll(".locate-3d-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const part = btn.dataset.part;
      switchTab("lab");
      STATE.scene3d.setExplode(0.55);
      $("rngExplode").value = 55;
      $("valExplode").textContent = "55%";
      STATE.scene3d.selectPart(part);
    });
  });
}

/* ==================== TAB 4: SPECS & KM MATRIX ==================== */
function renderSpecsAndMatrix() {
  const rowsFor = car => {
    const s = car.specs;
    return [
      ["Engine", s.engineCode],
      ["Displacement", s.displacement],
      ["Compression / Fuel", s.compression],
      ["Max Power & Torque", `${s.power} · ${s.torque}`],
      ["Transmission", s.transCode],
      ["Gear Ratios", s.ratiosLabel],
      ["Timing Drive", s.timingSystem],
      ["Brakes", s.brakes],
      ["Engine Oil", `${s.engineOilSpec} (${s.engineOilCap})`],
      ["Transmission Fluid", `${s.transFluidSpec} (${s.transFluidCap})`],
      ["Engine Coolant", `${s.coolantSpec} (${s.coolantCap})`],
      ["Spark Plugs", s.sparkPlugSpec]
    ].map(([k, val]) => `<tr><td style="width:36%;color:#94A3B8;font-weight:600;">${k}</td><td>${val}</td></tr>`).join("");
  };
  $("tblSpecsMobilio").querySelector("tbody").innerHTML = rowsFor(window.VEHICLE_DATA.mobilio_2015);
  $("tblSpecsCx5").querySelector("tbody").innerHTML = rowsFor(window.VEHICLE_DATA.cx5_2014);

  const v = currentVehicle();
  $("matrixCarBadge").textContent = v.name;
  const milestones = [10000, 20000, 30000, 40000, 50000, 60000, 80000, 100000, 120000];
  $("tblKmMatrix").querySelector("tbody").innerHTML = v.maintenance.map(m => {
    const cells = milestones.map(km => {
      const replace = (km % m.intervalKm === 0) || (m.intervalKm > 120000 && km === 120000);
      return replace
        ? `<td style="text-align:center;font-weight:800;color:#34D399;background:rgba(16,185,129,0.12);">R</td>`
        : `<td style="text-align:center;color:#64748B;">I</td>`;
    }).join("");
    return `<tr><td><strong>${m.name}</strong></td><td style="font-size:11.5px;color:#94A3B8;">${m.qty} · ${m.spec}</td>${cells}</tr>`;
  }).join("");
}

/* ==================== TAB & VEHICLE SWITCHING ==================== */
function switchTab(tabId) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-" + tabId));
  if (tabId === "trans") renderTransDeepDive();
  if (tabId === "maint") updateMaintenanceAll();
  if (tabId === "specs") renderSpecsAndMatrix();
}

function switchCar(carId) {
  STATE.carId = carId;
  document.querySelectorAll(".car-btn").forEach(b => b.classList.toggle("active", b.dataset.car === carId));
  const isCVT = carId === "mobilio_2015";
  $("cvtControlsBox").style.display = isCVT ? "block" : "none";
  $("at6ControlsBox").style.display = isCVT ? "none" : "block";
  $("transModeBadge").textContent = isCVT ? "Earth Dreams CVT" : "SKYACTIV-Drive 6AT";

  if (STATE.scene3d) STATE.scene3d.buildVehicle(carId);
  syncSimulation();
  updateMaintenanceAll();
  renderTransDeepDive();
  renderSpecsAndMatrix();
}

/* ==================== INIT & EVENT LISTENERS ==================== */
function init() {
  STATE.scene3d = new CarMechanics3D($("canvas3d"), $("labelsOverlay"), partId => {
    renderPartInspector(partId);
  });

  document.querySelectorAll(".car-btn").forEach(btn => {
    btn.addEventListener("click", () => switchCar(btn.dataset.car));
  });
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Camera & Time-Scale pills
  $("camPills").querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      $("camPills").querySelectorAll("button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      STATE.scene3d.focusCamera(btn.dataset.cam);
    });
  });
  $("btnToggleShell").addEventListener("click", e => {
    e.currentTarget.classList.toggle("active");
    STATE.scene3d.setShellVisible(e.currentTarget.classList.contains("active"));
  });
  $("speedPills").querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      $("speedPills").querySelectorAll("button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      STATE.scene3d.timeScale = parseFloat(btn.dataset.ts);
    });
  });

  // Explode controls
  const setExp = val => {
    $("rngExplode").value = val;
    $("valExplode").textContent = `${val}%`;
    STATE.scene3d.setExplode(val / 100);
  };
  $("rngExplode").addEventListener("input", e => setExp(parseInt(e.target.value, 10)));
  $("btnAssemble").addEventListener("click", () => setExp(0));
  $("btnExplodeFull").addEventListener("click", () => setExp(100));

  // Driving sliders
  $("rngSpeed").addEventListener("input", e => {
    STATE.speedKmh = parseInt(e.target.value, 10);
    $("valSpeed").textContent = `${STATE.speedKmh} km/h`;
    $("rngCompareSpeed").value = STATE.speedKmh;
    $("valCompareSpeed").textContent = `${STATE.speedKmh} km/h`;
    syncSimulation();
  });
  $("rngCompareSpeed").addEventListener("input", e => {
    STATE.speedKmh = parseInt(e.target.value, 10);
    $("valCompareSpeed").textContent = `${STATE.speedKmh} km/h`;
    $("rngSpeed").value = STATE.speedKmh;
    $("valSpeed").textContent = `${STATE.speedKmh} km/h`;
    syncSimulation();
  });
  $("rngThrottle").addEventListener("input", e => {
    STATE.throttlePct = parseInt(e.target.value, 10);
    $("valThrottle").textContent = `${STATE.throttlePct}%`;
    syncSimulation();
  });
  $("rngBrake").addEventListener("input", e => {
    STATE.brakePct = parseInt(e.target.value, 10);
    $("valBrake").textContent = `${STATE.brakePct}%`;
    syncSimulation();
  });

  // CVT Manual Ratio Override
  $("chkManualCvt").addEventListener("change", e => {
    STATE.manualCvt = e.target.checked;
    $("manualCvtRow").style.opacity = STATE.manualCvt ? "1" : "0.45";
    $("manualCvtRow").style.pointerEvents = STATE.manualCvt ? "auto" : "none";
    syncSimulation();
  });
  $("rngCvtRatio").addEventListener("input", e => {
    STATE.manualCvtRatio = parseFloat(e.target.value);
    $("valCvtRatio").textContent = STATE.manualCvtRatio.toFixed(2);
    syncSimulation();
  });

  // 6AT Manual Gear Buttons
  $("chkManualAt").addEventListener("change", e => {
    STATE.manualAt = e.target.checked;
    syncSimulation();
  });
  document.querySelectorAll("#gearButtons .gear-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      STATE.manualAt = true;
      $("chkManualAt").checked = true;
      STATE.manualAtGear = parseInt(btn.dataset.g, 10);
      document.querySelectorAll("#gearButtons .gear-btn").forEach(b => b.classList.toggle("active", b === btn));
      syncSimulation();
    });
  });

  // Odometer & Maintenance
  const setOdo = km => {
    STATE.odoKm = km;
    $("rngQuickKm").value = Math.min(150000, km);
    $("rngOdo").value = km;
    updateMaintenanceAll();
  };
  $("rngQuickKm").addEventListener("input", e => setOdo(parseInt(e.target.value, 10)));
  $("rngOdo").addEventListener("input", e => setOdo(parseInt(e.target.value, 10)));
  document.querySelectorAll(".km-preset").forEach(btn => {
    btn.addEventListener("click", () => {
      const km = parseInt(btn.dataset.km, 10);
      if (km === 0) STATE.lastServicedKm[STATE.carId] = {};
      setOdo(km);
    });
  });
  $("chkSevere").addEventListener("change", e => {
    STATE.severeMode = e.target.checked;
    updateMaintenanceAll();
  });
  $("btnServiceAllDue").addEventListener("click", () => {
    const v = currentVehicle();
    for (const item of v.maintenance) {
      if (getItemAgeKm(item.id) / getItemInterval(item) >= 0.85) {
        STATE.lastServicedKm[STATE.carId][item.id] = STATE.odoKm;
      }
    }
    updateMaintenanceAll();
  });
  $("btnJumpMaint").addEventListener("click", () => switchTab("maint"));

  window.addEventListener("resize", () => drawComparisonChart());

  syncSimulation();
  updateMaintenanceAll();
  renderTransDeepDive();
  renderSpecsAndMatrix();
}

document.addEventListener("DOMContentLoaded", init);
