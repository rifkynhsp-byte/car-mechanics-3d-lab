/* Ultra-Detailed Torque Converter, CVT Variator / 6-Speed Planetary AT,
 * Differential, MacPherson Coilover Suspension, Disc/Drum Brakes & 3D Body Spaceframe
 */
import * as THREE from "three";
import {
  makeInvoluteGear, makeHelicalSpring, makePipe, makeLathe,
  makeCurvedVaneRotor, makeMultiPlateClutchPack, makeDetailedDiscBrake
} from "./cad_primitives.js";

export function buildTransAndChassis(ctx, isCVT) {
  const {
    matAlum, matCastAlum, matDarkSteel, matChrome, matBrass, matCopper,
    matRubber, matGlassBlock, regGroup, tagPickable, addPin
  } = ctx;

  const state = {
    // Torque Converter
    tcImpeller: null,
    tcTurbine: null,
    tcStator: null,
    lockupGroup: null,
    lockupMat: null,
    tcParticles: [],
    // Transmission shared
    transFluidMat: null,
    transDrainStream: null,
    solenoidMats: [],
    // CVT
    cvtPriGroup: null,
    cvtSecGroup: null,
    cvtPriMoveSheave: null,
    cvtSecMoveSheave: null,
    cvtBeltSegments: [],
    cvtBandTop: null,
    cvtBandBot: null,
    cvtCounterGear: null,
    beltPhase: 0,
    // 6-Speed Planetary AT
    atSun1: null,
    atSun2: null,
    atCarrier1: null,
    atCarrier2: null,
    atRing1: null,
    atRing2: null,
    planetMeshes: [],
    clutchPacks: [], // array of { discs, activeMat }
    // Differential, Wheels & Brakes
    diffRotGroup: null,
    spiderGears: [],
    rotorMats: [],
    frontPads: [],
    drumShoeL: null,
    drumShoeR: null,
    rearCalPad: null,
    shellGroup: null
  };

  // ==================== 1. SCULPTED 3D TUBULAR AUTOMOTIVE BODY SILHOUETTE ====================
  state.shellGroup = new THREE.Group();
  const frameCol = isCVT ? 0x3b82f6 : 0xef4444;
  const matFrame = new THREE.MeshBasicMaterial({ color: frameCol, transparent: true, opacity: 0.24 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x60a5fa : 0xf87171, transparent: true, opacity: 0.05, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide
  });

  // Left & Right sculpted side profile rails (MPV 7-seater vs Crossover SUV)
  const sideRailProfile = isCVT
    ? [[-2.75, -0.58], [-2.82, -0.18], [-2.55, 0.12], [-1.58, 0.34], [-0.55, 1.08], [1.75, 1.10], [2.62, 0.92], [2.85, -0.10], [2.72, -0.56]]
    : [[-2.70, -0.52], [-2.78, 0.05], [-2.45, 0.32], [-1.35, 0.44], [-0.38, 1.16], [1.55, 1.12], [2.38, 0.56], [2.65, -0.05], [2.55, -0.50]];

  [-1.08, 1.08].forEach(zSide => {
    const pts = sideRailProfile.map(([x, y]) => [x + 0.15, y, zSide * (y > 0.6 ? 0.84 : 1.0)]);
    state.shellGroup.add(makePipe(pts, 0.016, matFrame, 64, 8));
    // Lower sill & front/rear wheel arches
    const archF = [];
    const archR = [];
    for (let a = 0; a <= 12; a++) {
      const ang = (a / 12) * Math.PI;
      archF.push([1.55 - Math.cos(ang) * 0.58, -0.54 + Math.sin(ang) * 0.56, zSide]);
      archR.push([-1.85 - Math.cos(ang) * 0.55, -0.54 + Math.sin(ang) * 0.54, zSide]);
    }
    // Note: in our powertrain frame, front radiator is at x=-2.28, front transaxle wheels at x=+1.55?
    // Wait: radiator is at front (-X), engine behind radiator, transaxle & front driven wheels near x=+1.35!
    // So place front wheel arch centered at x=+1.48 and nose bumper arc at x=-2.65!
    state.shellGroup.add(makePipe(archF, 0.016, matFrame, 24, 8));
  });
  // Cross-bows (Front bumper, hood header, windshield top, rear roof, tail)
  [[-2.62, -0.18, 1.0], [-1.42, 0.36, 0.98], [-0.42, 1.11, 0.84], [1.62, 1.11, 0.84], [2.68, -0.10, 0.96]].forEach(([bx, by, zw]) => {
    state.shellGroup.add(makePipe([[bx, by, -1.06 * zw], [bx, by + 0.04, 0], [bx, by, 1.06 * zw]], 0.015, matFrame, 20, 8));
  });
  // Subtle translucent hood/windshield/roof canopy ribbon
  const canopyPts = sideRailProfile.slice(2, 7);
  const cShape = new THREE.Shape();
  cShape.moveTo(canopyPts[0][0], canopyPts[0][1]);
  for (let i = 1; i < canopyPts.length; i++) cShape.lineTo(canopyPts[i][0], canopyPts[i][1]);
  for (let i = canopyPts.length - 1; i >= 0; i--) cShape.lineTo(canopyPts[i][0], canopyPts[i][1] - 0.02);
  const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: 1.78, bevelEnabled: false });
  cGeo.translate(0.15, 0, -0.89);
  state.shellGroup.add(new THREE.Mesh(cGeo, matGlass));
  ctx.root.add(state.shellGroup);

  // ==================== 2. CUTAWAY 24-VANE TORQUE CONVERTER & TORSIONAL DAMPER ====================
  const tcGrp = regGroup("tc", "Cutaway Torque Converter", new THREE.Vector3(0.14, -0.11, 0), new THREE.Vector3(0.28, 0, 0), "torque_converter");

  // Spun 250-degree cutaway outer steel housing
  const tcHousing = tagPickable(makeLathe([
    [0.08, -0.145], [0.32, -0.135], [0.365, -0.075], [0.365, 0.075], [0.31, 0.135], [0.08, 0.145]
  ], new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8, metalness: 0.55, roughness: 0.25, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false
  }), { segments: 36, phiLength: Math.PI * 1.38, axisX: true }), "torque_converter");
  tcGrp.add(tcHousing);

  // Red 24-Vane Impeller (Pump — welded to engine-driven housing, x = +0.02..+0.11)
  const matImpShell = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.72, roughness: 0.28, side: THREE.DoubleSide });
  const matImpVane = new THREE.MeshStandardMaterial({ color: 0xf87171, metalness: 0.80, roughness: 0.22 });
  state.tcImpeller = makeCurvedVaneRotor({
    outerR: 0.335, innerR: 0.115, depth: 0.095, vanes: 24, twistRad: 0.52,
    cutawayArc: Math.PI * 1.55, shellMat: matImpShell, vaneMat: matImpVane, flipX: false
  });
  state.tcImpeller.position.x = 0.02;

  // Gold 16-Vane Stator (center torque multiplier on one-way sprag clutch!)
  state.tcStator = new THREE.Group();
  const statorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.048, 20), matBrass);
  statorHub.rotation.z = Math.PI / 2;
  state.tcStator.add(statorHub);
  for (let sv = 0; sv < 16; sv++) {
    const a = (sv / 16) * Math.PI * 2;
    const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.068, 0.010), matBrass);
    sBlade.position.set(0, Math.sin(a) * 0.115, Math.cos(a) * 0.115);
    sBlade.rotation.x = -a;
    sBlade.rotateY(-0.48);
    state.tcStator.add(sBlade);
  }

  // Blue 24-Vane Turbine (output to transmission input shaft, x = -0.02..-0.11)
  const matTurbShell = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.72, roughness: 0.28, side: THREE.DoubleSide });
  const matTurbVane = new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.80, roughness: 0.22 });
  state.tcTurbine = makeCurvedVaneRotor({
    outerR: 0.332, innerR: 0.115, depth: 0.095, vanes: 24, twistRad: -0.52,
    cutawayArc: Math.PI * 1.55, shellMat: matTurbShell, vaneMat: matTurbVane, flipX: true
  });
  state.tcTurbine.position.x = -0.01;

  // Multi-Plate Lock-Up Clutch Piston + 6 Tangential Helical Torsional Damper Springs!
  state.lockupGroup = new THREE.Group();
  state.lockupGroup.position.x = -0.115;
  state.lockupMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, metalness: 0.78, roughness: 0.28 });
  const luPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.020, 32, 1, false, 0, Math.PI * 1.6), state.lockupMat);
  luPiston.rotation.z = Math.PI / 2;
  state.lockupGroup.add(luPiston);

  const dampSpringGeo = makeHelicalSpring({ radius: 0.020, wireRadius: 0.0045, turns: 5, height: 0.085, tubularSegments: 44, material: matChrome }).geometry;
  for (let ds = 0; ds < 6; ds++) {
    const a = (ds / 6) * Math.PI * 1.5 + 0.15;
    const sp = new THREE.Mesh(dampSpringGeo, matChrome);
    sp.position.set(0.016, Math.sin(a) * 0.23, Math.cos(a) * 0.23);
    sp.rotation.x = -a + Math.PI / 2;
    state.lockupGroup.add(sp);
  }

  // 72 Hydrokinetic Fluid Vortex Particles circulating through impeller -> turbine -> stator!
  const pGeo = new THREE.SphereGeometry(0.009, 6, 6);
  const pMat = new THREE.MeshBasicMaterial({ color: isCVT ? 0xfdba74 : 0x38bdf8, transparent: true, opacity: 0.85 });
  for (let k = 0; k < 72; k++) {
    const pm = new THREE.Mesh(pGeo, pMat);
    tcGrp.add(pm);
    state.tcParticles.push({ mesh: pm, ringAng: (k / 72) * Math.PI * 1.45 + 0.1, vortexPhase: (k * 0.37) % 1 });
  }

  tcGrp.add(state.tcImpeller, state.tcStator, state.tcTurbine, state.lockupGroup);
  addPin(tcGrp, new THREE.Vector3(0, 0.43, 0), isCVT ? "24-Vane Torque Converter + Damper" : "SKYACTIV Wide Lock-Up TC + Damper", "torque_converter");

  // ==================== 3. CUTAWAY RIBBED TRANSAXLE CASE + VALVE BODY + CVT / 6AT ====================
  const transGrp = regGroup("transmission", "Transmission Assembly", new THREE.Vector3(1.16, -0.11, 0), new THREE.Vector3(1.02, 0, 0), "transmission");

  // Ribbed Cast-Aluminum Transaxle Bellhousing & Case Cutaway
  const caseShell = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.86, 0.94), matGlassBlock), "transmission");
  transGrp.add(caseShell);
  for (let rb = -3; rb <= 3; rb++) {
    const ribTop = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.92), matCastAlum);
    ribTop.position.set(rb * 0.20, 0.43, 0);
    transGrp.add(ribTop);
  }

  // Lower Fluid Sump (Honda HCF-2 Amber-Pink vs Mazda Blue ATF-FZ) + Strainer + Mechatronic Valve Body!
  state.transFluidMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0xe07a5f : 0x0ea5e9, roughness: 0.12, transparent: true, opacity: 0.84
  });
  const transPanFluid = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.84), state.transFluidMat);
  transPanFluid.position.y = -0.35;
  transGrp.add(transPanFluid);

  // Electro-Hydraulic Mechatronic Valve Body Labyrinth + 7 Shift/Line Pressure Solenoids!
  const vbPlate = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.048, 0.56), matAlum);
  vbPlate.position.set(-0.06, -0.25, 0);
  transGrp.add(vbPlate);
  const solColors = [0x2563eb, 0xd97706, 0x10b981, 0xef4444, 0x8b5cf6, 0x06b6d4, 0xf59e0b];
  for (let s = 0; s < 7; s++) {
    const sMat = new THREE.MeshStandardMaterial({ color: solColors[s], emissive: 0x000000, metalness: 0.5, roughness: 0.3 });
    const sol = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.085, 12), sMat);
    sol.rotation.x = Math.PI / 2;
    sol.position.set(-0.42 + s * 0.12, -0.25, 0.28);
    transGrp.add(sol);
    state.solenoidMats.push(sMat);
  }
  // Submerged Flat ATF/CVT Pickup Filter Strainer
  const transStrainer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.32), matDarkSteel);
  transStrainer.position.set(-0.06, -0.31, 0);
  transGrp.add(transStrainer);

  // Animated Trans Fluid Drain Stream (for 3D Service Simulator!)
  state.transDrainStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.018, 0.60, 12),
    new THREE.MeshBasicMaterial({ color: isCVT ? 0xe07a5f : 0x0ea5e9, transparent: true, opacity: 0.9 })
  );
  state.transDrainStream.position.set(0.45, -0.72, 0.20);
  state.transDrainStream.visible = false;
  transGrp.add(state.transDrainStream);

  if (isCVT) {
    // ==================== 3A. HONDA EARTH DREAMS CVT (MOBILIO 2015) ====================
    // 1) Input DNR Forward/Reverse Planetary Set + Multi-Plate Forward Clutch (x = -0.52)
    const dnrSun = makeInvoluteGear({ radius: 0.068, thickness: 0.045, teeth: 14, toothDepth: 0.014, boreRadius: 0.028, material: matBrass });
    dnrSun.position.set(-0.52, 0.10, -0.22);
    const dnrRing = makeInvoluteGear({ radius: 0.145, thickness: 0.048, teeth: 28, toothDepth: 0.014, internal: true, cutawayArc: Math.PI * 1.45, material: matDarkSteel });
    dnrRing.position.set(-0.52, 0.10, -0.22);
    const fwdClutch = makeMultiPlateClutchPack({ outerR: 0.16, innerR: 0.11, plates: 5, spacing: 0.011, steelMat: matChrome, frictionMat: matCopper });
    fwdClutch.group.position.set(-0.41, 0.10, -0.22);
    transGrp.add(dnrSun, dnrRing, fwdClutch.group);

    // 2) Machined Conical Steel Variator Pulleys + Hydraulic Piston Drums + Ball Bearings!
    const matSheave = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.92, roughness: 0.14, side: THREE.DoubleSide });
    const sheaveProfileL = [[0.046, 0.0], [0.275, -0.075], [0.275, -0.105], [0.18, -0.115], [0.18, -0.175], [0.046, -0.175]];
    const sheaveProfileR = [[0.046, 0.0], [0.275, 0.075], [0.275, 0.105], [0.19, 0.115], [0.19, 0.195], [0.046, 0.195]];

    // Primary (Drive) Variator at (x=0.02, y=0.10, z=-0.22)
    state.cvtPriGroup = new THREE.Group();
    state.cvtPriGroup.position.set(0.02, 0.10, -0.22);
    const priShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.86, 22), matDarkSteel);
    priShaft.rotation.z = Math.PI / 2;
    const priFixed = makeLathe(sheaveProfileL, matSheave, { segments: 40, axisX: true });
    priFixed.position.x = -0.025;
    state.cvtPriMoveSheave = makeLathe(sheaveProfileR, matSheave, { segments: 40, axisX: true });
    // End ball bearings
    [-0.34, 0.36].forEach(bx => {
      const brg = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 10, 24), matChrome);
      brg.rotation.y = Math.PI / 2;
      brg.position.x = bx;
      state.cvtPriGroup.add(brg);
    });
    state.cvtPriGroup.add(priShaft, priFixed, state.cvtPriMoveSheave);

    // Secondary (Driven) Variator at (x=0.02, y=-0.06, z=+0.24)
    state.cvtSecGroup = new THREE.Group();
    state.cvtSecGroup.position.set(0.02, -0.06, 0.24);
    const secShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.92, 22), matDarkSteel);
    secShaft.rotation.z = Math.PI / 2;
    const secFixed = makeLathe(sheaveProfileR, matSheave, { segments: 40, axisX: true });
    secFixed.position.x = 0.025;
    state.cvtSecMoveSheave = makeLathe(sheaveProfileL, matSheave, { segments: 40, axisX: true });

    // Secondary output pinion gear meshing to reduction countershaft!
    const secPinion = makeInvoluteGear({ radius: 0.092, thickness: 0.055, teeth: 16, toothDepth: 0.016, boreRadius: 0.045, material: matDarkSteel });
    secPinion.position.x = 0.40;
    state.cvtSecGroup.add(secShaft, secFixed, state.cvtSecMoveSheave, secPinion);

    // Intermediate Helical Reduction Gearset (x = 0.40, y = -0.18, z = 0.10)
    state.cvtCounterGear = makeInvoluteGear({ radius: 0.145, thickness: 0.052, teeth: 26, toothDepth: 0.016, boreRadius: 0.036, material: matCastAlum });
    state.cvtCounterGear.position.set(0.40, -0.16, 0.08);
    transGrp.add(state.cvtCounterGear);

    // 3) 96 Stamped V-Shaped Steel Push-Belt Elements + Dual Multi-Layer Maraging Steel Bands!
    const beltGrp = new THREE.Group();
    beltGrp.position.x = 0.02;
    // Trapezoidal V-element cross-section matching conical pulley groove!
    const elShape = new THREE.Shape();
    elShape.moveTo(-0.044, 0.018);
    elShape.lineTo(0.044, 0.018);
    elShape.lineTo(0.030, -0.018);
    elShape.lineTo(-0.030, -0.018);
    elShape.closePath();
    const elGeo = new THREE.ExtrudeGeometry(elShape, { depth: 0.011, bevelEnabled: false });
    elGeo.translate(0, 0, -0.0055);
    const elMat1 = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.20 });
    const elMat2 = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.24 });

    for (let s = 0; s < 96; s++) {
      const seg = new THREE.Mesh(elGeo, s % 2 === 0 ? elMat1 : elMat2);
      beltGrp.add(seg);
      state.cvtBeltSegments.push({ mesh: seg, u: s / 96 });
    }
    // Dual Steel Retaining Bands riding on the shoulders of the 96 push-elements
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 });
    state.cvtBandTop = new THREE.Mesh(new THREE.BufferGeometry(), bandMat);
    state.cvtBandBot = new THREE.Mesh(new THREE.BufferGeometry(), bandMat);
    beltGrp.add(state.cvtBandTop, state.cvtBandBot);

    transGrp.add(state.cvtPriGroup, state.cvtSecGroup, beltGrp);
    addPin(transGrp, new THREE.Vector3(0.02, 0.48, 0), "96-Element Steel Push-Belt & Variators (HCF-2)", "transmission");
  } else {
    // ==================== 3B. MAZDA SKYACTIV-DRIVE FW6A-EL 6-SPEED PLANETARY AT ====================
    // Central mainshaft
    const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.32, 20), matChrome);
    mainShaft.rotation.z = Math.PI / 2;
    mainShaft.position.set(0, 0.04, 0);
    transGrp.add(mainShaft);

    const matPlanet1 = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.82, roughness: 0.22 });
    const matPlanet2 = new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.82, roughness: 0.22 });

    // Front Planetary Gearset (x = -0.14, y = 0.04) — Real External Sun, 3 Orbiting Toothed Planets, Cutaway Internal-Toothed Ring!
    state.atSun1 = makeInvoluteGear({ radius: 0.095, thickness: 0.12, teeth: 16, toothDepth: 0.018, boreRadius: 0.038, material: matBrass });
    state.atSun1.position.set(-0.14, 0.04, 0);

    state.atCarrier1 = new THREE.Group();
    state.atCarrier1.position.set(-0.14, 0.04, 0);
    const cageRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.012, 8, 28), matDarkSteel);
    cageRing1.rotation.y = Math.PI / 2;
    cageRing1.position.x = -0.072;
    state.atCarrier1.add(cageRing1);

    for (let p = 0; p < 3; p++) {
      const a = (p / 3) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(0, Math.cos(a) * 0.185, Math.sin(a) * 0.185);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.15, 12), matChrome);
      pin.rotation.z = Math.PI / 2;
      const pg = makeInvoluteGear({ radius: 0.082, thickness: 0.115, teeth: 14, toothDepth: 0.018, boreRadius: 0.020, material: matPlanet1 });
      piv.add(pin, pg);
      state.atCarrier1.add(piv);
      state.planetMeshes.push(pg);
    }

    state.atRing1 = makeInvoluteGear({
      radius: 0.278, thickness: 0.125, teeth: 44, toothDepth: 0.018, internal: true, cutawayArc: Math.PI * 1.48, material: matAlum
    });
    state.atRing1.position.set(-0.14, 0.04, 0);

    // Rear Compound Ravigneaux Planetary Gearset (x = +0.16, y = 0.04) — 4 Orbiting Planets!
    state.atSun2 = makeInvoluteGear({ radius: 0.082, thickness: 0.14, teeth: 14, toothDepth: 0.018, boreRadius: 0.038, material: matBrass });
    state.atSun2.position.set(0.16, 0.04, 0);

    state.atCarrier2 = new THREE.Group();
    state.atCarrier2.position.set(0.16, 0.04, 0);
    const cageRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.012, 8, 28), matDarkSteel);
    cageRing2.rotation.y = Math.PI / 2;
    cageRing2.position.x = 0.082;
    state.atCarrier2.add(cageRing2);

    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2 + 0.35;
      const piv = new THREE.Group();
      piv.position.set(0, Math.cos(a) * 0.182, Math.sin(a) * 0.182);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 12), matChrome);
      pin.rotation.z = Math.PI / 2;
      const pg = makeInvoluteGear({ radius: 0.092, thickness: 0.135, teeth: 15, toothDepth: 0.018, boreRadius: 0.020, material: matPlanet2 });
      piv.add(pin, pg);
      state.atCarrier2.add(piv);
      state.planetMeshes.push(pg);
    }

    state.atRing2 = makeInvoluteGear({
      radius: 0.285, thickness: 0.145, teeth: 46, toothDepth: 0.018, internal: true, cutawayArc: Math.PI * 1.48, material: matAlum
    });
    state.atRing2.position.set(0.16, 0.04, 0);

    // 5 Interleaved Multi-Plate Wet Clutch & Brake Packs (C1, C2, C3, B1, B2) that compress & glow green!
    const packPositions = [-0.52, -0.36, 0.01, 0.36, 0.51];
    packPositions.forEach(px => {
      const fMat = new THREE.MeshStandardMaterial({ color: 0x92400e, emissive: 0x000000, roughness: 0.45, metalness: 0.4 });
      const sMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x000000, roughness: 0.25, metalness: 0.85 });
      const pack = makeMultiPlateClutchPack({
        outerR: 0.305, innerR: 0.235, plates: 6, spacing: 0.013, cutawayArc: Math.PI * 1.52, steelMat: sMat, frictionMat: fMat
      });
      pack.group.position.set(px, 0.04, 0);
      transGrp.add(pack.group);
      state.clutchPacks.push({ discs: pack.discs, fMat, sMat });
    });

    transGrp.add(state.atSun1, state.atCarrier1, state.atRing1, state.atSun2, state.atCarrier2, state.atRing2);
    addPin(transGrp, new THREE.Vector3(0.02, 0.48, 0), "Dual Planetary Gearsets & 30-Plate Clutches (ATF-FZ)", "transmission");
  }

  // ==================== 4. BEVEL DIFFERENTIAL, SUBFRAME, MACPHERSON STRUTS & DISC/DRUM BRAKES ====================
  const axleGrp = regGroup("brakes", "Differential, Suspension & Brakes", new THREE.Vector3(1.56, -0.38, 0), new THREE.Vector3(1.48, -0.32, 0), "brakes");

  // Front Subframe Crossmember + Steering Rack + Tie Rods (stationary)
  const subframe = makePipe([[-0.18, -0.18, -0.78], [-0.08, -0.22, 0], [-0.18, -0.18, 0.78]], 0.036, matDarkSteel, 24, 10);
  const steerRack = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.52, 16), matAlum);
  steerRack.rotation.x = Math.PI / 2;
  steerRack.position.set(-0.22, -0.06, 0);
  axleGrp.add(subframe, steerRack);

  // Rotating Final Drive Ring Gear + Open 4-Bevel-Gear Differential Cage + CV Half-Shafts!
  state.diffRotGroup = new THREE.Group();
  // Note: diff rotates around Z-axis (transverse front wheel axis!)
  const ringGear = makeInvoluteGear({ radius: 0.22, thickness: 0.044, teeth: 38, toothDepth: 0.018, boreRadius: 0.11, material: matDarkSteel });
  ringGear.rotation.y = Math.PI / 2; // align gear axis to Z!
  ringGear.position.z = -0.08;
  state.diffRotGroup.add(ringGear);

  // Open Differential Carrier Cage + 4 Spider/Side Bevel Gears
  const diffCage = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 18, 1, true), matCastAlum);
  diffCage.rotation.x = Math.PI / 2;
  state.diffRotGroup.add(diffCage);
  [[0, 0.07, 0, Math.PI / 2], [0, -0.07, 0, -Math.PI / 2], [0, 0, 0.065, 0], [0, 0, -0.065, Math.PI]].forEach(([gx, gy, gz, rx]) => {
    const bg = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.035, 14), matBrass);
    bg.position.set(gx, gy, gz);
    bg.rotation.x = rx;
    state.diffRotGroup.add(bg);
    state.spiderGears.push(bg);
  });

  // Left & Right Steel Half-Shafts + Ribbed Accordion Rubber CV Joint Boots!
  const halfShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.38, 18), matDarkSteel);
  halfShaft.rotation.x = Math.PI / 2;
  state.diffRotGroup.add(halfShaft);

  const bootPts = [];
  for (let b = 0; b <= 12; b++) {
    const r = b === 0 ? 0.028 : (b === 12 ? 0.068 : (b % 2 === 0 ? 0.045 : 0.064));
    bootPts.push([r, (b / 12) * 0.13]);
  }
  [-1, 1].forEach(zSign => {
    [0.24, 0.94].forEach(zAbs => {
      const boot = makeLathe(bootPts, matRubber, { segments: 20 });
      boot.rotation.x = zSign > 0 ? Math.PI / 2 : -Math.PI / 2;
      boot.position.z = zSign * zAbs;
      state.diffRotGroup.add(boot);
    });
  });

  // Left & Right MacPherson Coilover Struts + Lower Control Arms + Ventilated Disc Brakes + 5-Twin-Spoke Alloy Wheels!
  const matSpring = new THREE.MeshStandardMaterial({ color: isCVT ? 0x3b82f6 : 0xef4444, metalness: 0.4, roughness: 0.35 });
  const coilGeo = makeHelicalSpring({ radius: 0.082, wireRadius: 0.013, turns: 5.5, height: 0.42, tubularSegments: 72, material: matSpring }).geometry;

  [-1, 1].forEach(zSign => {
    const zWheel = zSign * 1.16;

    // Lower Wishbone A-Arm + Steering Knuckle + MacPherson Coilover Strut (stationary suspension)
    const armA = makePipe([[-0.16, -0.18, zSign * 0.42], [0.0, -0.14, zSign * 1.04], [0.16, -0.18, zSign * 0.46]], 0.022, matDarkSteel, 18, 8);
    const tieRod = makePipe([[-0.22, -0.06, zSign * 0.72], [-0.12, -0.05, zSign * 1.05]], 0.013, matChrome, 10, 8);
    const strutGrp = new THREE.Group();
    strutGrp.position.set(0.0, 0.36, zSign * 0.98);
    strutGrp.rotation.x = -zSign * 0.14; // kingpin inclination!
    const damperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.38, 16), matDarkSteel);
    damperBody.position.y = -0.18;
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 14), matChrome);
    pistonRod.position.y = 0.12;
    const coil = new THREE.Mesh(coilGeo, matSpring);
    coil.position.y = 0.12;
    const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.032, 18), matDarkSteel);
    topMount.position.y = 0.35;
    strutGrp.add(damperBody, pistonRod, coil, topMount);
    axleGrp.add(armA, tieRod, strutGrp);

    // Ventilated Disc Brake + Multi-Piston Caliper + Clamping Pads!
    const rotorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x000000, metalness: 0.88, roughness: 0.20 });
    state.rotorMats.push(rotorMat);
    const brake = makeDetailedDiscBrake({
      radius: 0.30, thickness: 0.038, ventilated: true,
      caliperColor: isCVT ? 0x2563eb : 0xdc2626, metalMat: rotorMat, darkMat: matDarkSteel
    });
    brake.rotorGrp.position.z = zSign * 1.12;
    brake.calGrp.position.z = zSign * 1.12;
    tagPickable(brake.calGrp.children[0], "brakes");
    tagPickable(brake.rotorGrp.children[0], "brakes");
    state.diffRotGroup.add(brake.rotorGrp);
    axleGrp.add(brake.calGrp);
    state.frontPads.push({ outer: brake.padOuter, inner: brake.padInner, baseZ: 0.038 * 0.62 });

    // Translucent 5-Twin-Spoke Alloy Wheel Rim + Profiled Radial Tire (spins with rotor!)
    const wheelGrp = new THREE.Group();
    wheelGrp.position.z = zWheel;
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, metalness: 0.85, roughness: 0.2, transparent: true, opacity: 0.36, depthWrite: false });
    const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 32, 1, true), rimMat);
    rimBarrel.rotation.x = Math.PI / 2;
    wheelGrp.add(rimBarrel);
    for (let sp = 0; sp < 5; sp++) {
      const a = (sp / 5) * Math.PI * 2;
      [-0.08, 0.08].forEach(da => {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.28, 0.022), rimMat);
        spoke.position.set(Math.cos(a + da) * 0.19, Math.sin(a + da) * 0.19, zSign * 0.08);
        spoke.rotation.z = a + da - Math.PI / 2;
        wheelGrp.add(spoke);
      });
    }
    const tireMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.88, transparent: true, opacity: 0.30, depthWrite: false });
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.105, 14, 36), tireMat);
    wheelGrp.add(tire);
    state.diffRotGroup.add(wheelGrp);
  });

  axleGrp.add(state.diffRotGroup);

  // ==================== 5. REAR BRAKE ARCHITECTURE POD (MOBILIO CUTAWAY DRUM vs CX-5 SOLID DISC) ====================
  const rearBrakePod = new THREE.Group();
  rearBrakePod.position.set(0.68, 0.02, 0.96);
  if (isCVT) {
    // Authentic 2015 Honda Mobilio Rear Leading-Trailing Drum Brake Cutaway!
    const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.016, 28), matDarkSteel);
    backPlate.rotation.x = Math.PI / 2;
    backPlate.position.z = -0.04;
    // Cutaway Cast Iron Finned Brake Drum
    const drumCut = tagPickable(makeLathe([[0.08, -0.04], [0.235, -0.04], [0.235, 0.045], [0.215, 0.045]], matCastAlum, {
      segments: 28, phiLength: Math.PI * 1.15
    }), "brakes");
    drumCut.rotation.x = Math.PI / 2;

    // Left & Right Curved Friction Brake Shoes + Top Hydraulic Wheel Cylinder + Helical Return Spring!
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
    const makeShoe = (a0, a1) => {
      const sh = new THREE.Shape();
      for (let i = 0; i <= 12; i++) {
        const a = a0 + (i / 12) * (a1 - a0);
        const p = [Math.cos(a) * 0.21, Math.sin(a) * 0.21];
        if (i === 0) sh.moveTo(p[0], p[1]); else sh.lineTo(p[0], p[1]);
      }
      for (let i = 12; i >= 0; i--) {
        const a = a0 + (i / 12) * (a1 - a0);
        sh.lineTo(Math.cos(a) * 0.175, Math.sin(a) * 0.175);
      }
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.042, bevelEnabled: false });
      g.translate(0, 0, -0.021);
      return new THREE.Mesh(g, shoeMat);
    };
    state.drumShoeR = makeShoe(-1.15, 1.15);
    state.drumShoeL = makeShoe(Math.PI - 1.15, Math.PI + 1.15);
    const wheelCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.095, 14), matAlum);
    wheelCyl.rotation.z = Math.PI / 2;
    wheelCyl.position.set(0, 0.175, 0);
    const retSpring = makeHelicalSpring({ radius: 0.014, wireRadius: 0.003, turns: 7, height: 0.15, tubularSegments: 42, material: matChrome });
    retSpring.rotation.z = Math.PI / 2;
    retSpring.position.set(0, 0.11, 0);

    rearBrakePod.add(backPlate, drumCut, state.drumShoeL, state.drumShoeR, wheelCyl, retSpring);
  } else {
    // Authentic 2014 Mazda CX-5 Rear Solid Disc Brake & Floating Caliper!
    const rearDisc = makeDetailedDiscBrake({
      radius: 0.23, thickness: 0.024, ventilated: false,
      caliperColor: 0xdc2626, metalMat: matChrome, darkMat: matDarkSteel
    });
    rearBrakePod.add(rearDisc.rotorGrp, rearDisc.calGrp);
    state.rearCalPad = rearDisc.padOuter;
  }
  axleGrp.add(rearBrakePod);
  addPin(axleGrp, new THREE.Vector3(0.05, 0.44, 1.02), isCVT ? "MacPherson Struts, Vent Disc & Rear Drum" : "MacPherson Struts & 4-Wheel Discs", "brakes");

  return state;
}
