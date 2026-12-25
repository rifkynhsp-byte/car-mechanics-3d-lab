/* 3D Car Mechanics & Maintenance Lab — Main Application Controller
 * Connects Three.js 3D Engine (scene3d.js), Vehicle Specs (vehicles.js),
 * Live CVT vs 6-Speed AT Kinematics, and SVG Visual Part-Wear Cross-Sections.
 */
import { CarMechanics3D } from "./scene3d.js";
import { drawWearComparisonCanvas } from "./js/wear_canvases.js";
import { initLearn, showLearnTab, learnCarChanged } from "./learn.js";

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
    diff: "2015 Mobilio CVT squeezes conical steel pulleys on a 220-element steel push-belt in HCF-2 oil (infinite stepless ratios 2.53–0.41). 2014 CX-5 6AT locks compound Ravigneaux planetary gearsets via 5 multi-plate clutches in Blue ATF-FZ (6 crisp mechanical steps 3.55–0.60)."
  },
  engine_mounts: {
    title: "Hydraulic Engine Mount, LH Trans Mount & Dogbone Torque Rod",
    how: "Suspends the vibrating engine & gearbox on the chassis rails: the fluid-filled Right Hydraulic Mount pumps glycol damping fluid through a brass orifice to cancel idle shake, while the Lower Rear Dogbone Torque Rod stops the engine pitching back and forth when you hit throttle or shift R ↔ D!",
    diff: "Mobilio RH hydraulic mount (50820-TE7) + torque rod commonly sag/crack at 60–85k km (cabin shakes in D + AC ON). CX-5 KE uses a silicone-fluid RH mount (KF59-39-060) next to the coolant tank that leaks dark fluid when torn."
  },
  steering_sys: {
    title: "Rack-and-Pinion & Brushless Electric Power Steering (EPS)",
    how: "Turning the steering wheel twists an internal Torsion-Bar Torque Sensor. The EPS ECU drives a Brushless DC Assist Motor spinning a steel worm & 32-tooth nylon reduction wheel on the column, multiplying torque through Dual Cardan U-Joints into the helical pinion and 24-tooth sliding steering rack!",
    diff: "Neither car uses hydraulic PS oil! Both use speed-sensitive Column Brushless EPS (lightest at 0 km/h parking, firm at 100 km/h). Watch for rough-road rattle from a worn spring-loaded rack guide yoke or torn accordion rack boots."
  },
  ball_joints: {
    title: "Cutaway Ball Joints, Control Arm Hydro-Bushings & Coilover Struts",
    how: "A polished spherical chrome ball stud swivels inside a blue PTFE/acetal polymer socket packed with MoS₂ grease and sealed by a neoprene dust boot — allowing the steering knuckle to steer ±28° left/right AND bounce ±35 mm up/down over potholes simultaneously!",
    diff: "Once a dust boot splits, water washes out grease and rust creates >1.5 mm axial play ('gluduk-gluduk' clunk over speed bumps). On 2014 CX-5 KE, inspect the large rear vertical lower-arm compliance hydro-bushing around 70–90k km."
  },
  drivetrain_clutch: {
    title: "The Drive & Clutch: Wet/Dry Clutches, Final Drive, Carrier Bearing & Tripod/Rzeppa CVs",
    how: "Connects gearbox torque to the road: 64T Final-Drive Ring Gear → 4 Brass Differential Spider Bevel Gears (letting outer wheels spin faster in corners!) → Equal-length Right Intermediate Carrier Bearing → Plunging 3-Roller Tripod Inner CVs → Steel Half-Shafts → 6-Ball Rzeppa Outer CVs!",
    diff: "Mobilio 3D scene includes a cutaway Dry Diaphragm-Spring Manual Clutch Reference Pod alongside its internal Wet Multi-Plate DNR Forward/Reverse Clutch. CX-5 shows its i-ACTIV AWD PTU Bevel Transfer + Prop Shaft + Rear Electromagnetic Multi-Plate Clutch Pack!"
  },
  brakes: {
    title: "14-Ball Wheel Hub Bearings, Cutaway Hydraulic Calipers & Drum/Disc Brakes",
    how: "Pressing the brake pedal forces DOT 3/4 hydraulic fluid behind twin chrome caliper pistons (or drum wheel-cylinder pistons), clamping friction pads onto cross-drilled 32-vane ventilated rotors to convert kinetic energy into heat.",
    diff: "2015 Mobilio uses Front Ventilated Discs + Rear Leading-Trailing Drum brakes (with star-wheel self-adjuster). 2014 CX-5 uses 4-Wheel Disc brakes."
  }
};

/* MG ZS 1.5 Lux: what is different, per part. Only facts from MG's own sheet and manual, or marked as general. */
const MG_PART = {
  engine_block: "1.5 litre, double overhead cam, 16 valves, variable timing on both cams, port injection, 11.5:1. No turbo. 114 PS at 6,000 rpm.",
  spark_plugs: "One coil and one plug per cylinder. The plug type is not in the owner's manual, so match it by VIN.",
  oil_pan: "4.1 L of ACEA C5 0W-20 in the UK manual. The dipstick handle and the oil cap are easy to see on top of the engine.",
  oil_filter: "Change it with every oil change. Match the filter by VIN.",
  air_box: "The engine air filter box sits on top of the engine, so this is the easiest job on the car.",
  belt_drive: "One ribbed belt. Look for cracks, shiny ribs and fraying.",
  radiator: "5.4 L of glycol OAT coolant. Do not mix it with another type. The coolant cap is black, on the expansion tank.",
  torque_converter: "Drawn as a typical unit for this kind of gearbox. MG does not publish a drawing for owners.",
  transmission: "CVT with a manual mode that holds fixed steps. MG does not publish the ratios. Other ZS versions have a normal 4-speed automatic, so check yours before you buy fluid.",
  engine_mounts: "Same idea as the other two cars. Vibration at idle in D with the AC on is the usual first sign of wear.",
  steering_sys: "Electric power steering, no fluid. A yellow steering lamp means less help, a flashing red one means heavy steering.",
  ball_joints: "MacPherson struts in front. The rear is a torsion beam: simpler than the CX-5, with fewer joints to wear.",
  drivetrain_clutch: "Front-wheel drive. The cutaway pedal clutch in the model is a teaching part. Your car has no clutch pedal.",
  brakes: "Discs on all four wheels, ventilated in front and solid at the rear. DOT 4 fluid, 0.75 L."
};

const STATE = {
  carId: "mobilio_2015",
  shiftRange: "D",
  speedKmh: 45,
  throttlePct: 35,
  clutchPct: 0,
  brakePct: 0,
  steerDeg: 0,
  bumpMm: 0,
  manualCvt: false,
  manualCvtRatio: 1.45,
  manualAt: false,
  manualAtGear: 1,
  odoKm: 12000,
  severeMode: false,
  // Stores odometer km when each maintenance item was last serviced (default 0)
  lastServicedKm: Object.fromEntries(Object.keys(window.VEHICLE_DATA).map(id => [id, {}])),
  selectedPart: "transmission",
  procType: "oil_service",
  procStep: 0,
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
  const tireCircM = v.tireCircM;
  const wheelRpm = (speedKmh * 1000 / 60) / tireCircM;
  const fd = v.specs.finalDrive;

  if (v.feat.cvt) {
    // CVT kinematics
    let ratio;
    if (STATE.carId === carId && STATE.manualCvt) {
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
    if (STATE.carId === carId && STATE.manualAt) {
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
  const inNeutralOrPark = STATE.shiftRange === "P" || STATE.shiftRange === "N";
  const clutchSlip = STATE.clutchPct / 100;
  const effRpm = inNeutralOrPark
    ? currentVehicle().specs.idleRpm + STATE.throttlePct * 32
    : Math.min(currentVehicle().specs.redlineRpm, k.rpm + clutchSlip * STATE.throttlePct * 24);
  const effGearNum = STATE.shiftRange === "P" || STATE.shiftRange === "N"
    ? 0
    : (STATE.shiftRange === "R" ? -1 : k.gearNum);

  if (STATE.scene3d) {
    STATE.scene3d.shiftRange = STATE.shiftRange;
    STATE.scene3d.clutchPedalPct = STATE.clutchPct;
    STATE.scene3d.suspensionBumpMm = STATE.bumpMm;
    STATE.scene3d.engineRpm = effRpm;
    STATE.scene3d.outputRpm = inNeutralOrPark ? 0 : k.wheelRpm * 2.2;
    STATE.scene3d.currentRatio = Math.max(0.4, k.ratio || 1.0);
    STATE.scene3d.activeGear = effGearNum;
    STATE.scene3d.isLockedUp = !inNeutralOrPark && STATE.shiftRange === "D" && STATE.clutchPct < 20 && k.locked;
    STATE.scene3d.throttlePct = STATE.throttlePct;
    STATE.scene3d.brakePressure = STATE.brakePct;
    STATE.scene3d.steeringDeg = STATE.steerDeg;
  }

  const vtecOn = v.feat.vtec && effRpm >= 4200;
  $("hudRpm").innerHTML = `${fmt(effRpm)} <span style="font-size:11px;color:#94A3B8;">rpm</span>`;
  $("hudEngineCode").textContent = vtecOn ? v.hud.engineHigh : v.hud.engine;
  $("hudEngineCode").style.color = vtecOn ? "#34D399" : "";
  $("hudRatioTitle").textContent = v.hud.ratioTitle;
  $("hudRatio").textContent = STATE.shiftRange === "P" ? "P (PAWL LOCK)"
    : (STATE.shiftRange === "N" ? "N (OPEN)"
      : (STATE.shiftRange === "R" ? "R (REVERSE)"
        : (v.feat.cvt ? `D · ${k.ratio.toFixed(2)}:1` : `${k.gear} (${k.ratio.toFixed(2)})`)));
  $("hudGearSub").textContent = STATE.shiftRange === "P" ? "Parking Pawl Engaged · Clutches Open"
    : (STATE.shiftRange === "N" ? "All Forward/Reverse Clutches Open"
      : (STATE.shiftRange === "R" ? v.hud.reverse
        : (STATE.clutchPct > 45 ? `Clutch Disengaged (${STATE.clutchPct}%)` : k.clutchesTxt)));
  const effSpd = inNeutralOrPark || STATE.clutchPct >= 80 ? 0 : STATE.speedKmh;
  $("hudSpeed").innerHTML = `${fmt(effSpd)} <span style="font-size:11px;color:#94A3B8;">km/h</span>`;
  $("hudWheelRpm").textContent = `Wheel ${fmt(inNeutralOrPark ? 0 : k.wheelRpm * Math.max(0, 1 - STATE.clutchPct / 80))} rpm`;
  $("hudLockup").textContent = STATE.shiftRange === "P" ? "PARK LOCKED"
    : (inNeutralOrPark || STATE.clutchPct > 45 ? "CLUTCH OPEN"
      : (STATE.speedKmh < 2 ? "IDLE CREEP" : (k.locked && STATE.shiftRange === "D" ? "LOCKED 1:1 ✓" : "FLUID TORQUE ×")));
  $("hudLockup").style.color = (k.locked && STATE.shiftRange === "D" && STATE.clutchPct <= 20) ? "#10B981" : "#F59E0B";
  $("hudFluidName").textContent = v.hud.fluid;

  $("activeClutchesNote").textContent = k.clutchesTxt;
  if (!STATE.manualAt && !v.feat.cvt) {
    document.querySelectorAll("#gearButtons .gear-btn").forEach(b => {
      b.classList.toggle("active", parseInt(b.dataset.g, 10) === k.gearNum);
    });
  }
  drawComparisonChart();
}

/* ==================== SELECTED PART INSPECTOR ==================== */
function renderPartInspector(partId) {
  STATE.selectedPart = partId;
  document.querySelectorAll("#bomStrip .bom-chip").forEach(c => c.classList.toggle("active", c.dataset.part === partId));
  const info = PART_INFO[partId] || PART_INFO.transmission;
  const v = currentVehicle();
  const isMg = STATE.carId === "mg_zs_lux";
  const { partMaxRatio } = computeWearMap();
  const r = partMaxRatio[partId] || 0;

  $("partTitle").textContent = info.title;
  $("partDesc").innerHTML = `<strong>How it works:</strong> ${info.how}<br/><br/><strong>${isMg ? "On the MG ZS" : "Mobilio vs CX-5"}:</strong> ${isMg ? MG_PART[partId] || MG_PART.transmission : info.diff}`;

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

/* ==================== INTERACTIVE 3D SERVICE PROCEDURE SIMULATOR ==================== */
const SERVICE_PROCEDURES = {
  oil_service: {
    cam: "engine",
    itemIds: ["engine_oil", "oil_filter"],
    labels: [
      "1. Open 17mm Plug & Drain Old Oil",
      "2. Spin Off Clogged Oil Filter",
      "3. Torque New Filter & Washer",
      "4. Open Cap & Pour Golden 0W-20"
    ],
    descs: [
      "Step 1: Unscrewing sump drain bolt (39 Nm) — dark oxidized oil & suspended carbon soot stream out of the finned oil pan.",
      "Step 2: Spinning off saturated spin-on oil filter canister (inspecting old rubber O-ring gasket so it isn't double-stacked).",
      "Step 3: Oiling new filter gasket, spinning on 3/4 turn past contact, and installing a fresh aluminum drain crush washer.",
      "Step 4: Lifting top valve-cover oil cap and pouring fresh golden SAE 0W-20 synthetic oil (3.6 L Mobilio / 4.2–4.5 L CX-5)."
    ]
  },
  trans_service: {
    cam: "trans",
    itemIds: ["cvt_fluid", "atf_fluid"],
    labels: [
      "1. Pull Trans Plug & Drain Old Fluid",
      "2. Clean Magnet & Sump Strainer",
      "3. Measure Exact Drain Volume",
      "4. Refill Fresh HCF-2 / Blue ATF-FZ"
    ],
    descs: [
      "Step 1: Opening transaxle drain bolt — sheared dark transmission fluid drains from the lower valve body pan.",
      "Step 2: Wiping fine metallic belt/clutch paste off the magnetic drain plug and inspecting the internal pickup strainer.",
      "Step 3: Torquing transaxle drain plug with new sealing washer and measuring exact drained volume (~3.5–3.8 L).",
      "Step 4: Refilling strictly specified fluid (Honda HCF-2 for Mobilio CVT · Mazda Blue ATF-FZ for CX-5 6AT) & cycling P-R-N-D at temp."
    ]
  },
  plug_service: {
    cam: "valvetrain",
    itemIds: ["spark_plugs"],
    labels: [
      "1. Unbolt & Lift 4 Ignition Coils",
      "2. Unthread Worn Spark Plugs",
      "3. Check 1.10 mm Laser Iridium Gap",
      "4. Torque Plugs (18 Nm) & Coils"
    ],
    descs: [
      "Step 1: Unplugging 4 coil-on-plug harnesses, removing 10 mm hold-down bolts, and lifting coil boots out of cylinder head.",
      "Step 2: Using a thin-wall magnetic spark plug socket to extract old eroded plugs (>1.35 mm worn gap).",
      "Step 3: Verifying factory 1.10 mm pre-gap on 4 new NGK Laser Iridium plugs (never pry against fine 0.6 mm iridium tip!).",
      "Step 4: Threading in by hand, torquing to 15–20 Nm crush-gasket spec, and seating all 4 ignition coils."
    ]
  }
};

/* The MG has its own wording where the shared text names a Honda or Mazda figure. */
const MG_PROC = {
  oil_service: { labels: { 0: "1. Open Drain Plug & Drain Old Oil" }, descs: {
    0: "Step 1: Warm engine, car safe on stands. Open the sump plug and let the old oil run out. The plug torque is not in the owner's manual: ask the dealer or use the workshop manual.",
    3: "Step 4: Fill about 3.5 L first, wait, read the dipstick, then top up slowly. Full amount with filter is 4.1 L of ACEA C5 0W-20 (UK manual)." } },
  trans_service: { labels: { 3: "4. Refill Approved CVT Fluid" }, descs: {
    2: "Step 3: New sealing washer on the plug. Measure exactly how much came out, because that is how much goes back in.",
    3: "Step 4: Use only the CVT fluid approved for your VIN (MG manuals name Shell SL-2100). The level is set at a fixed fluid temperature, so this is a workshop job." } },
  plug_service: { labels: { 2: "3. Check the New Plugs", 3: "4. Tighten Plugs & Coils" }, descs: {
    1: "Step 2: Cold engine only. Use a spark plug socket with a rubber or magnet insert, and turn slowly.",
    2: "Step 3: Compare the new plug with the old one: same thread, same length. Do not bend fine-tip electrodes.",
    3: "Step 4: Start every plug by hand for the first turns. Then use a torque wrench with the workshop manual value for your engine." } }
};
function procText(kind, idx) {
  const own = STATE.carId === "mg_zs_lux" && MG_PROC[STATE.procType]?.[kind]?.[idx];
  return own || SERVICE_PROCEDURES[STATE.procType][kind][idx];
}

function syncProcedureLabels() {
  const transBtn = $("btnProcTrans");
  if (transBtn) transBtn.textContent = currentVehicle().hud.transBtn;
  const cfg = SERVICE_PROCEDURES[STATE.procType];
  if (!cfg) return;
  cfg.labels.forEach((_, idx) => {
    const el = $(`lblStep${idx + 1}`);
    if (el) el.textContent = procText("labels", idx);
  });
  document.querySelectorAll("#procTypePills button").forEach(b => b.classList.toggle("active", b.dataset.proc === STATE.procType));
  document.querySelectorAll("#procStepButtons .proc-step-btn").forEach(b => b.classList.toggle("active", parseInt(b.dataset.step, 10) === STATE.procStep));
  $("serviceStepDesc").textContent = STATE.procStep > 0
    ? procText("descs", STATE.procStep - 1)
    : "Click Step 1 → 4 below to animate draining old fluid, removing worn parts, and refilling fresh spec fluid directly on the 3D cutaway.";
}

function setProcedureStep(procType, stepIdx) {
  STATE.procType = procType;
  STATE.procStep = stepIdx;
  syncProcedureLabels();
  if (STATE.scene3d) {
    STATE.scene3d.setServiceProcedureStep(procType, stepIdx);
    const camMode = SERVICE_PROCEDURES[procType]?.cam || "engine";
    $("camPills").querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.cam === camMode));
  }
}

/* ==================== TAB 3: RETINA TECHNICAL WEAR CUTAWAY CANVASES ==================== */
function redrawAllWearCanvases() {
  document.querySelectorAll(".wear-canvas").forEach(cv => {
    const vtype = cv.dataset.vtype;
    const ratio = parseFloat(cv.dataset.ratio || "0");
    const age = parseFloat(cv.dataset.age || "0");
    drawWearComparisonCanvas(cv, vtype, ratio, age, currentVehicle());
  });
}

function procForItemId(itemId) {
  if (itemId === "engine_oil" || itemId === "oil_filter") return "oil_service";
  if (itemId === "cvt_fluid" || itemId === "atf_fluid") return "trans_service";
  if (itemId === "spark_plugs") return "plug_service";
  return null;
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

  // Render HD technical cutaway wear cards
  $("wearCardsGrid").innerHTML = v.maintenance.map(item => {
    const age = getItemAgeKm(item.id);
    const limit = getItemInterval(item);
    const ratio = age / limit;
    const pct = Math.min(100, Math.round(ratio * 100));
    const statusCls = ratio >= 1.02 ? "overdue" : (ratio >= 0.85 ? "due" : "");
    const badgeCls = ratio >= 1.02 ? "red" : (ratio >= 0.85 ? "amber" : "green");
    const statusTxt = ratio >= 1.02 ? `OVERDUE (+${fmt(age - limit)} km)` : (ratio >= 0.85 ? "DUE SOON" : "HEALTHY");
    const barCol = ratio >= 1.02 ? "#EF4444" : (ratio >= 0.85 ? "#F59E0B" : "#10B981");
    const simProc = procForItemId(item.id);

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

      <canvas class="wear-canvas" data-vtype="${item.visualType}" data-ratio="${ratio.toFixed(4)}" data-age="${age}"></canvas>

      <div style="font-size:11.6px;color:#CBD5E1;line-height:1.45;">${item.whatHappens}${item.guide ? ' <span style="color:#94A3B8;">Interval: general workshop guide, not an MG figure. Your service book decides.</span>' : ""}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:4px;gap:6px;flex-wrap:wrap;">
        <span style="font-size:10.8px;color:#64748B;">DIY: ${item.diyDifficulty}</span>
        <div style="display:flex;gap:5px;">
          ${simProc ? `<button class="btn amber sm sim-3d-btn" data-proc="${simProc}" data-part="${item.part3d}">Simulate 3D 🎬</button>` : `<button class="btn sm locate-3d-btn" data-part="${item.part3d}">Locate in 3D</button>`}
          <button class="btn primary sm service-one-btn" data-id="${item.id}">Change Now ↺</button>
        </div>
      </div>
    </div>`;
  }).join("");

  redrawAllWearCanvases();

  document.querySelectorAll(".service-one-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      STATE.lastServicedKm[STATE.carId][btn.dataset.id] = STATE.odoKm;
      updateMaintenanceAll();
    });
  });

  document.querySelectorAll(".sim-3d-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      switchTab("lab");
      STATE.scene3d.setExplode(0.18);
      $("rngExplode").value = 18;
      $("valExplode").textContent = "18%";
      STATE.scene3d.selectPart(btn.dataset.part);
      setProcedureStep(btn.dataset.proc, 1);
    });
  });

  document.querySelectorAll(".locate-3d-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const part = btn.dataset.part;
      switchTab("lab");
      STATE.scene3d.setExplode(0.50);
      $("rngExplode").value = 50;
      $("valExplode").textContent = "50%";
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
  $("tblSpecsMg").querySelector("tbody").innerHTML = rowsFor(window.VEHICLE_DATA.mg_zs_lux);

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
  showLearnTab(tabId);
}

function switchCar(carId) {
  STATE.carId = carId;
  STATE.procStep = 0;
  document.querySelectorAll(".car-btn").forEach(b => b.classList.toggle("active", b.dataset.car === carId));
  const isCVT = currentVehicle().feat.cvt;
  $("cvtControlsBox").style.display = isCVT ? "block" : "none";
  $("at6ControlsBox").style.display = isCVT ? "none" : "block";
  $("transModeBadge").textContent = currentVehicle().hud.badge;

  if (STATE.scene3d) STATE.scene3d.buildVehicle(carId);
  syncProcedureLabels();
  syncSimulation();
  updateMaintenanceAll();
  renderTransDeepDive();
  renderSpecsAndMatrix();
  learnCarChanged(carId);
}

/* Used by the lessons and the trouble finder: open the 3D model on one part. */
function openPart3d(partId) {
  switchTab("lab");
  STATE.scene3d.selectPart(partId);
  STATE.scene3d.focusOnPart(partId);
  window.scrollTo({ top: 0 });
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
  $("btnIsolate").addEventListener("click", e => {
    const on = e.currentTarget.classList.toggle("active");
    STATE.scene3d.setIsolateMode(on);
  });
  $("btnCadEdges").addEventListener("click", e => {
    const on = e.currentTarget.classList.toggle("active");
    STATE.scene3d.setCadEdgeMode(on);
  });
  $("btnFluidFlow").addEventListener("click", e => {
    const on = e.currentTarget.classList.toggle("active");
    STATE.scene3d.setFluidFlowVisible(on);
  });
  $("btnTorquePath").addEventListener("click", e => {
    const on = e.currentTarget.classList.toggle("active");
    STATE.scene3d.setTorquePathVisible(on);
  });
  document.querySelectorAll("#bomStrip .bom-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const part = chip.dataset.part;
      STATE.scene3d.selectPart(part);
      STATE.scene3d.focusOnPart(part);
    });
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
  document.querySelectorAll("#rangeButtons .gear-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      STATE.shiftRange = btn.dataset.r;
      document.querySelectorAll("#rangeButtons .gear-btn").forEach(b => b.classList.toggle("active", b === btn));
      const rangeDescs = {
        P: "P · Parking Pawl Locked",
        R: "R · Reverse Clutch Engaged",
        N: "N · Neutral (Clutches Open)",
        D: "D · Forward Drive Engaged"
      };
      $("valRange").textContent = rangeDescs[STATE.shiftRange];
      if (!currentVehicle().feat.cvt && (STATE.shiftRange === "R" || STATE.shiftRange === "N")) {
        STATE.manualAt = true;
        $("chkManualAt").checked = true;
        STATE.manualAtGear = STATE.shiftRange === "R" ? -1 : 0;
      } else if (!currentVehicle().feat.cvt && STATE.shiftRange === "D" && STATE.manualAtGear <= 0) {
        STATE.manualAt = false;
        $("chkManualAt").checked = false;
        STATE.manualAtGear = 1;
      }
      syncSimulation();
    });
  });
  $("rngClutch").addEventListener("input", e => {
    STATE.clutchPct = parseInt(e.target.value, 10);
    $("valClutch").textContent = STATE.clutchPct === 0
      ? "0% (Clamped)"
      : (STATE.clutchPct >= 75 ? `${STATE.clutchPct}% (Open)` : `${STATE.clutchPct}% (Slipping)`);
    syncSimulation();
  });
  $("rngBump").addEventListener("input", e => {
    STATE.bumpMm = parseInt(e.target.value, 10);
    $("valBump").textContent = STATE.bumpMm === 0
      ? "0 mm Ride"
      : `${STATE.bumpMm > 0 ? "+" : ""}${STATE.bumpMm} mm ${STATE.bumpMm > 0 ? "Bump" : "Rebound"}`;
    syncSimulation();
  });
  $("rngSteer").addEventListener("input", e => {
    STATE.steerDeg = parseInt(e.target.value, 10);
    $("valSteer").textContent = STATE.steerDeg === 0
      ? "0° Straight"
      : `${Math.abs(STATE.steerDeg)}° ${STATE.steerDeg < 0 ? "Left" : "Right"} (Wheel ${Math.round(Math.abs(STATE.steerDeg) * 14.5)}°)`;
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

  // Interactive 3D Service Procedure Simulator controls
  document.querySelectorAll("#procTypePills button").forEach(btn => {
    btn.addEventListener("click", () => setProcedureStep(btn.dataset.proc, 1));
  });
  document.querySelectorAll("#procStepButtons .proc-step-btn").forEach(btn => {
    btn.addEventListener("click", () => setProcedureStep(STATE.procType, parseInt(btn.dataset.step, 10)));
  });
  $("btnFinishProc").addEventListener("click", () => {
    const cfg = SERVICE_PROCEDURES[STATE.procType];
    if (cfg) {
      cfg.itemIds.forEach(id => { STATE.lastServicedKm[STATE.carId][id] = STATE.odoKm; });
    }
    setProcedureStep(STATE.procType, 0);
    STATE.scene3d.focusCamera("full");
    $("camPills").querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.cam === "full"));
    updateMaintenanceAll();
  });

  window.addEventListener("resize", () => {
    drawComparisonChart();
    redrawAllWearCanvases();
  });

  initLearn({ carId: STATE.carId, openPart3d });
  syncProcedureLabels();
  syncSimulation();
  updateMaintenanceAll();
  renderTransDeepDive();
  renderSpecsAndMatrix();
}

document.addEventListener("DOMContentLoaded", init);
