/* v3.0 EXTREME Retina Technical Cutaway Blueprints + 4× Microscope Loupe + Factory Torque Specs
 * Side-by-side Engineering Cross-Section (Left: 0 km Factory Spec | Right: Live KM Wear + 4× Micron Loupe)
 */

function lerpColor(hexA, hexB, t) {
  const f = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - f) + ((b >> 16) & 255) * f);
  const g = Math.round(((a >> 8) & 255) * (1 - f) + ((b >> 8) & 255) * f);
  const bl = Math.round((a & 255) * (1 - f) + (b & 255) * f);
  return `rgb(${r},${g},${bl})`;
}

function drawArrow(ctx, x1, y1, x2, y2, color, lw = 1.6) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 5.5 * Math.cos(ang - 0.45), y2 - 5.5 * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - 5.5 * Math.cos(ang + 0.45), y2 - 5.5 * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMicroscopeLoupe(ctx, lx, ly, r, visualType, ratio, isCVT) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(lx, ly, r, 0, Math.PI * 2);
  ctx.fillStyle = "#040812";
  ctx.fill();
  ctx.clip();

  if (visualType === "oil") {
    ctx.fillStyle = ratio < 0.75 ? lerpColor("#D97706", "#78350F", ratio) : "#171311";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    const n = Math.max(3, Math.floor(ratio * 22));
    for (let i = 0; i < n; i++) {
      const px = lx - r + 5 + ((i * 13) % (r * 2 - 10));
      const py = ly - r + 5 + ((i * 19) % (r * 2 - 10));
      ctx.fillStyle = i % 4 === 0 ? "#FDE047" : (i % 3 === 0 ? "#E2E8F0" : "#09090B");
      ctx.beginPath(); ctx.arc(px, py, i % 4 === 0 ? 1.4 : 2.1, 0, Math.PI * 2); ctx.fill();
    }
  } else if (visualType === "oil_filter") {
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.strokeStyle = ratio >= 1.0 ? "#451A03" : "#FACC15";
    ctx.lineWidth = 1.6;
    for (let fy = ly - r; fy <= ly + r; fy += 4.5) {
      ctx.beginPath(); ctx.moveTo(lx - r, fy); ctx.lineTo(lx + r, fy + 2); ctx.stroke();
    }
    for (let i = 0; i < Math.floor(ratio * 16); i++) {
      ctx.fillStyle = i % 3 === 0 ? "#CBD5E1" : "#09090B";
      ctx.beginPath(); ctx.arc(lx - r + 5 + ((i * 11) % (r * 2 - 8)), ly - r + 5 + ((i * 17) % (r * 2 - 8)), 1.9, 0, Math.PI * 2); ctx.fill();
    }
  } else if (visualType === "cvt_fluid" || visualType === "atf_fz") {
    ctx.fillStyle = visualType === "cvt_fluid" ? "#291D18" : "#0F293D";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.strokeStyle = ratio >= 0.95 ? "#EF4444" : "#94A3B8";
    ctx.lineWidth = 1.4;
    for (let k = -r; k < r; k += 5) {
      ctx.beginPath(); ctx.moveTo(lx - r, ly + k); ctx.lineTo(lx + r, ly + k + (ratio >= 0.95 ? 4 : 0)); ctx.stroke();
    }
  } else if (visualType === "spark_plug") {
    ctx.fillStyle = "#090E1A";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.fillStyle = "#CBD5E1";
    const erode = Math.min(8, ratio * 6);
    ctx.beginPath();
    ctx.roundRect(lx - 5, ly - r + 2, 10, 13 - erode * 0.5, ratio > 0.7 ? 4 : 0.5);
    ctx.fill();
    ctx.strokeStyle = ratio >= 1.0 ? "#F97316" : "#38BDF8";
    ctx.lineWidth = ratio >= 1.0 ? 1.3 : 2.4;
    ctx.beginPath(); ctx.moveTo(lx, ly - 3); ctx.lineTo(lx + 2, ly + 4); ctx.lineTo(lx, ly + 11); ctx.stroke();
  } else if (visualType === "brake") {
    ctx.fillStyle = ratio < 0.7 ? "#CA8A04" : "#422006";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    if (ratio >= 0.6) {
      ctx.strokeStyle = "#FCA5A5";
      ctx.lineWidth = 1.3;
      for (let b = 0; b < Math.floor(ratio * 9); b++) {
        ctx.beginPath(); ctx.arc(lx - 10 + (b * 7) % 20, ly - 9 + (b * 11) % 18, 2.6, 0, Math.PI * 2); ctx.stroke();
      }
    }
  } else if (visualType === "engine_mount") {
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.strokeStyle = ratio >= 0.9 ? "#EF4444" : "#38BDF8";
    ctx.lineWidth = ratio >= 0.9 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(lx - r + 3, ly + 2); ctx.lineTo(lx - 3, ly - 4); ctx.lineTo(lx + 4, ly + 5); ctx.lineTo(lx + r - 3, ly - 2);
    ctx.stroke();
  } else if (visualType === "ball_joint" || visualType === "cv_clutch") {
    ctx.fillStyle = ratio < 0.8 ? "#78350F" : "#271409";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.fillStyle = ratio >= 0.95 ? "#9A3412" : "#F8FAFC";
    ctx.beginPath(); ctx.arc(lx, ly + 4, 9, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
    ctx.strokeStyle = ratio >= 0.9 ? "#EF4444" : "#38BDF8";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx - r + 4, ly + 6); ctx.lineTo(lx, ly - 5); ctx.lineTo(lx + r - 4, ly + 7); ctx.stroke();
  }
  ctx.restore();

  // Loupe bezel + "4× µm" tag
  ctx.strokeStyle = ratio >= 1.0 ? "#EF4444" : "#38BDF8";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(lx - 13, ly + r - 6, 26, 9);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "700 7.5px Inter, sans-serif";
  ctx.fillText("4× µm", lx - 10, ly + r + 1);
}

const MG_FOOTER = {
  oil: "MG manual (UK): 4.1 L · ACEA C5 0W-20", oil_filter: "New filter with every oil change · Oil the rubber seal first",
  cvt_fluid: "Only CVT fluid MG approves for your VIN · Never normal ATF", spark_plug: "Match plug by VIN · Fit on a cold engine, start by hand",
  brake: "MG manual (UK): DOT 4 · 0.75 L", belt: "Look for cracks, shiny ribs and fraying", coolant: "MG manual (UK): Glycol OAT · 5.4 L · Never open hot",
  engine_mount: "Watch the engine rock from P to D with the brake on", ball_joint: "Look for torn boots · Align wheels after repair",
  steering_eps: "Electric steering: no fluid to check", cv_clutch: "Look for grease inside the wheel", air_filter: "Hold it up to the light: no light through = replace"
};
function workshopFooterSpec(visualType, isCVT, car) {
  if (car.id === "mg_zs_lux") return MG_FOOTER[visualType] || "";
  if (visualType === "oil") return isCVT ? "SPEC: 3.6L 0W-20 API SP · Drain Plug 39 Nm (17mm + Al Washer)" : "SPEC: 4.2L 0W-20 Supra-X · Drain Plug 35 Nm (8mm Hex / 17mm)";
  if (visualType === "oil_filter") return isCVT ? "OEM: 15400-RK9-F01 · Torque 12 Nm (3/4 turn) · Bypass ΔP 1.0 bar" : "OEM: PE01-14-302B High-Flow · Torque 14 Nm · No-ADBV Vertical Spec";
  if (visualType === "cvt_fluid") return "OEM: 3.5L Honda HCF-2 ONLY · Drain 49 Nm (3/8\" Sq) · Level Check @ 35–45°C";
  if (visualType === "atf_fz") return "OEM: 3.8L Mazda Blue ATF-FZ ONLY · Check Bolted Dipstick @ 50°C OBD Temp";
  if (visualType === "spark_plug") return isCVT ? "OEM: NGK DIFR6D13 (1.1mm) · Torque 18 Nm (16mm Socket · Coil M6 9 Nm)" : "OEM: NGK PE5S-18-110 (1.1mm) · Torque 17.5 Nm (14mm Thin-Wall Socket)";
  if (visualType === "brake") return "SPEC: DOT 3/4 Dry BP ≥250°C (Replace >3% H₂O) · Pad Min Thickness 2.0 mm";
  if (visualType === "belt") return isCVT ? "OEM: 5PK1144 EPDM · Inspect L15Z1 Intake 0.17mm / Exh 0.28mm Lash @ 40k" : "OEM: 6PK965 + 3PK798 Stretch · Inspect KE Hydraulic Tensioner Boot Weep";
  if (visualType === "coolant") return isCVT ? "OEM: 4.65L Honda Type-2 Blue Premix · Silicate-Free P-OAT · Cap 1.1 bar" : "OEM: 6.8L Mazda FL22 Green Premix · 10yr/192k First Fill (DUE on 2014 KE!)";
  if (visualType === "engine_mount") return isCVT ? "OEM: 50820-TE7 RH Hydraulic + 50890 Torque Rod · Bracket Bolts 54–64 Nm" : "OEM: KF59-39-060 Fluid RH Mount + KD53 Torque Strut · Torque 75–95 Nm";
  if (visualType === "ball_joint") return isCVT ? "OEM: 51220-TE7 Ball Joint (49 Nm + Cotter) · Tie-Rod Nut 44 Nm + Toe Align" : "OEM: KD35-34-300/350 Arm · Pinch Bolt 52 Nm (Torque Bushings @ Ride Height!)";
  if (visualType === "steering_eps") return isCVT ? "SPEC: Brushless Column EPS (No Fluid!) · Tie-Rod Jam Nut 44 Nm · Toe 0±2mm" : "SPEC: SKYACTIV Column EPS 15.5:1 · Inner Tie-Rod 85 Nm · Grease U-Spline";
  if (visualType === "cv_clutch") return isCVT ? "SPEC: Tripod/Rzeppa MoS₂ Grease · 32mm Hub Nut 181 Nm · DNR Wet Clutch" : "SPEC: MoS₂ CV Boots · Hub Bolt 135 Nm · AWD PTU & Rear EM Clutch 80W-90";
  return isCVT ? "OEM: Dry Viscous / Cabin PM2.5 Element · Max ΔP Restriction < 2.5 kPa" : "OEM: PE07-13-3A0A / KD45-61-J6X · Tool-Free 2-Clip Service";
}

export function drawWearComparisonCanvas(canvas, visualType, wearRatio, ageKm, car) {
  const isCVT = car.feat.cvt;
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 2, 2);
  const W = canvas.clientWidth || 340;
  const H = canvas.clientHeight || 182;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = Math.min(1.45, Math.max(0, wearRatio));
  const half = W / 2;
  const bodyH = H - 22; // Bottom 22px reserved for Factory Workshop Torque/OEM Spec Strip!

  // Blueprint background + fine engineering millimeter grid
  ctx.fillStyle = "#070C17";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(30, 58, 138, 0.22)";
  ctx.lineWidth = 0.65;
  for (let gx = 12; gx < W; gx += 15) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, bodyH); ctx.stroke(); }
  for (let gy = 12; gy < bodyH; gy += 15) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

  // Center divider
  ctx.strokeStyle = "#26354D";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(half, 5); ctx.lineTo(half, bodyH - 4); ctx.stroke();

  // Pane header badges
  ctx.font = "700 9.5px Inter, sans-serif";
  ctx.fillStyle = "#6EE7B7";
  ctx.fillText("FRESH SPEC (0 KM)", 10, 14);
  ctx.fillStyle = w >= 1.0 ? "#FCA5A5" : (w >= 0.8 ? "#FCD34D" : "#93C5FD");
  ctx.fillText(`AT ${Math.round(ageKm).toLocaleString()} KM`, half + 10, 14);

  const drawSide = (ox, ratio) => {
    const pw = half - 16;
    const cx = ox + 8 + pw / 2;

    if (visualType === "oil") {
      const oilCol = ratio < 0.75
        ? lerpColor("#F59E0B", "#92400E", ratio / 0.75)
        : lerpColor("#92400E", "#141210", (ratio - 0.75) / 0.6);

      ctx.fillStyle = "#1E293B";
      ctx.fillRect(ox + 14, 96, pw - 12, 34);
      ctx.fillStyle = oilCol;
      ctx.fillRect(ox + 16, 101, pw - 16, 27);

      // Honed crosshatch cylinder wall (left) + Hydrodynamic oil film + 3-ring piston skirt
      ctx.fillStyle = "#64748B";
      ctx.fillRect(ox + 18, 25, 12, 67);
      const filmW = Math.max(2.2, 7.2 - ratio * 3.8);
      ctx.fillStyle = oilCol;
      ctx.fillRect(ox + 30, 27, filmW, 63);

      const px = ox + 30 + filmW;
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(px, 29, 44, 57);
      [35, 44, 54].forEach((ry, ri) => {
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(px, ry, 8, ri === 2 ? 4.5 : 3);
        ctx.fillStyle = ri === 2 ? "#D97706" : "#F8FAFC";
        ctx.fillRect(px - 1.5, ry + 0.5, 7.5, ri === 2 ? 3.5 : 2);
      });
      ctx.beginPath(); ctx.arc(px + 24, 67, 7, 0, Math.PI * 2); ctx.fillStyle = "#334155"; ctx.fill();

      if (ratio > 0.35) {
        const count = Math.min(28, Math.floor(ratio * 22));
        for (let i = 0; i < count; i++) {
          const sx = ox + 20 + ((i * 29) % (pw - 24));
          const sy = 104 + ((i * 17) % 21);
          ctx.fillStyle = i % 3 === 0 ? "#E2E8F0" : "#09090B";
          ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 1.2 : 1.9, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      const tbn = Math.max(1.2, 8.4 - ratio * 5.6).toFixed(1);
      ctx.fillText(ratio === 0 ? "8.5 cSt · TBN 8.4 · 0% Soot" : `${(8.5 - ratio * 2.1).toFixed(1)} cSt · TBN ${tbn} · Fe/Soot`, ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "oil_filter") {
      const kx = cx - 38, ky = 24, kw = 76, kh = 100;
      const bypassOpen = ratio >= 1.0;
      const pleatCol = ratio < 0.7 ? lerpColor("#FACC15", "#A16207", ratio / 0.7) : lerpColor("#A16207", "#1C1917", (ratio - 0.7) / 0.5);

      ctx.fillStyle = "#0F172A";
      ctx.strokeStyle = car.feat.filterCss;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(kx, ky, kw, kh, 6); ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(kx + 4, ky - 3, kw - 8, 5);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(kx + 10, ky + 3, 16, 3.5);
      ctx.fillRect(kx + kw - 26, ky + 3, 16, 3.5);

      [kx + 9, kx + kw - 25].forEach(px => {
        ctx.strokeStyle = pleatCol;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        for (let py = ky + 12; py <= ky + 72; py += 4.5) {
          ctx.lineTo(px + ((Math.round(py) % 9 === 0) ? 0 : 15), py);
        }
        ctx.stroke();
      });

      ctx.fillStyle = "#334155";
      ctx.fillRect(cx - 8, ky + 4, 16, 72);
      ctx.fillStyle = ratio >= 1.0 ? "#451A03" : "#F59E0B";
      ctx.fillRect(cx - 5, ky + 4, 10, 72);

      const valveY = bypassOpen ? ky + 73 : ky + 79;
      ctx.fillStyle = bypassOpen ? "#EF4444" : "#10B981";
      ctx.fillRect(cx - 12, valveY, 24, 5);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let sy = valveY + 5; sy <= ky + 95; sy += 3.5) {
        ctx.lineTo(cx + ((Math.round(sy) % 2 === 0) ? -7 : 7), sy);
      }
      ctx.stroke();

      if (!bypassOpen) {
        drawArrow(ctx, kx + 5, ky + 28, cx - 7, ky + 28, "#34D399", 1.4);
        drawArrow(ctx, cx, ky + 55, cx, ky + 2, "#FBBF24", 1.6);
      } else {
        drawArrow(ctx, kx + 5, ky + 82, cx - 2, ky + 71, "#EF4444", 1.7);
        drawArrow(ctx, cx, ky + 66, cx, ky + 2, "#EF4444", 1.7);
      }

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = bypassOpen ? "#FCA5A5" : "#6EE7B7";
      const dpBar = (0.18 + ratio * 0.95).toFixed(2);
      ctx.fillText(bypassOpen ? `ΔP ${dpBar} bar · BYPASS OPEN!` : `ΔP ${dpBar} bar · 99% @ 20µm`, ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "cvt_fluid") {
      const fluidCol = ratio < 0.75 ? lerpColor("#E07A5F", "#854D0E", ratio / 0.75) : lerpColor("#854D0E", "#27201C", (ratio - 0.75) / 0.6);
      ctx.fillStyle = fluidCol;
      ctx.globalAlpha = 0.36 + Math.min(0.5, ratio * 0.35);
      ctx.fillRect(ox + 12, 24, pw - 8, 102);
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#94A3B8";
      ctx.beginPath(); ctx.moveTo(ox + 16, 24); ctx.lineTo(cx - 22, 124); ctx.lineTo(ox + 16, 124); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox + pw, 24); ctx.lineTo(cx + 22, 124); ctx.lineTo(ox + pw, 124); ctx.closePath(); ctx.fill();

      // Authentic Bosch T-Head Stamped Steel Element + 9-Layer Maraging Steel Band Packs!
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 26, 48); ctx.lineTo(cx + 26, 48);
      ctx.lineTo(cx + 28, 56); ctx.lineTo(cx + 10, 56); ctx.lineTo(cx + 10, 68); ctx.lineTo(cx + 31, 68);
      ctx.lineTo(cx + 23, 96); ctx.lineTo(cx - 23, 96); ctx.lineTo(cx - 31, 68);
      ctx.lineTo(cx - 10, 68); ctx.lineTo(cx - 10, 56); ctx.lineTo(cx - 28, 56);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(cx - 27, 57.5, 15, 9);
      ctx.fillRect(cx + 12, 57.5, 15, 9);

      ctx.strokeStyle = ratio >= 0.9 ? "#EF4444" : "#38BDF8";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx - 30, 69); ctx.lineTo(cx - 22, 95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 30, 69); ctx.lineTo(cx + 22, 95); ctx.stroke();

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(ratio === 0 ? "μ = 0.095 Traction Film" : (ratio >= 1.0 ? "μ Drop · Micro-Slip Judder!" : "11° Cone EHL Film OK"), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "atf_fz") {
      const atfCol = ratio < 0.75 ? lerpColor("#0EA5E9", "#3B526B", ratio / 0.75) : lerpColor("#3B526B", "#261E1B", (ratio - 0.75) / 0.6);
      ctx.fillStyle = atfCol;
      ctx.globalAlpha = 0.38 + Math.min(0.5, ratio * 0.35);
      ctx.fillRect(ox + 12, 24, pw - 8, 102);
      ctx.globalAlpha = 1;

      for (let i = 0; i < 4; i++) {
        const py = 30 + i * 16;
        ctx.fillStyle = "#CBD5E1";
        ctx.fillRect(ox + 16, py, pw - 28, 4.5);
        ctx.fillStyle = ratio >= 1.0 ? "#292524" : "#B45309";
        ctx.fillRect(ox + 28, py + 7.5, pw - 28, 5.5);
      }

      ctx.fillStyle = "#1E293B";
      ctx.fillRect(ox + 18, 102, pw - 20, 21);
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(ox + 26, 105, 16, 15);
      ctx.fillRect(ox + 56, 105, 22, 15);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(ox + 22, 110.5, pw - 32, 4);

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
      ctx.fillText(ratio === 0 ? "5.5 cSt Blue FZ · Clean Spool" : (ratio >= 1.0 ? "Clutch Silt · Sticky Linear Sol." : "Wide Lock-Up Friction OK"), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "engine_mount") {
      // Hydraulic Fluid-Filled Engine Mount Cutaway: Top Engine Bracket, Rubber Dome, Upper/Lower Glycol Chambers & Brass Orifice!
      const sagPx = Math.min(13, ratio * 10);
      const fluidCol = ratio < 0.85 ? "#0284C7" : "#171311";

      // Chassis rail base
      ctx.fillStyle = "#334155";
      ctx.fillRect(cx - 42, 114, 84, 10);
      // Outer stamped mount canister
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 2.2;
      ctx.strokeRect(cx - 30, 62, 60, 52);

      // Upper & Lower Glycol Hydraulic Chambers + Brass Orifice Plate
      ctx.fillStyle = fluidCol;
      ctx.globalAlpha = ratio >= 1.0 ? 0.35 : 0.80;
      ctx.fillRect(cx - 27, 68 + sagPx * 0.5, 54, 18 - sagPx * 0.4);
      ctx.fillRect(cx - 27, 94, 54, 16);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(cx - 28, 88, 23, 5);
      ctx.fillRect(cx + 5, 88, 23, 5);

      // Molded Vulcanized Rubber Isolator Cone + Top Aluminum Engine Bracket Stud
      ctx.fillStyle = "#1E293B";
      ctx.beginPath();
      ctx.moveTo(cx - 12, 34 + sagPx); ctx.lineTo(cx + 12, 34 + sagPx);
      ctx.lineTo(cx + 30, 64); ctx.lineTo(cx - 30, 64);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(cx - 18, 25 + sagPx, 36, 10);

      if (ratio >= 0.9) {
        // Red Tear Fissure in Rubber Dome + Leaked Dark Hydraulic Fluid on Chassis Rail!
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(cx - 24, 56); ctx.lineTo(cx - 6, 48 + sagPx); ctx.stroke();
        ctx.fillStyle = "#09090B";
        ctx.fillRect(cx + 28, 108, 16, 6);
      }

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(ratio === 0 ? "0mm Sag · Glycol Damped" : (ratio >= 1.0 ? `Collapsed -${(sagPx * 0.9).toFixed(0)}mm · Leaking!` : `Sag -${(sagPx * 0.5).toFixed(1)}mm · Isolating`), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "ball_joint") {
      // Cutaway Spherical Ball Joint: Control Arm Socket, Blue PTFE Liner, Chrome Ball Stud, Grease & Dust Boot!
      const playMm = (0.05 + ratio * 1.75).toFixed(2);
      const torn = ratio >= 0.95;

      // Control arm forged socket cup at bottom
      ctx.fillStyle = "#475569";
      ctx.fillRect(cx - 28, 76, 56, 38);
      // Blue PTFE bearing seat liner
      ctx.strokeStyle = torn ? "#78350F" : "#0EA5E9";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, 88, 19, 0.15, Math.PI - 0.15); ctx.stroke();

      // Neoprene Dust Boot + Golden MoS2 Grease (or torn red gap & dry rust!)
      ctx.fillStyle = torn ? "#291811" : "rgba(250, 204, 21, 0.55)";
      ctx.beginPath(); ctx.ellipse(cx, 66, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, 66, 26, 14, 0, 0, Math.PI * 2); ctx.stroke();
      if (torn) {
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx + 16, 60); ctx.lineTo(cx + 28, 70); ctx.stroke();
      }

      // Chrome Ball Head + Tapered Shank + Knuckle Ear & Castle Nut
      ctx.fillStyle = torn ? "#9A3412" : "#F8FAFC";
      ctx.beginPath(); ctx.arc(cx, 87 - (torn ? 3 : 0), 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 6, 34, 12, 46);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(cx - 32, 38, 64, 13);
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(cx - 11, 25, 22, 11);

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = torn ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(ratio === 0 ? "0.05mm Lash · Sealed Boot" : (torn ? `Torn Boot · ${playMm}mm Clunk!` : `${playMm}mm Play · Boot OK`), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "steering_eps") {
      // Toothed Steering Rack + Meshing Helical Pinion + Spring Preload Yoke + Accordion Rack Boot!
      const torn = ratio >= 0.95;
      // Sliding toothed rack bar horizontally
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(ox + 16, 70, pw - 22, 14);
      for (let tx = ox + 22; tx < cx + 10; tx += 7) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(tx, 66, 4, 5);
      }
      // Meshing brass helical pinion gear above rack + EPS worm motor badge
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath(); ctx.arc(cx - 10, 52, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#06B6D4";
      ctx.fillRect(cx - 34, 26, 48, 12);
      ctx.fillStyle = "#041E2B";
      ctx.font = "700 7.8px Inter, sans-serif";
      ctx.fillText("EPS ASSIST", cx - 31, 35);

      // Spring-loaded Rack Guide Yoke pushing up from below
      ctx.fillStyle = torn ? "#EF4444" : "#10B981";
      ctx.fillRect(cx - 22, 85 + (torn ? 3.5 : 0), 24, 7);
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let sy = 93; sy <= 114; sy += 4) ctx.lineTo(cx - 10 + (sy % 8 === 0 ? -6 : 6), sy);
      ctx.stroke();

      // Right-side Pleated Accordion Rack Boot
      ctx.strokeStyle = torn ? "#EF4444" : "#475569";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let bx = cx + 14; bx <= ox + pw - 8; bx += 6) {
        ctx.lineTo(bx, (Math.round(bx / 6) % 2 === 0) ? 58 : 96);
      }
      ctx.stroke();

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = torn ? "#FCA5A5" : "#7DD3FC";
      ctx.fillText(ratio === 0 ? "Tight Yoke · Sealed Bellows" : (torn ? "Yoke Knock + Split Boot!" : "EPS & Rack Preload OK"), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "cv_clutch") {
      // Cutaway Rzeppa 6-Ball CV Joint & Accordion Boot + Multi-Plate Wet Drive Clutch!
      const torn = ratio >= 0.95;
      // Left: CV Bell + Chrome Torque Balls + Pleated Rubber CV Boot
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.arc(ox + 42, 68, 23, -Math.PI * 0.65, Math.PI * 0.65); ctx.lineTo(ox + 22, 68); ctx.closePath(); ctx.fill();
      // MoS2 Grease + 3 visible Chrome CV Balls
      ctx.fillStyle = torn ? "#1C1917" : "#A16207";
      ctx.beginPath(); ctx.arc(ox + 42, 68, 16, 0, Math.PI * 2); ctx.fill();
      [[ox + 42, 55], [ox + 51, 68], [ox + 42, 81]].forEach(([bx, by]) => {
        ctx.fillStyle = torn ? "#EA580C" : "#F8FAFC";
        ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      // Accordion CV Boot on axle shaft
      ctx.strokeStyle = torn ? "#EF4444" : "#64748B";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let kx = ox + 14; kx <= ox + 32; kx += 5) ctx.lineTo(kx, kx % 2 === 0 ? 54 : 82);
      ctx.stroke();

      // Right: Multi-Plate Drive Clutch Discs (CVT DNR / AWD EM Clutch)
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = "#CBD5E1";
        ctx.fillRect(cx + 12 + c * 9, 42, 3.5, 52);
        ctx.fillStyle = torn ? "#292524" : "#10B981";
        ctx.fillRect(cx + 16.5 + c * 9, 45, 3.5, 46);
      }

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = torn ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(ratio === 0 ? "MoS₂ Packed · Crisp Clutch" : (torn ? "Split CV Boot · Clicking!" : "CV Boots & Clutch Intact"), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "spark_plug") {
      const erode = Math.min(8.5, ratio * 6.5);
      const gapMm = (1.10 + ratio * 0.34).toFixed(2);
      const reqKv = Math.round(14 + ratio * 15);

      ctx.fillStyle = "#64748B";
      ctx.fillRect(cx - 28, 25, 10, 34);
      ctx.fillRect(cx + 18, 25, 10, 34);

      ctx.fillStyle = ratio < 0.7 ? "#F8FAFC" : lerpColor("#CBD5E1", "#3F3F46", (ratio - 0.7) / 0.6);
      ctx.beginPath();
      ctx.moveTo(cx - 14, 25); ctx.lineTo(cx + 14, 25);
      ctx.lineTo(cx + 7, 64); ctx.lineTo(cx - 7, 64);
      ctx.closePath(); ctx.fill();

      const tipBottom = 76 - erode * 0.65;
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(cx - 2.2, 64, 4.4, tipBottom - 64);

      const strapY = 89 + erode * 0.65;
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 5.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 23, 58); ctx.lineTo(cx - 23, strapY); ctx.lineTo(cx + 6, strapY);
      ctx.stroke();

      ctx.strokeStyle = ratio >= 1.0 ? "#F97316" : "#38BDF8";
      ctx.lineWidth = ratio >= 1.0 ? 1.4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, tipBottom);
      ctx.lineTo(cx + (ratio >= 0.9 ? 3.5 : 1), (tipBottom + strapY) / 2);
      ctx.lineTo(cx, strapY - 3);
      ctx.stroke();

      ctx.fillStyle = "#94A3B8";
      ctx.font = "700 8.8px Inter, sans-serif";
      ctx.fillText(`${gapMm}mm`, cx + 10, (tipBottom + strapY) / 2 + 3);

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
      ctx.fillText(`${gapMm} mm · ${reqKv} kV Demand`, ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "brake") {
      const padMm = Math.max(1.6, 10.0 - ratio * 7.2);
      const padPx = Math.max(4, padMm * 1.9);
      const h2oPct = (ratio * 3.6).toFixed(1);
      const boilC = Math.max(142, Math.round(255 - ratio * 95));
      const fluidCol = ratio < 0.7 ? lerpColor("#FEF08A", "#D97706", ratio / 0.7) : lerpColor("#D97706", "#3F2305", (ratio - 0.7) / 0.6);

      ctx.fillStyle = ratio >= 1.05 ? "#EA580C" : "#CBD5E1";
      ctx.fillRect(ox + pw - 16, 26, 12, 96);

      const padX = ox + pw - 16 - padPx;
      ctx.fillStyle = padMm <= 3.0 ? "#EF4444" : "#334155";
      ctx.fillRect(padX, 36, padPx, 76);
      ctx.fillStyle = "#64748B";
      ctx.fillRect(padX - 5, 32, 5, 84);

      const cylX = ox + 14;
      const pistonW = (padX - 5) - (cylX + 28);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(cylX, 44, (padX - 5) - cylX, 60);
      ctx.fillStyle = fluidCol;
      ctx.fillRect(cylX + 2, 46, Math.max(18, 26 + (19 - padPx)), 56);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(padX - 5 - Math.max(16, pistonW * 0.55), 48, Math.max(16, pistonW * 0.55), 52);

      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(`${padMm.toFixed(1)}mm · ${h2oPct}% H₂O (BP ${boilC}°C)`, ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "belt") {
      const by = 46;
      ctx.fillStyle = "#334155";
      ctx.fillRect(ox + 16, by, pw - 16, 13);
      ctx.fillStyle = "#FDE047";
      for (let tx = ox + 22; tx < ox + pw - 4; tx += 7) {
        ctx.beginPath(); ctx.arc(tx, by + 7, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      const ribW = (pw - 20) / 5;
      for (let r = 0; r < 5; r++) {
        const rx = ox + 18 + r * ribW;
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.moveTo(rx, by + 13); ctx.lineTo(rx + ribW, by + 13);
        ctx.lineTo(rx + ribW * 0.76, by + 44 - Math.min(5, ratio * 4));
        ctx.lineTo(rx + ribW * 0.24, by + 44 - Math.min(5, ratio * 4));
        ctx.closePath(); ctx.fill();
        if (ratio >= 0.75) {
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(rx + ribW * 0.5, by + 40); ctx.lineTo(rx + ribW * 0.35, by + 24); ctx.stroke();
        }
      }
      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(ratio === 0 ? "Shore-A 72 · Full V-Ribs" : (ratio >= 1.0 ? "Hardened Shore-A 88 · Cracks!" : "Aramid Cord Tension OK"), ox + 10, bodyH - 7);
      return;
    }

    if (visualType === "coolant") {
      const baseCol = car.feat.coolantCss;
      const coolCol = ratio < 0.8 ? baseCol : lerpColor(baseCol, "#451A03", (ratio - 0.8) / 0.6);

      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(ox + 16, 38, pw - 16, 8);
      ctx.fillRect(ox + 16, 96, pw - 16, 8);
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let fx = ox + 18; fx < ox + pw - 4; fx += 6) ctx.lineTo(fx, fx % 12 === 0 ? 25 : 38);
      ctx.stroke();

      ctx.fillStyle = coolCol;
      ctx.globalAlpha = 0.82;
      ctx.fillRect(ox + 16, 46, pw - 16, 50);
      ctx.globalAlpha = 1;

      if (ratio < 0.85) {
        ctx.strokeStyle = "#6EE7B7";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(ox + 16, 47.5); ctx.lineTo(ox + pw, 47.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox + 16, 94.5); ctx.lineTo(ox + pw, 94.5); ctx.stroke();
        drawArrow(ctx, ox + 26, 71, ox + pw - 14, 71, "#F8FAFC", 1.8);
      } else {
        ctx.fillStyle = "#D6D3D1";
        for (let sx = ox + 20; sx < ox + pw - 8; sx += 13) {
          ctx.beginPath(); ctx.arc(sx, 47, 4.5, 0, Math.PI); ctx.fill();
          ctx.beginPath(); ctx.arc(sx + 5, 95, 5, Math.PI, Math.PI * 2); ctx.fill();
        }
      }
      const ph = Math.max(6.1, 8.3 - ratio * 1.8).toFixed(1);
      ctx.font = "600 9.1px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(`pH ${ph} · ${ratio >= 1.0 ? "Acidic Scale & Pitting!" : "P-OAT Film Intact"}`, ox + 10, bodyH - 7);
      return;
    }

    // Pleated Air / Cabin Filter
    const airflowPct = Math.max(32, Math.round(100 - ratio * 48));
    const mediaCol = ratio < 0.65 ? lerpColor("#F8FAFC", "#94A3B8", ratio / 0.65) : lerpColor("#94A3B8", "#27272A", (ratio - 0.65) / 0.6);

    ctx.strokeStyle = mediaCol;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let py = 28; py <= 120; py += 9) {
      ctx.lineTo(cx + ((Math.round(py / 9) % 2 === 0) ? -14 : 14), py);
    }
    ctx.stroke();

    if (ratio > 0.25) {
      ctx.fillStyle = "#44403C";
      const cakeThick = Math.min(11, ratio * 8.5);
      for (let py = 31; py <= 114; py += 18) ctx.fillRect(cx - 16 - cakeThick, py, cakeThick, 11);
    }

    const outLen = Math.max(10, 26 - ratio * 15);
    [44, 74, 104].forEach(ay => {
      drawArrow(ctx, ox + 14, ay, cx - 22, ay, "#38BDF8", 1.5);
      drawArrow(ctx, cx + 18, ay, cx + 18 + outLen, ay, ratio >= 1.0 ? "#F59E0B" : "#34D399", 1.5);
    });

    ctx.font = "600 9.1px Inter, sans-serif";
    ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
    ctx.fillText(`${airflowPct}% Flow · ΔP ${(0.4 + ratio * 2.4).toFixed(1)} kPa`, ox + 10, bodyH - 7);
  };

  drawSide(0, 0);
  drawSide(half, w);

  // 4× Micron Microscope Loupe on Right Degraded Pane!
  drawMicroscopeLoupe(ctx, W - 26, 36, 17, visualType, w, isCVT);

  // Bottom Factory Workshop Torque & OEM Spec Strip
  ctx.fillStyle = "#0D1526";
  ctx.fillRect(0, bodyH, W, 22);
  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, bodyH); ctx.lineTo(W, bodyH); ctx.stroke();
  ctx.fillStyle = "#93C5FD";
  ctx.font = "600 9.0px Inter, sans-serif";
  ctx.fillText(workshopFooterSpec(visualType, isCVT, car), 10, H - 7);
}
