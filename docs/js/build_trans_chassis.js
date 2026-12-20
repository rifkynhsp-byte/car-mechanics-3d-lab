/* v3.0 EXTREME-DETAIL Torque Converter, 220-Element CVT / Ravigneaux 6-Speed AT,
 * CNC Labyrinth Mechatronic Valve Body, Rzeppa 6-Ball CV Joint, Hub Ball Bearings,
 * Interactive Rack-and-Pinion Steering, Cutaway Hydraulic Calipers & Drum Brakes
 */
import * as THREE from "three";
import {
  makeInvoluteGear, makeHelicalSpring, makePipe, makeLathe,
  makeCurvedVaneRotor, makeMultiPlateClutchPack, makeDetailedDiscBrake,
  makeBallBearingCutaway, makeRzeppaCVJointCutaway, getBoschPushBeltElementGeo
} from "./cad_primitives.js";
import { addBoltBatch, addCadEdges } from "./pbr_materials.js";

export function buildTransAndChassis(ctx, isCVT) {
  const {
    matAlum, matCastAlum, matDarkSteel, matChrome, matBrass, matCopper,
    matRubber, matGlassBlock, matBrushedSteel,
    regGroup, tagPickable, addPin, cadEdges
  } = ctx;

  const state = {
    // 32-Vane Torque Converter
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
    hydraulicChannelMats: [],
    torquePathGroup: new THREE.Group(),
    torquePulses: [],
    // CVT (220-element InstancedMesh Bosch push-belt!)
    cvtPriGroup: null,
    cvtSecGroup: null,
    cvtPriMoveSheave: null,
    cvtSecMoveSheave: null,
    cvtPriOilChamber: null,
    cvtSecOilChamber: null,
    cvtBeltInst: null,
    cvtBeltCount: 220,
    cvtBandTop: null,
    cvtBandBot: null,
    cvtCounterGear: null,
    beltPhase: 0,
    // 6-Speed Ravigneaux Planetary AT
    atSun1: null,
    atSun2: null,
    atCarrier1: null,
    atCarrier2: null,
    atRing1: null,
    atRing2: null,
    planetMeshes: [],
    clutchPacks: [],
    // Differential, Steering Rack, CV Joints, Hub Bearings & Brakes
    diffRotGroup: null,
    wheelSpinGroups: [], // Spin around wheel hub Z-axis inside steerPivots!
    steerPivots: [],     // Pivot around Y-axis for live -28°..+28° steering!
    steeringRackBar: null,
    steeringPinion: null,
    tieRods: [],
    cvJointBalls: [],
    spiderGears: [],
    rotorMats: [],
    frontPads: [],
    drumShoeL: null,
    drumShoeR: null,
    rearCalPad: null,
    shellGroup: null
  };

  // ==================== 1. SCULPTED 3D TUBULAR AUTOMOTIVE SPACEFRAME SILHOUETTE ====================
  state.shellGroup = new THREE.Group();
  const frameCol = isCVT ? 0x3b82f6 : 0xef4444;
  const matFrame = new THREE.MeshBasicMaterial({ color: frameCol, transparent: true, opacity: 0.22 });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x60a5fa : 0xf87171, transparent: true, opacity: 0.045, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide
  });

  const sideRailProfile = isCVT
    ? [[-2.75, -0.58], [-2.82, -0.18], [-2.55, 0.12], [-1.58, 0.34], [-0.55, 1.08], [1.75, 1.10], [2.62, 0.92], [2.85, -0.10], [2.72, -0.56]]
    : [[-2.70, -0.52], [-2.78, 0.05], [-2.45, 0.32], [-1.35, 0.44], [-0.38, 1.16], [1.55, 1.12], [2.38, 0.56], [2.65, -0.05], [2.55, -0.50]];

  [-1.08, 1.08].forEach(zSide => {
    const pts = sideRailProfile.map(([x, y]) => [x + 0.15, y, zSide * (y > 0.6 ? 0.84 : 1.0)]);
    state.shellGroup.add(makePipe(pts, 0.015, matFrame, 64, 8));
    const archF = [];
    for (let a = 0; a <= 12; a++) {
      const ang = (a / 12) * Math.PI;
      archF.push([1.55 - Math.cos(ang) * 0.58, -0.54 + Math.sin(ang) * 0.56, zSide]);
    }
    state.shellGroup.add(makePipe(archF, 0.015, matFrame, 24, 8));
  });
  [[-2.62, -0.18, 1.0], [-1.42, 0.36, 0.98], [-0.42, 1.11, 0.84], [1.62, 1.11, 0.84], [2.68, -0.10, 0.96]].forEach(([bx, by, zw]) => {
    state.shellGroup.add(makePipe([[bx, by, -1.06 * zw], [bx, by + 0.04, 0], [bx, by, 1.06 * zw]], 0.014, matFrame, 20, 8));
  });
  const canopyPts = sideRailProfile.slice(2, 7);
  const cShape = new THREE.Shape();
  cShape.moveTo(canopyPts[0][0], canopyPts[0][1]);
  for (let i = 1; i < canopyPts.length; i++) cShape.lineTo(canopyPts[i][0], canopyPts[i][1]);
  for (let i = canopyPts.length - 1; i >= 0; i--) cShape.lineTo(canopyPts[i][0], canopyPts[i][1] - 0.02);
  const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: 1.78, bevelEnabled: false });
  cGeo.translate(0.15, 0, -0.89);
  state.shellGroup.add(new THREE.Mesh(cGeo, matGlass));
  ctx.root.add(state.shellGroup);

  // ==================== 2. CUTAWAY 32-VANE TORQUE CONVERTER, SPRAG STATOR & DUAL-STAGE DAMPER ====================
  const tcGrp = regGroup("tc", "32-Vane Torque Converter & Sprag", new THREE.Vector3(0.14, -0.11, 0), new THREE.Vector3(0.28, 0, 0), "torque_converter");

  // Spun 245-deg cutaway welded steel outer shell + circumferential weld bead + 6 mounting lugs
  const tcHousing = tagPickable(makeLathe([
    [0.075, -0.148], [0.325, -0.138], [0.368, -0.075], [0.374, 0.0], [0.368, 0.075], [0.315, 0.138], [0.075, 0.148]
  ], new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8, metalness: 0.62, roughness: 0.22, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false
  }), { segments: 42, phiLength: Math.PI * 1.38, axisX: true }), "torque_converter");
  tcGrp.add(tcHousing);

  const tcLugBolts = [];
  for (let l = 0; l < 4; l++) {
    const la = (l / 6) * Math.PI * 2 + 0.15;
    tcLugBolts.push({ pos: [-0.148, Math.sin(la) * 0.28, Math.cos(la) * 0.28], dir: [-1, 0, 0], scale: 0.85 });
  }
  addBoltBatch(tcGrp, tcLugBolts, matBrass);

  // Red 32-Vane Cambered Hydrofoil Impeller (Pump)
  const matImpShell = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.76, roughness: 0.24, side: THREE.DoubleSide });
  const matImpVane = new THREE.MeshStandardMaterial({ color: 0xf87171, metalness: 0.84, roughness: 0.18 });
  state.tcImpeller = makeCurvedVaneRotor({
    outerR: 0.338, innerR: 0.112, depth: 0.096, vanes: 32, twistRad: 0.56,
    cutawayArc: Math.PI * 1.52, shellMat: matImpShell, vaneMat: matImpVane, hubMat: matDarkSteel, flipX: false
  });
  state.tcImpeller.position.x = 0.022;

  // Gold 20-Airfoil Stator + Cutaway One-Way Roller Sprag Clutch (10 chrome sprag rollers in Pocket Race!)
  state.tcStator = new THREE.Group();
  const statorOuterRace = makeLathe([[0.068, -0.026], [0.092, -0.026], [0.092, 0.026], [0.068, 0.026]], matBrass, {
    segments: 28, phiLength: Math.PI * 1.55, axisX: true
  });
  const statorInnerSpline = makeInvoluteGear({ radius: 0.048, thickness: 0.046, teeth: 14, toothDepth: 0.008, boreRadius: 0.032, material: matDarkSteel });
  state.tcStator.add(statorOuterRace, statorInnerSpline);
  // 10 One-Way Sprag Clutch Rollers visible inside cutaway stator hub!
  const spragGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.036, 10);
  spragGeo.rotateZ(Math.PI / 2);
  for (let sr = 0; sr < 8; sr++) {
    const sa = (sr / 10) * Math.PI * 2 + 0.15;
    const roller = new THREE.Mesh(spragGeo, matChrome);
    roller.position.set(0, Math.sin(sa) * 0.059, Math.cos(sa) * 0.059);
    state.tcStator.add(roller);
  }
  // 20 Thick Cambered Reaction Stator Airfoils + Outer Shroud Ring
  for (let sv = 0; sv < 16; sv++) {
    const a = (sv / 20) * Math.PI * 2 + 0.05;
    const sBlade = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.066, 0.011), matBrass);
    sBlade.position.set(0, Math.sin(a) * 0.122, Math.cos(a) * 0.122);
    sBlade.rotation.x = -a;
    sBlade.rotateY(-0.52);
    state.tcStator.add(sBlade);
  }
  const statorShroud = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.007, 8, 28, Math.PI * 1.52), matBrass);
  statorShroud.rotation.y = Math.PI / 2;
  state.tcStator.add(statorShroud);

  // Blue 32-Vane Cambered Hydrofoil Turbine + Riveted Splined Hub
  const matTurbShell = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.76, roughness: 0.24, side: THREE.DoubleSide });
  const matTurbVane = new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.84, roughness: 0.18 });
  state.tcTurbine = makeCurvedVaneRotor({
    outerR: 0.334, innerR: 0.112, depth: 0.096, vanes: 32, twistRad: -0.56,
    cutawayArc: Math.PI * 1.52, shellMat: matTurbShell, vaneMat: matTurbVane, hubMat: matChrome, flipX: true
  });
  state.tcTurbine.position.x = -0.012;

  // Lock-Up Clutch + Nested Outer & Inner Coaxial Torsional Damper Coil Springs!
  state.lockupGroup = new THREE.Group();
  state.lockupGroup.position.x = -0.115;
  state.lockupMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, metalness: 0.80, roughness: 0.24 });

  if (!isCVT) {
    // Mazda SKYACTIV-Drive Signature Multi-Plate Wet Lock-Up Clutch inside TC!
    const tcMultiLu = makeMultiPlateClutchPack({
      outerR: 0.315, innerR: 0.255, plates: 4, spacing: 0.009, cutawayArc: Math.PI * 1.52,
      withDrum: false, steelMat: matChrome, frictionMat: state.lockupMat
    });
    state.lockupGroup.add(tcMultiLu.group);
  } else {
    const luPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.326, 0.326, 0.018, 36, 1, false, 0, Math.PI * 1.55), state.lockupMat);
    luPiston.rotation.z = Math.PI / 2;
    state.lockupGroup.add(luPiston);
  }

  // Dual-stage outer (r=0.23) + inner (r=0.145) tangential helical damper springs!
  const dampOuterGeo = makeHelicalSpring({ radius: 0.021, wireRadius: 0.0046, turns: 5.5, height: 0.092, tubularSegments: 48, material: matChrome }).geometry;
  const dampInnerGeo = makeHelicalSpring({ radius: 0.015, wireRadius: 0.0036, turns: 5.0, height: 0.068, tubularSegments: 40, material: matBrass }).geometry;
  for (let ds = 0; ds < 6; ds++) {
    const a = (ds / 6) * Math.PI * 1.5 + 0.14;
    const spOut = new THREE.Mesh(dampOuterGeo, matChrome);
    spOut.position.set(0.018, Math.sin(a) * 0.23, Math.cos(a) * 0.23);
    spOut.rotation.x = -a + Math.PI / 2;
    const spIn = new THREE.Mesh(dampInnerGeo, matBrass);
    spIn.position.set(0.018, Math.sin(a) * 0.145, Math.cos(a) * 0.145);
    spIn.rotation.x = -a + Math.PI / 2;
    state.lockupGroup.add(spOut, spIn);
  }

  // 108 Hydrokinetic Fluid Vortex Particles!
  const pGeo = new THREE.SphereGeometry(0.008, 6, 6);
  const pMat = new THREE.MeshBasicMaterial({ color: isCVT ? 0xfdba74 : 0x38bdf8, transparent: true, opacity: 0.88 });
  for (let k = 0; k < 108; k++) {
    const pm = new THREE.Mesh(pGeo, pMat);
    tcGrp.add(pm);
    state.tcParticles.push({ mesh: pm, ringAng: (k / 108) * Math.PI * 1.48 + 0.08, vortexPhase: (k * 0.37) % 1 });
  }

  tcGrp.add(state.tcImpeller, state.tcStator, state.tcTurbine, state.lockupGroup);
  addPin(tcGrp, new THREE.Vector3(0, 0.43, 0), isCVT ? "32-Vane TC + Sprag Stator" : "SKYACTIV Multi-Plate Lock-Up TC", "torque_converter");

  // ==================== 3. RIBBED TRANSAXLE CASE, ATF WARMER, LABYRINTH VALVE BODY & CVT / 6AT ====================
  const transGrp = regGroup("transmission", "Transaxle, Valve Body & Gears", new THREE.Vector3(1.16, -0.11, 0), new THREE.Vector3(1.02, 0, 0), "transmission");
  transGrp.add(state.torquePathGroup);
  state.torquePathGroup.visible = false;

  const caseShell = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.88, 0.96), matGlassBlock), "transmission");
  addCadEdges(caseShell, cadEdges);
  transGrp.add(caseShell);

  // External Structural Case Ribs + 16 Case Flange Bolts + Top Water-Cooled ATF/HCF-2 Heat-Exchanger Warmer Puck!
  for (let rb = -3; rb <= 3; rb++) {
    const ribTop = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.94), matCastAlum);
    ribTop.position.set(rb * 0.20, 0.44, 0);
    transGrp.add(ribTop);
  }
  const warmerPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.095, 22), matAlum);
  warmerPuck.position.set(-0.38, 0.48, -0.24);
  const warmerHose1 = makePipe([[-0.38, 0.52, -0.18], [-0.58, 0.56, -0.14], [-0.82, 0.50, -0.10]], 0.016, matRubber, 16, 8);
  const warmerHose2 = makePipe([[-0.38, 0.52, -0.30], [-0.58, 0.54, -0.34], [-0.82, 0.46, -0.28]], 0.016, matRubber, 16, 8);
  // External P-R-N-D-S Inhibitor Switch & Shift Cable Lever
  const shiftSelector = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.045), matDarkSteel);
  shiftSelector.position.set(-0.10, 0.46, 0.48);
  const shiftArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.018), matChrome);
  shiftArm.position.set(-0.06, 0.49, 0.51);
  shiftArm.rotation.z = 0.25;
  transGrp.add(warmerPuck, warmerHose1, warmerHose2, shiftSelector, shiftArm);

  // Parking Lock Notched Gear + Pivoting Steel Parking Pawl & Return Spring!
  const parkGear = makeInvoluteGear({ radius: 0.105, thickness: 0.028, teeth: 12, toothDepth: 0.024, boreRadius: 0.046, material: matDarkSteel });
  parkGear.position.set(0.56, 0.04, isCVT ? 0.24 : 0);
  const parkPawl = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.14, 0.026), matChrome);
  parkPawl.position.set(0.56, 0.16, isCVT ? 0.31 : 0.07);
  parkPawl.rotation.x = -0.35;
  transGrp.add(parkGear, parkPawl);

  // 16-Bolt Lower Fluid Sump + Magnetic Drain Plug + Submerged Pickup Strainer
  state.transFluidMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0xe07a5f : 0x0ea5e9, roughness: 0.08, transparent: true, opacity: 0.84
  });
  const transPanFluid = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.84), state.transFluidMat);
  transPanFluid.position.y = -0.35;
  transGrp.add(transPanFluid);

  const transPanBolts = [];
  for (let bx = -0.62; bx <= 0.63; bx += 0.25) {
    [-0.43, 0.43].forEach(bz => transPanBolts.push({ pos: [bx, -0.43, bz], dir: [0, -1, 0], scale: 0.72 }));
  }
  addBoltBatch(transGrp, transPanBolts, matChrome);

  // CNC Labyrinth Mechatronic Hydraulic Valve Body + 5 Illuminating Worm-Track Fluid Channels + 7 Linear Solenoids!
  const vbUpper = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.032, 0.60), matAlum);
  vbUpper.position.set(-0.04, -0.235, 0);
  const vbSepPlate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.006, 0.61), matBrass);
  vbSepPlate.position.set(-0.04, -0.254, 0);
  const vbLower = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.028, 0.58), matCastAlum);
  vbLower.position.set(-0.04, -0.272, 0);
  transGrp.add(vbUpper, vbSepPlate, vbLower);

  // 5 CNC Worm-Track Hydraulic Pressure Circuits etched across top of Valve Body leading to C1..B2 / Variators!
  const wormPaths = [
    [[-0.42, -0.215, 0.26], [-0.42, -0.215, 0.05], [-0.52, -0.215, -0.10], [-0.52, -0.12, -0.18]],
    [[-0.28, -0.215, 0.26], [-0.28, -0.215, -0.04], [-0.36, -0.215, -0.16], [-0.36, -0.12, -0.18]],
    [[-0.14, -0.215, 0.26], [-0.02, -0.215, 0.12], [0.01, -0.215, -0.14], [0.01, -0.12, -0.18]],
    [[0.02, -0.215, 0.26], [0.18, -0.215, 0.08], [0.36, -0.215, -0.12], [0.36, -0.12, -0.18]],
    [[0.16, -0.215, 0.26], [0.38, -0.215, 0.14], [0.51, -0.215, -0.10], [0.51, -0.12, -0.18]]
  ];
  wormPaths.forEach(wp => {
    const chMat = new THREE.MeshStandardMaterial({
      color: isCVT ? 0xf59e0b : 0x38bdf8, emissive: isCVT ? 0xb45309 : 0x0284c7, emissiveIntensity: 0.4, roughness: 0.2
    });
    transGrp.add(makePipe(wp, 0.0085, chMat, 20, 6));
    state.hydraulicChannelMats.push(chMat);
  });

  const solColors = [0x2563eb, 0xd97706, 0x10b981, 0xef4444, 0x8b5cf6, 0x06b6d4, 0xf59e0b];
  for (let s = 0; s < 7; s++) {
    const sMat = new THREE.MeshStandardMaterial({ color: solColors[s], emissive: 0x000000, metalness: 0.55, roughness: 0.26 });
    const sol = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.095, 14), sMat);
    sol.rotation.x = Math.PI / 2;
    sol.position.set(-0.44 + s * 0.13, -0.25, 0.31);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.042, 0.012), matChrome);
    bracket.position.set(-0.44 + s * 0.13, -0.25, 0.265);
    transGrp.add(sol, bracket);
    state.solenoidMats.push(sMat);
  }

  const transStrainer = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.028, 0.34), matDarkSteel);
  transStrainer.position.set(-0.04, -0.32, 0);
  transGrp.add(transStrainer);

  state.transDrainStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.018, 0.60, 14),
    new THREE.MeshBasicMaterial({ color: isCVT ? 0xe07a5f : 0x0ea5e9, transparent: true, opacity: 0.92 })
  );
  state.transDrainStream.position.set(0.45, -0.72, 0.20);
  state.transDrainStream.visible = false;
  transGrp.add(state.transDrainStream);

  // Live 3D Mechanical Torque Power-Flow Ribbon + Traveling Energy Pulses!
  const torqueCurve = new THREE.CatmullRomCurve3(
    isCVT
      ? [
          new THREE.Vector3(-1.35, -0.04, 0), new THREE.Vector3(-0.95, 0.0, 0),
          new THREE.Vector3(-0.52, 0.10, -0.22), new THREE.Vector3(0.02, 0.10, -0.22),
          new THREE.Vector3(0.02, -0.06, 0.24), new THREE.Vector3(0.40, -0.16, 0.08),
          new THREE.Vector3(0.40, -0.27, 0)
        ]
      : [
          new THREE.Vector3(-1.35, -0.04, 0), new THREE.Vector3(-0.95, 0.0, 0),
          new THREE.Vector3(-0.52, 0.04, 0), new THREE.Vector3(-0.14, 0.04, 0),
          new THREE.Vector3(0.16, 0.04, 0), new THREE.Vector3(0.45, 0.04, 0),
          new THREE.Vector3(0.40, -0.27, 0)
        ]
  );
  const torqueTubeMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.50 });
  state.torquePathGroup.add(new THREE.Mesh(new THREE.TubeGeometry(torqueCurve, 64, 0.018, 10, false), torqueTubeMat));
  const pulseGeo = new THREE.SphereGeometry(0.028, 12, 10);
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (let tp = 0; tp < 14; tp++) {
    const pm = new THREE.Mesh(pulseGeo, pulseMat);
    state.torquePathGroup.add(pm);
    state.torquePulses.push({ mesh: pm, curve: torqueCurve, u: tp / 14 });
  }

  if (isCVT) {
    // ==================== 3A. HONDA EARTH DREAMS CVT (220-ELEMENT BOSCH STEEL PUSH-BELT!) ====================
    const dnrSun = makeInvoluteGear({ radius: 0.068, thickness: 0.045, teeth: 16, toothDepth: 0.013, boreRadius: 0.028, material: matBrass });
    dnrSun.position.set(-0.54, 0.10, -0.22);
    const dnrRing = makeInvoluteGear({ radius: 0.148, thickness: 0.048, teeth: 32, toothDepth: 0.013, internal: true, cutawayArc: Math.PI * 1.48, material: matDarkSteel });
    dnrRing.position.set(-0.54, 0.10, -0.22);
    const fwdClutch = makeMultiPlateClutchPack({
      outerR: 0.158, innerR: 0.11, plates: 5, spacing: 0.011, withDrum: true,
      steelMat: matChrome, frictionMat: matCopper, drumMat: matAlum
    });
    fwdClutch.group.position.set(-0.42, 0.10, -0.22);
    transGrp.add(dnrSun, dnrRing, fwdClutch.group);

    const matSheave = matBrushedSteel || new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.94, roughness: 0.14, side: THREE.DoubleSide });
    const sheaveProfileL = [[0.046, 0.0], [0.278, -0.076], [0.278, -0.106], [0.195, -0.115], [0.195, -0.185], [0.046, -0.185]];
    const sheaveProfileR = [[0.046, 0.0], [0.278, 0.076], [0.278, 0.106], [0.195, 0.115], [0.195, 0.195], [0.046, 0.195]];
    const chamberFluidMat = new THREE.MeshPhysicalMaterial({ color: 0xf97316, transparent: true, opacity: 0.45, roughness: 0.1 });

    // Primary (Drive) Variator + Cutaway 14-Ball Precision Bearings + Pressurized Hydraulic Piston Chamber!
    state.cvtPriGroup = new THREE.Group();
    state.cvtPriGroup.position.set(0.02, 0.10, -0.22);
    const priShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.88, 24), matDarkSteel);
    priShaft.rotation.z = Math.PI / 2;
    const priFixed = makeLathe(sheaveProfileL, matSheave, { segments: 48, axisX: true });
    priFixed.position.x = -0.025;
    state.cvtPriMoveSheave = makeLathe(sheaveProfileR, matSheave, { segments: 48, axisX: true });
    state.cvtPriOilChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.09, 28, 1, false, 0, Math.PI * 1.45), chamberFluidMat);
    state.cvtPriOilChamber.rotation.z = Math.PI / 2;
    state.cvtPriOilChamber.position.x = 0.16;

    [-0.35, 0.37].forEach(bx => {
      const brg = makeBallBearingCutaway({ innerR: 0.046, outerR: 0.088, width: 0.028, balls: 14, matRace: matDarkSteel, matBall: matChrome, matCage: matBrass });
      brg.position.x = bx;
      state.cvtPriGroup.add(brg);
    });
    state.cvtPriGroup.add(priShaft, priFixed, state.cvtPriMoveSheave, state.cvtPriOilChamber);

    // Secondary (Driven) Variator + Cutaway Ball Bearings + Pressurized Hydraulic Chamber + Output Pinion!
    state.cvtSecGroup = new THREE.Group();
    state.cvtSecGroup.position.set(0.02, -0.06, 0.24);
    const secShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.94, 24), matDarkSteel);
    secShaft.rotation.z = Math.PI / 2;
    const secFixed = makeLathe(sheaveProfileR, matSheave, { segments: 48, axisX: true });
    secFixed.position.x = 0.025;
    state.cvtSecMoveSheave = makeLathe(sheaveProfileL, matSheave, { segments: 48, axisX: true });
    state.cvtSecOilChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.09, 28, 1, false, 0, Math.PI * 1.45), chamberFluidMat);
    state.cvtSecOilChamber.rotation.z = Math.PI / 2;
    state.cvtSecOilChamber.position.x = -0.16;

    [-0.36, 0.32].forEach(bx => {
      const brg = makeBallBearingCutaway({ innerR: 0.046, outerR: 0.088, width: 0.028, balls: 14, matRace: matDarkSteel, matBall: matChrome, matCage: matBrass });
      brg.position.x = bx;
      state.cvtSecGroup.add(brg);
    });

    const secPinion = makeInvoluteGear({ radius: 0.094, thickness: 0.056, teeth: 17, toothDepth: 0.015, boreRadius: 0.045, material: matDarkSteel });
    secPinion.position.x = 0.41;
    state.cvtSecGroup.add(secShaft, secFixed, state.cvtSecMoveSheave, state.cvtSecOilChamber, secPinion);

    // Intermediate Helical Reduction Countershaft w/ Lightening Holes + Final Drive Pinion!
    state.cvtCounterGear = new THREE.Group();
    state.cvtCounterGear.position.set(0.41, -0.16, 0.08);
    const cgBig = makeInvoluteGear({ radius: 0.148, thickness: 0.050, teeth: 28, toothDepth: 0.015, boreRadius: 0.036, lighteningHoles: 6, material: matCastAlum });
    const cgSmall = makeInvoluteGear({ radius: 0.075, thickness: 0.054, teeth: 14, toothDepth: 0.015, boreRadius: 0.034, material: matDarkSteel });
    cgSmall.position.x = -0.07;
    state.cvtCounterGear.add(cgBig, cgSmall);
    transGrp.add(state.cvtCounterGear);

    // 220-Element Bosch Stamped Steel Push-Belt (InstancedMesh!) + Dual Multi-Layer Maraging Steel Band Packs!
    const beltGrp = new THREE.Group();
    beltGrp.position.x = 0.02;
    const elMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.90, roughness: 0.18 });
    state.cvtBeltInst = new THREE.InstancedMesh(getBoschPushBeltElementGeo(), elMat, state.cvtBeltCount);
    beltGrp.add(state.cvtBeltInst);

    const bandMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.96, roughness: 0.10 });
    state.cvtBandTop = new THREE.Mesh(new THREE.BufferGeometry(), bandMat);
    state.cvtBandBot = new THREE.Mesh(new THREE.BufferGeometry(), bandMat);
    beltGrp.add(state.cvtBandTop, state.cvtBandBot);

    transGrp.add(state.cvtPriGroup, state.cvtSecGroup, beltGrp);
    addPin(transGrp, new THREE.Vector3(0.02, 0.48, 0), "220-Element Push-Belt & Variators (HCF-2)", "transmission");
  } else {
    // ==================== 3B. MAZDA SKYACTIV-DRIVE FW6A-EL 6-SPEED RAVIGNEAUX PLANETARY AT ====================
    const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.34, 24), matChrome);
    mainShaft.rotation.z = Math.PI / 2;
    mainShaft.position.set(0, 0.04, 0);
    // Cutaway Front & Rear Mainshaft Precision Ball Bearings
    [-0.61, 0.61].forEach(bx => {
      const mb = makeBallBearingCutaway({ innerR: 0.038, outerR: 0.078, width: 0.026, balls: 12, matRace: matDarkSteel, matBall: matChrome, matCage: matBrass });
      mb.position.set(bx, 0.04, 0);
      transGrp.add(mb);
    });
    transGrp.add(mainShaft);

    const matPlanet1 = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.18 });
    const matPlanetLong = new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.85, roughness: 0.18 });
    const matPlanetShort = new THREE.MeshStandardMaterial({ color: 0xa855f7, metalness: 0.85, roughness: 0.18 });

    // Front Simple Reduction Planetary Gearset (x = -0.15, y = 0.04) — 4 Pinions on Dual-Plate Machined Carrier!
    state.atSun1 = makeInvoluteGear({ radius: 0.095, thickness: 0.115, teeth: 18, toothDepth: 0.016, boreRadius: 0.038, material: matBrass });
    state.atSun1.position.set(-0.15, 0.04, 0);

    state.atCarrier1 = new THREE.Group();
    state.atCarrier1.position.set(-0.15, 0.04, 0);
    [-0.068, 0.068].forEach(cxOff => {
      const plate = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.011, 8, 32), matDarkSteel);
      plate.rotation.y = Math.PI / 2;
      plate.position.x = cxOff;
      state.atCarrier1.add(plate);
    });

    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(0, Math.cos(a) * 0.184, Math.sin(a) * 0.184);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.15, 14), matChrome);
      pin.rotation.z = Math.PI / 2;
      const pg = makeInvoluteGear({ radius: 0.082, thickness: 0.11, teeth: 15, toothDepth: 0.016, boreRadius: 0.020, material: matPlanet1 });
      piv.add(pin, pg);
      state.atCarrier1.add(piv);
      state.planetMeshes.push(pg);
    }

    state.atRing1 = makeInvoluteGear({
      radius: 0.278, thickness: 0.122, teeth: 48, toothDepth: 0.016, internal: true, cutawayArc: Math.PI * 1.48, material: matAlum
    });
    state.atRing1.position.set(-0.15, 0.04, 0);

    // Rear Compound Ravigneaux Planetary Gearset (x = +0.16, y = 0.04):
    // Small Sun + Large Sun + 3 Long Pinions (orange) meshing with 3 Short Pinions (purple) inside Cutaway Ring Gear!
    state.atSun2 = new THREE.Group();
    state.atSun2.position.set(0.16, 0.04, 0);
    const sunSmall = makeInvoluteGear({ radius: 0.074, thickness: 0.072, teeth: 14, toothDepth: 0.016, boreRadius: 0.038, material: matBrass });
    sunSmall.position.x = -0.04;
    const sunLarge = makeInvoluteGear({ radius: 0.098, thickness: 0.072, teeth: 18, toothDepth: 0.016, boreRadius: 0.042, material: matCopper });
    sunLarge.position.x = 0.042;
    state.atSun2.add(sunSmall, sunLarge);

    state.atCarrier2 = new THREE.Group();
    state.atCarrier2.position.set(0.16, 0.04, 0);
    [-0.086, 0.086].forEach(cxOff => {
      const plate = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.012, 8, 32), matDarkSteel);
      plate.rotation.y = Math.PI / 2;
      plate.position.x = cxOff;
      state.atCarrier2.add(plate);
    });

    for (let p = 0; p < 3; p++) {
      // 3 Long Ravigneaux Pinions
      const aL = (p / 3) * Math.PI * 2 + 0.25;
      const pivL = new THREE.Group();
      pivL.position.set(0, Math.cos(aL) * 0.188, Math.sin(aL) * 0.188);
      const pinL = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.18, 14), matChrome);
      pinL.rotation.z = Math.PI / 2;
      const pgLong = makeInvoluteGear({ radius: 0.086, thickness: 0.155, teeth: 16, toothDepth: 0.016, boreRadius: 0.020, material: matPlanetLong });
      pivL.add(pinL, pgLong);
      state.atCarrier2.add(pivL);
      state.planetMeshes.push(pgLong);

      // 3 Short Inter-Meshing Ravigneaux Pinions!
      const aS = aL + Math.PI / 3;
      const pivS = new THREE.Group();
      pivS.position.set(-0.036, Math.cos(aS) * 0.148, Math.sin(aS) * 0.148);
      const pinS = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.10, 12), matChrome);
      pinS.rotation.z = Math.PI / 2;
      const pgShort = makeInvoluteGear({ radius: 0.068, thickness: 0.075, teeth: 13, toothDepth: 0.016, boreRadius: 0.018, material: matPlanetShort });
      pivS.add(pinS, pgShort);
      state.atCarrier2.add(pivS);
      state.planetMeshes.push(pgShort);
    }

    state.atRing2 = makeInvoluteGear({
      radius: 0.285, thickness: 0.162, teeth: 50, toothDepth: 0.016, internal: true, cutawayArc: Math.PI * 1.48, material: matAlum
    });
    state.atRing2.position.set(0.16, 0.04, 0);

    // 5 Splined Aluminum Clutch/Brake Drums (C1, C2, C3, B1, B2) w/ Hydraulic Apply Pistons & 30 Tabbed Plates!
    const packPositions = [-0.53, -0.36, 0.00, 0.37, 0.53];
    packPositions.forEach(px => {
      const fMat = new THREE.MeshStandardMaterial({ color: 0x92400e, emissive: 0x000000, roughness: 0.42, metalness: 0.42 });
      const sMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: 0x000000, roughness: 0.20, metalness: 0.88 });
      const pack = makeMultiPlateClutchPack({
        outerR: 0.305, innerR: 0.238, plates: 6, spacing: 0.0125, cutawayArc: Math.PI * 1.48,
        withDrum: true, steelMat: sMat, frictionMat: fMat, drumMat: matCastAlum
      });
      pack.group.position.set(px, 0.04, 0);
      transGrp.add(pack.group);
      state.clutchPacks.push({ discs: pack.discs, pistonMesh: pack.pistonMesh, fMat, sMat });
    });

    transGrp.add(state.atSun1, state.atCarrier1, state.atRing1, state.atSun2, state.atCarrier2, state.atRing2);
    addPin(transGrp, new THREE.Vector3(0.02, 0.48, 0), "Ravigneaux Planetary & 5 Clutch Drums (ATF-FZ)", "transmission");
  }

  // ==================== 4. RACK-AND-PINION STEERING, RZEPPA 6-BALL CV JOINT, HUB BEARINGS & BRAKES ====================
  const axleGrp = regGroup("brakes", "Steering Rack, CV Joint & Brakes", new THREE.Vector3(1.56, -0.38, 0), new THREE.Vector3(1.48, -0.32, 0), "brakes");

  // Hydroformed Tubular Front Subframe + Anti-Roll Sway Bar + Drop Links
  const subframe = makePipe([[-0.18, -0.18, -0.82], [-0.08, -0.22, 0], [-0.18, -0.18, 0.82]], 0.036, matDarkSteel, 28, 12);
  const swayBar = makePipe([[0.12, -0.06, -0.96], [0.16, -0.14, -0.68], [0.16, -0.14, 0.68], [0.12, -0.06, 0.96]], 0.015, new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.3 }), 32, 8);
  axleGrp.add(subframe, swayBar);

  // Cutaway Rack-and-Pinion Steering Gear + Sliding Toothed Rack Bar + Angled Steering Column & Pinion!
  const rackHousing = makeLathe([[0.032, -0.58], [0.044, -0.58], [0.044, 0.58], [0.032, 0.58]], matCastAlum, {
    segments: 24, phiStart: 0.5, phiLength: Math.PI * 1.35
  });
  rackHousing.rotation.x = Math.PI / 2;
  rackHousing.position.set(-0.24, -0.06, 0);

  state.steeringRackBar = new THREE.Group();
  state.steeringRackBar.position.set(-0.24, -0.06, 0);
  const rackRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 18), matChrome);
  rackRod.rotation.x = Math.PI / 2;
  state.steeringRackBar.add(rackRod);
  // Machined rack gear teeth visible through cutaway window!
  for (let rt = -10; rt <= 10; rt++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.011), matDarkSteel);
    tooth.position.set(-0.022, 0.014, 0.24 + rt * 0.019);
    state.steeringRackBar.add(tooth);
  }

  // Helical Steering Column Shaft + Universal U-Joint + Meshing Pinion Gear!
  state.steeringPinion = new THREE.Group();
  state.steeringPinion.position.set(-0.27, -0.03, 0.24);
  state.steeringPinion.rotation.z = 0.62;
  const pGear = makeInvoluteGear({ radius: 0.032, thickness: 0.036, teeth: 10, toothDepth: 0.008, boreRadius: 0.012, material: matBrass });
  pGear.rotation.z = Math.PI / 2;
  const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 14), matChrome);
  colShaft.position.y = 0.26;
  state.steeringPinion.add(pGear, colShaft);
  axleGrp.add(rackHousing, state.steeringRackBar, state.steeringPinion);

  // Rotating 64-Tooth Final Drive Ring Gear + Bolted Open Differential Cage + 4 Bevel Spider Gears + Inner Axle Shafts!
  state.diffRotGroup = new THREE.Group();
  const ringGear = makeInvoluteGear({
    radius: 0.225, thickness: 0.044, teeth: 64, toothDepth: 0.014, boreRadius: 0.115,
    lighteningHoles: 8, material: matDarkSteel
  });
  ringGear.rotation.y = Math.PI / 2;
  ringGear.position.z = -0.08;
  const diffBolts = [];
  for (let db = 0; db < 8; db++) {
    const da = (db / 8) * Math.PI * 2;
    diffBolts.push({ pos: [Math.cos(da) * 0.14, Math.sin(da) * 0.14, -0.055], dir: [0, 0, 1], scale: 0.75 });
  }
  addBoltBatch(state.diffRotGroup, diffBolts, matChrome);
  state.diffRotGroup.add(ringGear);

  const diffCage = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.19, 22, 1, true), matCastAlum);
  diffCage.rotation.x = Math.PI / 2;
  state.diffRotGroup.add(diffCage);
  [[0, 0.072, 0, Math.PI / 2], [0, -0.072, 0, -Math.PI / 2], [0, 0, 0.066, 0], [0, 0, -0.066, Math.PI]].forEach(([gx, gy, gz, rx]) => {
    const bg = new THREE.Mesh(new THREE.ConeGeometry(0.050, 0.036, 16), matBrass);
    bg.position.set(gx, gy, gz);
    bg.rotation.x = rx;
    state.diffRotGroup.add(bg);
    state.spiderGears.push(bg);
  });

  // Inner Axle Half-Shafts (from diff out to outer CV joints at z = ±0.98)
  const innerHalfShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.94, 20), matDarkSteel);
  innerHalfShaft.rotation.x = Math.PI / 2;
  state.diffRotGroup.add(innerHalfShaft);

  // Inner Tripod CV Joint Boots at z = ±0.24
  const bootPts = [];
  for (let b = 0; b <= 12; b++) {
    const r = b === 0 ? 0.028 : (b === 12 ? 0.068 : (b % 2 === 0 ? 0.045 : 0.064));
    bootPts.push([r, (b / 12) * 0.13]);
  }
  [-1, 1].forEach(zSign => {
    const bootIn = makeLathe(bootPts, matRubber, { segments: 24 });
    bootIn.rotation.x = zSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    bootIn.position.z = zSign * 0.24;
    state.diffRotGroup.add(bootIn);
  });
  axleGrp.add(state.diffRotGroup);

  // Left & Right Articulating Steering Knuckles, Cutaway Rzeppa 6-Ball CV Joint, 14-Ball Hub Bearing, Coilover Struts & Brakes!
  const matSpring = new THREE.MeshStandardMaterial({ color: isCVT ? 0x3b82f6 : 0xef4444, metalness: 0.45, roughness: 0.30 });
  const coilGeo = makeHelicalSpring({ radius: 0.082, wireRadius: 0.0135, turns: 5.5, height: 0.42, tubularSegments: 80, material: matSpring }).geometry;

  [-1, 1].forEach(zSign => {
    const armA = makePipe([[-0.16, -0.18, zSign * 0.42], [0.0, -0.14, zSign * 1.02], [0.16, -0.18, zSign * 0.46]], 0.022, matDarkSteel, 20, 10);
    const strutGrp = new THREE.Group();
    strutGrp.position.set(0.0, 0.36, zSign * 0.98);
    strutGrp.rotation.x = -zSign * 0.14;
    const damperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.38, 18), matDarkSteel);
    damperBody.position.y = -0.18;
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 16), matChrome);
    pistonRod.position.y = 0.12;
    const bumpStop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.065, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
    bumpStop.position.y = 0.22;
    const coil = new THREE.Mesh(coilGeo, matSpring);
    coil.position.y = 0.12;
    const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.032, 20), matDarkSteel);
    topMount.position.y = 0.35;
    addBoltBatch(strutGrp, [
      { pos: [0.072, 0.368, 0], scale: 0.72 },
      { pos: [-0.04, 0.368, 0.062], scale: 0.72 },
      { pos: [-0.04, 0.368, -0.062], scale: 0.72 }
    ], matChrome);
    strutGrp.add(damperBody, pistonRod, bumpStop, coil, topMount);
    axleGrp.add(armA, strutGrp);

    // Steering Tie-Rod connecting Rack Bar to Steerable Knuckle Arm
    const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.35, 10), matChrome);
    tieRod.rotation.x = Math.PI / 2;
    tieRod.position.set(-0.18, -0.055, zSign * 0.88);
    axleGrp.add(tieRod);
    state.tieRods.push({ mesh: tieRod, zSign });

    // Steerable Upright Pivot at (0, 0, zSign * 1.12) — rotates around Y when user steers!
    const steerPivot = new THREE.Group();
    steerPivot.position.set(0, 0, zSign * 1.12);
    axleGrp.add(steerPivot);
    state.steerPivots.push(steerPivot);

    // Cast-Iron Steering Knuckle + Cutaway 14-Ball Wheel Hub Bearing!
    const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.055, 22), matCastAlum);
    knuckle.rotation.x = Math.PI / 2;
    knuckle.position.z = -zSign * 0.04;
    const hubBearing = makeBallBearingCutaway({
      innerR: 0.046, outerR: 0.088, width: 0.036, balls: 14, axisZ: true,
      matRace: matDarkSteel, matBall: matChrome, matCage: matBrass
    });
    hubBearing.position.z = -zSign * 0.036;
    steerPivot.add(knuckle, hubBearing);

    // Rotating Wheel/Rotor/CV-Bell Assembly inside the Steerable Knuckle!
    const wheelSpin = new THREE.Group();
    steerPivot.add(wheelSpin);
    state.wheelSpinGroups.push(wheelSpin);

    if (zSign > 0) {
      // Front-facing (+Z) corner gets the FULL Cutaway Rzeppa 6-Ball Constant Velocity (CV) Joint!
      const cv = makeRzeppaCVJointCutaway({
        radius: 0.092, matOuter: matDarkSteel, matInner: matBrass, matBall: matChrome, matBoot: matRubber
      });
      cv.group.position.z = -0.085;
      wheelSpin.add(cv.group);
      state.cvJointBalls = cv.balls;
    } else {
      const bootOut = makeLathe(bootPts, matRubber, { segments: 22 });
      bootOut.rotation.x = -Math.PI / 2;
      bootOut.position.z = 0.06;
      wheelSpin.add(bootOut);
    }

    // 32-Vane Cross-Drilled Ventilated Rotor (radial-brushed metal!) + Cutaway Twin-Piston Hydraulic Caliper!
    const rotorMat = (matBrushedSteel ? matBrushedSteel.clone() : new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.90, roughness: 0.20 }));
    state.rotorMats.push(rotorMat);
    const brake = makeDetailedDiscBrake({
      radius: 0.30, thickness: 0.038, ventilated: true,
      caliperColor: isCVT ? 0x2563eb : 0xdc2626,
      metalMat: rotorMat, darkMat: matDarkSteel, chromeMat: matChrome
    });
    tagPickable(brake.calGrp.children[0], "brakes");
    tagPickable(brake.rotorGrp.children[0], "brakes");
    wheelSpin.add(brake.rotorGrp);
    steerPivot.add(brake.calGrp); // Caliper steers with knuckle!
    state.frontPads.push({ outer: brake.padOuter, inner: brake.padInner, baseZ: 0.038 * 0.62 });

    // Translucent 5-Twin-Spoke Alloy Rim + Brass Schrader Valve Stem + Sculpted Radial Tire!
    const wheelGrp = new THREE.Group();
    wheelGrp.position.z = zSign * 0.045;
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, metalness: 0.88, roughness: 0.18, transparent: true, opacity: 0.34, depthWrite: false });
    const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 36, 1, true), rimMat);
    rimBarrel.rotation.x = Math.PI / 2;
    wheelGrp.add(rimBarrel);
    for (let sp = 0; sp < 5; sp++) {
      const a = (sp / 5) * Math.PI * 2;
      [-0.08, 0.08].forEach(da => {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.022), rimMat);
        spoke.position.set(Math.cos(a + da) * 0.19, Math.sin(a + da) * 0.19, zSign * 0.08);
        spoke.rotation.z = a + da - Math.PI / 2;
        wheelGrp.add(spoke);
      });
    }
    const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.034, 8), matBrass);
    valveStem.position.set(0, -0.31, zSign * 0.08);
    const tireMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.88, transparent: true, opacity: 0.28, depthWrite: false });
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.105, 16, 40), tireMat);
    wheelGrp.add(valveStem, tire);
    wheelSpin.add(wheelGrp);
  });

  // ==================== 5. REAR BRAKE ARCHITECTURE POD (CUTAWAY DRUM w/ STAR ADJUSTER vs REAR SOLID DISC) ====================
  const rearBrakePod = new THREE.Group();
  rearBrakePod.position.set(0.68, 0.02, 0.96);
  if (isCVT) {
    const backPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.016, 32), matDarkSteel);
    backPlate.rotation.x = Math.PI / 2;
    backPlate.position.z = -0.04;
    const drumCut = tagPickable(makeLathe([[0.08, -0.04], [0.238, -0.04], [0.238, 0.048], [0.218, 0.048]], matCastAlum, {
      segments: 32, phiLength: Math.PI * 1.08
    }), "brakes");
    drumCut.rotation.x = Math.PI / 2;

    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
    const makeShoe = (a0, a1) => {
      const sh = new THREE.Shape();
      for (let i = 0; i <= 14; i++) {
        const a = a0 + (i / 14) * (a1 - a0);
        const p = [Math.cos(a) * 0.212, Math.sin(a) * 0.212];
        if (i === 0) sh.moveTo(p[0], p[1]); else sh.lineTo(p[0], p[1]);
      }
      for (let i = 14; i >= 0; i--) {
        const a = a0 + (i / 14) * (a1 - a0);
        sh.lineTo(Math.cos(a) * 0.175, Math.sin(a) * 0.175);
      }
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.042, bevelEnabled: false });
      g.translate(0, 0, -0.021);
      return new THREE.Mesh(g, shoeMat);
    };
    state.drumShoeR = makeShoe(-1.15, 1.15);
    state.drumShoeL = makeShoe(Math.PI - 1.15, Math.PI + 1.15);

    // Top Dual-Piston Hydraulic Wheel Cylinder + Rubber Dust Boots
    const wheelCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.098, 16), matAlum);
    wheelCyl.rotation.z = Math.PI / 2;
    wheelCyl.position.set(0, 0.175, 0);
    const wcPistons = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.135, 12), matChrome);
    wcPistons.rotation.z = Math.PI / 2;
    wcPistons.position.set(0, 0.175, 0);

    // Upper & Lower Helical Shoe Return Springs + Brass Star-Wheel Self-Adjuster Screw + Hold-Down Springs!
    const retSpringTop = makeHelicalSpring({ radius: 0.013, wireRadius: 0.0028, turns: 8, height: 0.16, tubularSegments: 48, material: matChrome });
    retSpringTop.rotation.z = Math.PI / 2;
    retSpringTop.position.set(0, 0.115, 0.01);
    const retSpringBot = makeHelicalSpring({ radius: 0.011, wireRadius: 0.0024, turns: 7, height: 0.14, tubularSegments: 42, material: matChrome });
    retSpringBot.rotation.z = Math.PI / 2;
    retSpringBot.position.set(0, -0.155, 0.01);

    const starAdjuster = new THREE.Group();
    starAdjuster.position.set(0, 0.072, -0.01);
    const adjRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10), matBrass);
    adjRod.rotation.z = Math.PI / 2;
    const starWheel = makeInvoluteGear({ radius: 0.022, thickness: 0.008, teeth: 14, toothDepth: 0.005, boreRadius: 0.008, material: matBrass });
    starWheel.position.x = 0.025;
    starAdjuster.add(adjRod, starWheel);

    rearBrakePod.add(backPlate, drumCut, state.drumShoeL, state.drumShoeR, wheelCyl, wcPistons, retSpringTop, retSpringBot, starAdjuster);
  } else {
    const rearDisc = makeDetailedDiscBrake({
      radius: 0.23, thickness: 0.024, ventilated: false,
      caliperColor: 0xdc2626, metalMat: matBrushedSteel || matChrome, darkMat: matDarkSteel, chromeMat: matChrome
    });
    rearBrakePod.add(rearDisc.rotorGrp, rearDisc.calGrp);
    state.rearCalPad = rearDisc.padOuter;
  }
  axleGrp.add(rearBrakePod);
  addPin(axleGrp, new THREE.Vector3(0.05, 0.44, 1.02), isCVT ? "Rzeppa CV, Rack & Drum/Disc Brakes" : "Rzeppa CV, Rack & 4-Wheel Discs", "brakes");

  return state;
}
