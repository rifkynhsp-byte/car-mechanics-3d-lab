/* High-Resolution Retina Technical Cutaway Canvases for Per-KM Maintenance Wear
 * Replaces coarse SVG icons with detailed side-by-side engineering cross-sections:
 * Left Pane: Fresh Factory Spec (0 km) | Right Pane: Live Degraded State at Current KM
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

export function drawWearComparisonCanvas(canvas, visualType, wearRatio, ageKm, isCVT) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 2, 2);
  const W = canvas.clientWidth || 340;
  const H = canvas.clientHeight || 156;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = Math.min(1.45, Math.max(0, wearRatio));
  const half = W / 2;

  // Blueprint background + subtle grid
  ctx.fillStyle = "#080D1A";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(30, 58, 138, 0.22)";
  ctx.lineWidth = 0.7;
  for (let gx = 16; gx < W; gx += 18) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
  for (let gy = 16; gy < H; gy += 18) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

  // Center divider
  ctx.strokeStyle = "#26354D";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(half, 6);
  ctx.lineTo(half, H - 6);
  ctx.stroke();

  // Pane header badges
  ctx.font = "700 9.5px Inter, sans-serif";
  ctx.fillStyle = "#6EE7B7";
  ctx.fillText("FRESH SPEC (0 KM)", 10, 15);
  ctx.fillStyle = w >= 1.0 ? "#FCA5A5" : (w >= 0.8 ? "#FCD34D" : "#93C5FD");
  ctx.fillText(`AT ${Math.round(ageKm).toLocaleString()} KM`, half + 10, 15);

  const drawSide = (ox, ratio) => {
    const pw = half - 16;
    const cx = ox + 8 + pw / 2;

    if (visualType === "oil") {
      // Cylinder wall + 3-ring Piston Skirt + Hydrodynamic Oil Film + Sump Bath
      const oilCol = ratio < 0.75
        ? lerpColor("#F59E0B", "#92400E", ratio / 0.75)
        : lerpColor("#92400E", "#141210", (ratio - 0.75) / 0.6);

      // Sump reservoir bath at bottom
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(ox + 14, 96, pw - 12, 34);
      ctx.fillStyle = oilCol;
      ctx.fillRect(ox + 16, 101, pw - 16, 27);

      // Honed cylinder liner wall (left) & Piston skirt with 3 ring lands (right)
      ctx.fillStyle = "#64748B";
      ctx.fillRect(ox + 18, 26, 12, 66);
      // Oil film gap between cylinder wall and piston rings
      const filmW = Math.max(2.5, 7 - ratio * 3.5);
      ctx.fillStyle = oilCol;
      ctx.fillRect(ox + 30, 28, filmW, 62);

      // Piston body + 3 piston rings
      const px = ox + 30 + filmW;
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(px, 30, 44, 56);
      ctx.fillStyle = "#0F172A";
      [36, 45, 55].forEach((ry, ri) => {
        ctx.fillRect(px, ry, 8, ri === 2 ? 4.5 : 3);
        ctx.fillStyle = ri === 2 ? "#D97706" : "#E2E8F0";
        ctx.fillRect(px - 1.5, ry + 0.5, 7.5, ri === 2 ? 3.5 : 2);
        ctx.fillStyle = "#0F172A";
      });
      // Wrist pin bore
      ctx.beginPath(); ctx.arc(px + 24, 68, 7, 0, Math.PI * 2); ctx.fillStyle = "#334155"; ctx.fill();

      // Suspended soot & metallic wear particles when worn
      if (ratio > 0.35) {
        const count = Math.min(26, Math.floor(ratio * 20));
        for (let i = 0; i < count; i++) {
          const sx = ox + 20 + ((i * 29) % (pw - 24));
          const sy = 104 + ((i * 17) % 21);
          ctx.fillStyle = i % 3 === 0 ? "#E2E8F0" : "#09090B";
          ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 1.2 : 1.9, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Viscosity / Film label
      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      const viscTxt = ratio === 0 ? "0W-20 Full Film · TBN 8.2" : (ratio < 0.85 ? `Film OK · Soot ${(ratio * 1.4).toFixed(1)}%` : "Sheared + Sludge / Soot!");
      ctx.fillText(viscTxt, ox + 10, H - 8);
      return;
    }

    if (visualType === "oil_filter") {
      // Cutaway Spin-On Oil Filter Canister: outer holes -> pleated media -> perforated core -> spring bypass valve
      const kx = cx - 38, ky = 25, kw = 76, kh = 98;
      const bypassOpen = ratio >= 1.0;
      const pleatCol = ratio < 0.7 ? lerpColor("#FACC15", "#A16207", ratio / 0.7) : lerpColor("#A16207", "#1C1917", (ratio - 0.7) / 0.5);

      // Canister shell
      ctx.fillStyle = "#0F172A";
      ctx.strokeStyle = isCVT ? "#3B82F6" : "#94A3B8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(kx, ky, kw, kh, 6);
      ctx.fill();
      ctx.stroke();

      // Top mounting baseplate + orange anti-drainback flap
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(kx + 4, ky - 3, kw - 8, 5);
      ctx.fillStyle = "#F97316";
      ctx.fillRect(kx + 10, ky + 3, 16, 3.5);
      ctx.fillRect(kx + kw - 26, ky + 3, 16, 3.5);

      // Left & right pleated filter packs (zig-zag pleats!)
      [kx + 9, kx + kw - 25].forEach(px => {
        ctx.strokeStyle = pleatCol;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        for (let py = ky + 12; py <= ky + 72; py += 5) {
          ctx.lineTo(px + ((py % 10 === 0) ? 0 : 15), py);
        }
        ctx.stroke();
        if (ratio > 0.5) {
          // Trapped grit dots on outer pleats
          ctx.fillStyle = "#09090B";
          for (let g = 0; g < Math.floor(ratio * 8); g++) {
            ctx.fillRect(px + (px < cx ? -2 : 14), ky + 15 + g * 7, 2.5, 2.5);
          }
        }
      });

      // Center perforated clean-oil outlet tube
      ctx.fillStyle = "#334155";
      ctx.fillRect(cx - 8, ky + 4, 16, 72);
      ctx.fillStyle = ratio >= 1.0 ? "#451A03" : "#F59E0B";
      ctx.fillRect(cx - 5, ky + 4, 10, 72);

      // Bottom Spring-Loaded Bypass Valve!
      const valveY = bypassOpen ? ky + 73 : ky + 78;
      ctx.fillStyle = bypassOpen ? "#EF4444" : "#10B981";
      ctx.fillRect(cx - 12, valveY, 24, 5);
      // Coiled spring under valve
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let sy = valveY + 5; sy <= ky + 94; sy += 3.5) {
        ctx.lineTo(cx + ((Math.round(sy) % 2 === 0) ? -7 : 7), sy);
      }
      ctx.stroke();

      // Flow arrows
      if (!bypassOpen) {
        drawArrow(ctx, kx + 5, ky + 28, cx - 7, ky + 28, "#34D399", 1.4);
        drawArrow(ctx, cx, ky + 55, cx, ky + 2, "#FBBF24", 1.6);
      } else {
        // Dirty oil bypassing straight through popped bottom valve!
        drawArrow(ctx, kx + 5, ky + 82, cx - 2, ky + 71, "#EF4444", 1.7);
        drawArrow(ctx, cx, ky + 66, cx, ky + 2, "#EF4444", 1.7);
      }

      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = bypassOpen ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(bypassOpen ? "BYPASS OPEN: Dirty Oil!" : "Pleats Clean · Bypass Shut", ox + 10, H - 8);
      return;
    }

    if (visualType === "cvt_fluid") {
      // Conical CVT Pulley V-Sheaves + Stamped Steel Push-Belt Element + HCF-2 Fluid Bath
      const fluidCol = ratio < 0.75 ? lerpColor("#E07A5F", "#854D0E", ratio / 0.75) : lerpColor("#854D0E", "#27201C", (ratio - 0.75) / 0.6);
      ctx.fillStyle = fluidCol;
      ctx.globalAlpha = 0.35 + Math.min(0.5, ratio * 0.35);
      ctx.fillRect(ox + 12, 26, pw - 8, 102);
      ctx.globalAlpha = 1;

      // Left & Right Conical Steel Pulley Sheave faces (V-groove cross-section)
      ctx.fillStyle = "#94A3B8";
      ctx.beginPath(); ctx.moveTo(ox + 16, 26); ctx.lineTo(cx - 22, 124); ctx.lineTo(ox + 16, 124); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(ox + pw, 26); ctx.lineTo(cx + 22, 124); ctx.lineTo(ox + pw, 124); ctx.closePath(); ctx.fill();

      // Trapezoidal Stamped Steel Push-Belt Element + Dual Maraging Steel Ring Packs!
      ctx.fillStyle = "#E2E8F0";
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 32, 54); ctx.lineTo(cx + 32, 54);
      ctx.lineTo(cx + 24, 92); ctx.lineTo(cx - 24, 92);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Multi-layer maraging steel bands in belt saddle slots
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(cx - 25, 58, 16, 9);
      ctx.fillRect(cx + 9, 58, 16, 9);

      // Friction contact zone highlight (micro-slip scoring sparks when HCF-2 degrades!)
      if (ratio >= 0.9) {
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(cx - 31, 57); ctx.lineTo(cx - 23, 90); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 31, 57); ctx.lineTo(cx + 23, 90); ctx.stroke();
      } else {
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 31, 57); ctx.lineTo(cx - 23, 90); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 31, 57); ctx.lineTo(cx + 23, 90); ctx.stroke();
      }

      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(ratio === 0 ? "HCF-2 High Belt Grip" : (ratio >= 1.0 ? "Shear Loss · Belt Judder!" : "Traction Film Intact"), ox + 10, H - 8);
      return;
    }

    if (visualType === "atf_fz") {
      // SKYACTIV-Drive Interleaved Multi-Plate Wet Clutch Pack + Mechatronic Solenoid Spool in Blue ATF-FZ
      const atfCol = ratio < 0.75 ? lerpColor("#0EA5E9", "#3B526B", ratio / 0.75) : lerpColor("#3B526B", "#261E1B", (ratio - 0.75) / 0.6);
      ctx.fillStyle = atfCol;
      ctx.globalAlpha = 0.36 + Math.min(0.5, ratio * 0.35);
      ctx.fillRect(ox + 12, 26, pw - 8, 102);
      ctx.globalAlpha = 1;

      // Interleaved Steel Separator Plates & Paper-Friction Discs
      for (let i = 0; i < 4; i++) {
        const py = 32 + i * 16;
        // Steel plate anchored left
        ctx.fillStyle = "#CBD5E1";
        ctx.fillRect(ox + 16, py, pw - 28, 4.5);
        // Friction plate anchored right
        ctx.fillStyle = ratio >= 1.0 ? "#292524" : "#B45309";
        ctx.fillRect(ox + 28, py + 7.5, pw - 28, 5.5);
      }

      // Lower Mechatronic Linear Solenoid Spool Valve channel
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(ox + 18, 103, pw - 20, 20);
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(ox + 26, 106, 16, 14);
      ctx.fillRect(ox + 56, 106, 22, 14);
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(ox + 22, 111, pw - 32, 4);

      if (ratio > 0.45) {
        // Clutch friction debris specks in solenoid bore
        for (let k = 0; k < Math.floor(ratio * 16); k++) {
          ctx.fillStyle = "#09090B";
          ctx.fillRect(ox + 24 + ((k * 19) % (pw - 32)), 96 + ((k * 11) % 26), 2.2, 2.2);
        }
      }
      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
      ctx.fillText(ratio === 0 ? "Blue ATF-FZ · Clean Spool" : (ratio >= 1.0 ? "Clutch Silt · Shift Shock" : "Low-Visc Blue ATF OK"), ox + 10, H - 8);
      return;
    }

    if (visualType === "spark_plug") {
      // Ribbed Alumina Ceramic Nose + 0.6 mm Laser Iridium Tip + Ground Strap + Plasma Arc
      const erode = Math.min(8.5, ratio * 6.5);
      const gapMm = (1.10 + ratio * 0.34).toFixed(2);

      // Threaded steel shell walls
      ctx.fillStyle = "#64748B";
      ctx.fillRect(cx - 28, 26, 10, 34);
      ctx.fillRect(cx + 18, 26, 10, 34);

      // Alumina ceramic insulator nose (darkens with carbon soot as ratio increases)
      ctx.fillStyle = ratio < 0.7 ? "#F8FAFC" : lerpColor("#CBD5E1", "#3F3F46", (ratio - 0.7) / 0.6);
      ctx.beginPath();
      ctx.moveTo(cx - 14, 26); ctx.lineTo(cx + 14, 26);
      ctx.lineTo(cx + 7, 64); ctx.lineTo(cx - 7, 64);
      ctx.closePath(); ctx.fill();

      // Fine 0.6 mm Laser Iridium Center Tip (erodes shorter & rounder with km!)
      const tipBottom = 76 - erode * 0.65;
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(cx - 2.3, 64, 4.6, tipBottom - 64);

      // J-Shaped Ground Electrode Strap (erodes downward widening gap)
      const strapY = 89 + erode * 0.65;
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 5.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 23, 58);
      ctx.lineTo(cx - 23, strapY);
      ctx.lineTo(cx + 6, strapY);
      ctx.stroke();

      // High-voltage plasma spark arc across gap!
      ctx.strokeStyle = ratio >= 1.0 ? "#F97316" : "#38BDF8";
      ctx.lineWidth = ratio >= 1.0 ? 1.4 : 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, tipBottom);
      ctx.lineTo(cx + (ratio >= 0.9 ? 3.5 : 1), (tipBottom + strapY) / 2);
      ctx.lineTo(cx, strapY - 3);
      ctx.stroke();

      // Gap dimension callout on right
      ctx.fillStyle = "#94A3B8";
      ctx.font = "700 9px Inter, sans-serif";
      ctx.fillText(`${gapMm} mm`, cx + 11, (tipBottom + strapY) / 2 + 3);

      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
      ctx.fillText(ratio === 0 ? "1.10 mm Crisp Blue Arc" : (ratio >= 1.0 ? `Wide ${gapMm}mm · Coil Stress!` : `Gap ${gapMm} mm · Firing OK`), ox + 10, H - 8);
      return;
    }

    if (visualType === "brake") {
      // Cast Iron Rotor + Friction Brake Pad + Backing Plate + Hydraulic Caliper Piston & DOT4 Fluid
      const padMm = Math.max(1.6, 10.0 - ratio * 7.2);
      const padPx = Math.max(4, padMm * 1.9);
      const h2oPct = (ratio * 3.6).toFixed(1);
      const fluidCol = ratio < 0.7 ? lerpColor("#FEF08A", "#D97706", ratio / 0.7) : lerpColor("#D97706", "#3F2305", (ratio - 0.7) / 0.6);

      // Spinning brake rotor disc on right
      ctx.fillStyle = ratio >= 1.05 ? "#EA580C" : "#CBD5E1";
      ctx.fillRect(ox + pw - 16, 28, 12, 96);

      // Friction brake pad material pressing against rotor
      const padX = ox + pw - 16 - padPx;
      ctx.fillStyle = padMm <= 3.0 ? "#EF4444" : "#334155";
      ctx.fillRect(padX, 38, padPx, 76);
      // Steel pad backing plate
      ctx.fillStyle = "#64748B";
      ctx.fillRect(padX - 5, 34, 5, 84);

      // Caliper cylinder housing + DOT 3/4 hydraulic fluid chamber + steel piston
      const cylX = ox + 14;
      const pistonW = (padX - 5) - (cylX + 28);
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(cylX, 46, (padX - 5) - cylX, 60);
      // Hydraulic brake fluid behind piston
      ctx.fillStyle = fluidCol;
      ctx.fillRect(cylX + 2, 48, Math.max(18, 26 + (19 - padPx)), 56);
      // Vapor-lock boiling bubbles when moisture >= 3%!
      if (ratio >= 0.85) {
        ctx.fillStyle = "#FCA5A5";
        [[cylX + 10, 62], [cylX + 19, 78], [cylX + 12, 92], [cylX + 24, 66]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, Math.PI * 2); ctx.fill();
        });
      }
      // Hollow caliper steel piston pushing backing plate
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(padX - 5 - Math.max(16, pistonW * 0.55), 50, Math.max(16, pistonW * 0.55), 52);

      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(`${padMm.toFixed(1)}mm Pad · ${h2oPct}% H₂O`, ox + 10, H - 8);
      return;
    }

    if (visualType === "belt") {
      // Multi-Rib 6PK EPDM Serpentine Belt Cross-Section: Backing, Aramid Tensile Cords, 5 V-Ribs
      const by = 48;
      ctx.fillStyle = "#334155";
      ctx.fillRect(ox + 16, by, pw - 16, 13);
      // Embedded tensile cord dots
      ctx.fillStyle = "#FDE047";
      for (let tx = ox + 22; tx < ox + pw - 4; tx += 7) {
        ctx.beginPath(); ctx.arc(tx, by + 7, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      // 5 V-Ribs
      const ribW = (pw - 20) / 5;
      for (let r = 0; r < 5; r++) {
        const rx = ox + 18 + r * ribW;
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.moveTo(rx, by + 13);
        ctx.lineTo(rx + ribW, by + 13);
        ctx.lineTo(rx + ribW * 0.76, by + 44 - Math.min(5, ratio * 4));
        ctx.lineTo(rx + ribW * 0.24, by + 44 - Math.min(5, ratio * 4));
        ctx.closePath();
        ctx.fill();

        // Red thermal root micro-cracks & chunking when worn!
        if (ratio >= 0.75) {
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(rx + ribW * 0.5, by + 40);
          ctx.lineTo(rx + ribW * 0.35, by + 25);
          ctx.stroke();
        }
      }
      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#CBD5E1";
      ctx.fillText(ratio === 0 ? "Full V-Rib Profile & Cords" : (ratio >= 1.0 ? "Root Cracks & Glazed Ribs!" : "EPDM Ribs Flexible"), ox + 10, H - 8);
      return;
    }

    if (visualType === "coolant") {
      // Aluminum Radiator Flat Tube + Louvered Fins + Passivation Inhibitor Film vs Scale/Corrosion
      const baseCol = isCVT ? "#0284C7" : "#16A34A"; // Honda Blue Type-2 vs Mazda Green FL22
      const coolCol = ratio < 0.8 ? baseCol : lerpColor(baseCol, "#451A03", (ratio - 0.8) / 0.6);

      // Aluminum tube walls
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(ox + 16, 40, pw - 16, 8);
      ctx.fillRect(ox + 16, 98, pw - 16, 8);
      // Outer radiator cooling fins above & below
      ctx.strokeStyle = "#64748B";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let fx = ox + 18; fx < ox + pw - 4; fx += 6) {
        ctx.lineTo(fx, fx % 12 === 0 ? 26 : 40);
      }
      ctx.stroke();

      // Flowing coolant channel
      ctx.fillStyle = coolCol;
      ctx.globalAlpha = 0.82;
      ctx.fillRect(ox + 16, 48, pw - 16, 50);
      ctx.globalAlpha = 1;

      if (ratio < 0.85) {
        // Healthy bright silicate-free OAT/P-OAT passivation film lining aluminum walls
        ctx.strokeStyle = "#6EE7B7";
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(ox + 16, 49.5); ctx.lineTo(ox + pw, 49.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox + 16, 96.5); ctx.lineTo(ox + pw, 96.5); ctx.stroke();
        drawArrow(ctx, ox + 26, 73, ox + pw - 14, 73, "#F8FAFC", 1.8);
      } else {
        // White mineral scale + dark pitting corrosion blisters restricting tube!
        ctx.fillStyle = "#D6D3D1";
        for (let sx = ox + 20; sx < ox + pw - 8; sx += 13) {
          ctx.beginPath(); ctx.arc(sx, 49, 4.5, 0, Math.PI); ctx.fill();
          ctx.beginPath(); ctx.arc(sx + 5, 97, 5, Math.PI, Math.PI * 2); ctx.fill();
        }
      }
      ctx.font = "600 9.2px Inter, sans-serif";
      ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#6EE7B7";
      ctx.fillText(ratio === 0 ? (isCVT ? "Type-2 Blue · Anti-Corrosion" : "FL22 Green · Passivated") : (ratio >= 1.0 ? "Inhibitor Depleted · Scale!" : "Coolant pH & Film OK"), ox + 10, H - 8);
      return;
    }

    // Default: Pleated Engine Air / Cabin AC Filter with Airflow Vectors & Dust Cake
    const airflowPct = Math.max(32, Math.round(100 - ratio * 48));
    const mediaCol = ratio < 0.65 ? lerpColor("#F8FAFC", "#94A3B8", ratio / 0.65) : lerpColor("#94A3B8", "#27272A", (ratio - 0.65) / 0.6);

    // Pleated filter zigzag vertical stack
    ctx.strokeStyle = mediaCol;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let py = 30; py <= 122; py += 9) {
      ctx.lineTo(cx + ((Math.round(py / 9) % 2 === 0) ? -14 : 14), py);
    }
    ctx.stroke();

    // Dust / PM2.5 cake buildup on upstream (left) side of pleats
    if (ratio > 0.25) {
      ctx.fillStyle = "#44403C";
      const cakeThick = Math.min(11, ratio * 8.5);
      for (let py = 33; py <= 116; py += 18) {
        ctx.fillRect(cx - 16 - cakeThick, py, cakeThick, 11);
      }
    }

    // Upstream -> Downstream airflow velocity arrows
    const outLen = Math.max(10, 28 - ratio * 16);
    [46, 76, 106].forEach(ay => {
      drawArrow(ctx, ox + 14, ay, cx - 22, ay, "#38BDF8", 1.5);
      drawArrow(ctx, cx + 18, ay, cx + 18 + outLen, ay, ratio >= 1.0 ? "#F59E0B" : "#34D399", 1.5);
    });

    ctx.font = "600 9.2px Inter, sans-serif";
    ctx.fillStyle = ratio >= 1.0 ? "#FCA5A5" : "#7DD3FC";
    ctx.fillText(`${airflowPct}% Clean Airflow`, ox + 10, H - 8);
  };

  drawSide(0, 0);
  drawSide(half, w);
}
