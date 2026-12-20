/* v3.0 EXTREME-DETAIL 16-Valve Inline-4 4-Stroke Engine Builder
 * Features:
 *  - Cross-hatch honed cylinder bores, cutaway water-cooling jackets, pressurized main oil gallery,
 *    4 brass under-crown piston oil squirters, 3 core freeze plugs, and bellhousing Starter Motor + Bendix gear.
 *  - 72-tooth radial-brushed flywheel ring gear, 8-counterweight drilled crankshaft, H-beam rods w/ ARP bolts,
 *    3-ring pistons w/ moly skirt patches & SKYACTIV-G 13:1 stepped vortex cavity vs L15Z1 valve-relief dish.
 *  - 16 moving poppet valves, bronze guides, stem seals, closed-end helical springs, 5 bolted cam bridges (20 M6 bolts),
 *    16 moving SOHC i-VTEC roller rocker arms + VTEC solenoid (Mobilio) vs DOHC buckets + 20 MPa GDI HPFP (CX-5).
 *  - 64-link Figure-8 Double-Plate Roller Timing Chain (InstancedMesh) + lower Gerotor Oil Pump cutaway,
 *    cutaway Water Pump impeller & Thermostat spring, 28-pleat cutaway Spin-On Oil Filter, 18-bolt Oil Sump,
 *    Yellow-ring Dipstick, 4-wire Ignition Loom, 12V Battery & ECU, and animated Oil/Coolant flow particles!
 */
import * as THREE from "three";
import {
  makeInvoluteGear, makeHelicalSpring, makePipe, makeLathe, getFigure8ChainLinkGeo
} from "./cad_primitives.js";
import { addBoltBatch, addCadEdges } from "./pbr_materials.js";

export function buildDetailedEngine(ctx, isCVT) {
  const {
    matAlum, matCastAlum, matDarkSteel, matChrome, matBrass, matCopper,
    matRubber, matGlassBlock, matHonedSteel, matBrushedSteel,
    regGroup, tagPickable, addPin, cadEdges
  } = ctx;

  const state = {
    crankGroup: null,
    pistons: [],
    valves: [],       // 16 animated poppet valves + springs + optional i-VTEC rocker arms!
    camshafts: [],
    vtecSolenoidMat: null,
    chainInst: null,  // 64-link Figure-8 InstancedMesh timing chain!
    chainCount: 64,
    chainCurve: null,
    oilPumpRotor: null,
    waterPumpImpeller: null,
    beltPulleys: [],
    radFan: null,
    throttlePlate: null,
    sparkArcs: [],
    injectorCones: [],
    oilBathMat: null,
    oilPleatMat: null,
    oilBypassMesh: null,
    oilCapMesh: null,
    drainPlugMesh: null,
    oilDrainStream: null,
    oilPourStream: null,
    airPleatMat: null,
    coolantTankMat: null,
    flowGroup: new THREE.Group(), // Toggleable internal Oil & Coolant particle loops!
    flowParticles: [],
    torqueHighlightMeshes: []
  };

  const cylX = [-0.51, -0.17, 0.17, 0.51];
  const crankThrowAngles = [0, Math.PI, Math.PI, 0];
  const cycleOffsets = [0, Math.PI * 3, Math.PI, Math.PI * 2]; // 1-3-4-2 firing order

  // ==================== 1. CAST ALUMINUM ENGINE BLOCK, WATER JACKETS, OIL GALLERY & STARTER ====================
  const blockGrp = regGroup("block", "16V Engine Block & Crank", new THREE.Vector3(-0.92, 0.04, 0), new THREE.Vector3(-0.32, 0, 0), "engine_block");
  blockGrp.add(state.flowGroup);

  const skirt = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.34, 0.62), matGlassBlock), "engine_block");
  skirt.position.set(0, -0.12, 0);
  const deck = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 0.56), matGlassBlock), "engine_block");
  deck.position.set(0, 0.28, 0);
  addCadEdges(skirt, cadEdges);
  addCadEdges(deck, cadEdges);
  blockGrp.add(skirt, deck);

  // Machined Deck Head-Gasket Surface Plate with 4 Bore Cutouts & Coolant Slots
  const gasketMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 });
  const gasketShape = new THREE.Shape();
  gasketShape.moveTo(-0.72, -0.28); gasketShape.lineTo(0.72, -0.28);
  gasketShape.lineTo(0.72, 0.28); gasketShape.lineTo(-0.72, 0.28); gasketShape.closePath();
  cylX.forEach(cx => {
    const bh = new THREE.Path();
    bh.absarc(cx, 0, 0.134, 0, Math.PI * 2, true);
    gasketShape.holes.push(bh);
  });
  const gasketGeo = new THREE.ExtrudeGeometry(gasketShape, { depth: 0.008, bevelEnabled: false });
  gasketGeo.rotateX(Math.PI / 2);
  const headGasket = new THREE.Mesh(gasketGeo, gasketMat);
  headGasket.position.y = 0.564;
  blockGrp.add(headGasket);

  // Cutaway Translucent Water-Cooling Jackets surrounding upper cylinder sleeves!
  const waterJacketMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x0284c7 : 0x16a34a, transparent: true, opacity: 0.24, roughness: 0.12, depthWrite: false, side: THREE.DoubleSide
  });
  cylX.forEach(cx => {
    const wj = makeLathe([[0.138, 0.12], [0.156, 0.12], [0.156, 0.50], [0.138, 0.50]], waterJacketMat, {
      segments: 26, phiStart: 0.55, phiLength: Math.PI * 1.35
    });
    wj.position.set(cx, 0, 0);
    blockGrp.add(wj);
  });

  // Pressurized Golden Main Oil Gallery Drilling + 4 Brass Under-Piston Oil Cooling Squirters!
  const galleryMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.2 });
  const mainOilGallery = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.38, 12), galleryMat);
  mainOilGallery.rotation.z = Math.PI / 2;
  mainOilGallery.position.set(0, -0.02, 0.21);
  blockGrp.add(mainOilGallery);

  cylX.forEach(cx => {
    // Brass under-crown piston cooling oil jet nozzle + golden spray mist
    const squirter = makePipe([[cx, -0.02, 0.21], [cx, -0.02, 0.11], [cx, 0.07, 0.06]], 0.006, matBrass, 14, 6);
    const mist = new THREE.Mesh(
      new THREE.ConeGeometry(0.028, 0.095, 10),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.30, depthWrite: false })
    );
    mist.position.set(cx, 0.12, 0.04);
    blockGrp.add(squirter);
    state.flowGroup.add(mist);
  });

  // External Cast Structural Webbing Ribs + 3 Brass Core Freeze Plugs + Knock Sensor + Oil Dipstick!
  for (let r = 0; r < 7; r++) {
    const rx = -0.60 + r * 0.20;
    [-0.286, 0.286].forEach(rz => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.52, 0.024), matCastAlum);
      rib.position.set(rx, 0.22, rz);
      blockGrp.add(rib);
    });
  }
  [-0.34, 0, 0.34].forEach(fx => {
    const freezePlug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 20), matBrass);
    freezePlug.rotation.x = Math.PI / 2;
    freezePlug.position.set(fx, 0.26, 0.282);
    blockGrp.add(freezePlug);
  });

  // Yellow-Ring Engine Oil Dipstick & Guide Tube!
  const dipTube = makePipe([[-0.26, -0.36, 0.26], [-0.28, 0.18, 0.33], [-0.30, 0.64, 0.35]], 0.009, matDarkSteel, 20, 8);
  const dipHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 18), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }));
  dipHandle.position.set(-0.30, 0.675, 0.35);
  blockGrp.add(dipTube, dipHandle);

  // Rear Bellhousing Mounting Flange + 10 Bellhousing Hex Bolts + Starter Motor w/ Bendix Pinion!
  const bellFlange = makeLathe([[0.18, 0], [0.37, 0], [0.37, 0.038], [0.18, 0.038]], matCastAlum, { segments: 36, axisX: true });
  bellFlange.position.set(0.72, -0.15, 0);
  blockGrp.add(bellFlange);

  const bellBolts = [];
  for (let b = 0; b < 10; b++) {
    const ba = (b / 10) * Math.PI * 2;
    bellBolts.push({ pos: [0.715, -0.15 + Math.sin(ba) * 0.33, Math.cos(ba) * 0.33], dir: [-1, 0, 0], scale: 0.95 });
  }

  // Bellhousing-mounted Electric Starter Motor + Solenoid + 11-Tooth Brass Bendix Pinion meshing Flywheel!
  const starterGrp = new THREE.Group();
  starterGrp.position.set(0.56, 0.08, 0.32);
  const stBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.28, 20), matDarkSteel);
  stBody.rotation.z = Math.PI / 2;
  const stSolenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 16), matCopper);
  stSolenoid.rotation.z = Math.PI / 2;
  stSolenoid.position.set(-0.02, 0.075, 0.03);
  const bendixGear = makeInvoluteGear({ radius: 0.042, thickness: 0.028, teeth: 11, toothDepth: 0.011, boreRadius: 0.014, material: matBrass });
  bendixGear.position.x = 0.19;
  starterGrp.add(stBody, stSolenoid, bendixGear);
  blockGrp.add(starterGrp);

  // 5 Main Bearing Caps & Saddles + 10 Main Cap Stud Bolts
  const mainCapBolts = [];
  [-0.66, -0.34, 0, 0.34, 0.66].forEach(bx => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.16, 0.34), matDarkSteel);
    cap.position.set(bx, -0.22, 0);
    blockGrp.add(cap);
    [-0.12, 0.12].forEach(bz => mainCapBolts.push({ pos: [bx, -0.30, bz], dir: [0, -1, 0], scale: 0.95 }));
  });
  addBoltBatch(blockGrp, [...bellBolts, ...mainCapBolts], matChrome);

  // Animated Internal Oil & Coolant Flow Particles (visible when Fluid Flow toggle is ON!)
  const oilDropGeo = new THREE.SphereGeometry(0.010, 8, 8);
  const oilDropMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const coolDropMat = new THREE.MeshBasicMaterial({ color: isCVT ? 0x38bdf8 : 0x4ade80 });
  const oilLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.66, -0.45, 0), new THREE.Vector3(-0.66, -0.02, 0.21),
    new THREE.Vector3(0.62, -0.02, 0.21), new THREE.Vector3(0.62, 0.72, 0.0),
    new THREE.Vector3(-0.64, 0.72, 0.0), new THREE.Vector3(-0.66, 0.15, -0.15)
  ], true);
  const coolLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.72, 0.16, 0.22), new THREE.Vector3(-0.51, 0.34, 0.16),
    new THREE.Vector3(0.51, 0.38, 0.16), new THREE.Vector3(0.51, 0.66, -0.14),
    new THREE.Vector3(-0.58, 0.64, -0.14), new THREE.Vector3(-1.32, 0.42, 0.18),
    new THREE.Vector3(-1.32, -0.28, -0.18)
  ], true);
  for (let p = 0; p < 28; p++) {
    const m = new THREE.Mesh(oilDropGeo, oilDropMat);
    state.flowGroup.add(m);
    state.flowParticles.push({ mesh: m, curve: oilLoopCurve, u: p / 28, speed: 0.36 });
  }
  for (let p = 0; p < 26; p++) {
    const m = new THREE.Mesh(oilDropGeo, coolDropMat);
    state.flowGroup.add(m);
    state.flowParticles.push({ mesh: m, curve: coolLoopCurve, u: p / 26, speed: 0.28 });
  }
  state.flowGroup.visible = false;

  // ==================== 2. FORGED CRANKSHAFT, 72T FLYWHEEL, 3-RING PISTONS & H-BEAM RODS ====================
  state.crankGroup = new THREE.Group();
  state.crankGroup.position.set(0, -0.15, 0);
  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.58, 28), matChrome);
  mainShaft.rotation.z = Math.PI / 2;
  state.crankGroup.add(mainShaft);
  state.torqueHighlightMeshes.push(mainShaft);

  // Rear 72-Tooth Radial-Brushed Flywheel / Flexplate Starter Ring Gear w/ 8 CNC Lightening Holes & 6 Crank Bolts!
  const flexplate = makeInvoluteGear({
    radius: 0.315, thickness: 0.028, teeth: 72, toothDepth: 0.014, boreRadius: 0.068,
    lighteningHoles: 8, material: matBrushedSteel || matDarkSteel
  });
  flexplate.position.x = 0.76;
  state.crankGroup.add(flexplate);
  const fwBolts = [];
  for (let h = 0; h < 6; h++) {
    const ha = (h / 6) * Math.PI * 2;
    fwBolts.push({ pos: [0.778, Math.sin(ha) * 0.105, Math.cos(ha) * 0.105], dir: [1, 0, 0], scale: 0.85 });
    const tcBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.036, 12), matBrass);
    tcBoss.rotation.z = Math.PI / 2;
    tcBoss.position.set(0.76, Math.sin(ha) * 0.23, Math.cos(ha) * 0.23);
    state.crankGroup.add(tcBoss);
  }
  addBoltBatch(state.crankGroup, fwBolts, matChrome);
  blockGrp.add(state.crankGroup);

  const cwShape = new THREE.Shape();
  cwShape.moveTo(-0.046, -0.03);
  cwShape.lineTo(0.046, -0.03);
  cwShape.absarc(0, -0.106, 0.090, 0.24, Math.PI - 0.24, false);
  cwShape.closePath();
  const cwGeo = new THREE.ExtrudeGeometry(cwShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
  cwGeo.translate(0, 0, -0.013);
  cwGeo.rotateY(Math.PI / 2);

  for (let i = 0; i < 4; i++) {
    const cx = cylX[i];
    const rThrow = 0.115;
    const pinAngle = crankThrowAngles[i];

    // Cross-Hatch Honed Steel Cylinder Sleeve!
    const sleeveOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.136, 0.136, 0.54, 32, 1, true),
      matHonedSteel || new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.78, roughness: 0.24, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    sleeveOuter.position.set(cx, 0.27, 0);
    blockGrp.add(sleeveOuter);

    const linerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false
    });
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.52, 28, 1, true), linerMat);
    liner.position.set(cx, 0.27, 0);
    blockGrp.add(liner);

    // Polished Crankpin Journal + Cross-Drilled Oil Hole + Forged Counterweights
    const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.11, 22), matChrome);
    crankPin.rotation.z = Math.PI / 2;
    crankPin.position.set(cx, Math.cos(pinAngle) * rThrow, Math.sin(pinAngle) * rThrow);
    const oilHole = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.092, 8), matDarkSteel);
    oilHole.position.copy(crankPin.position);
    state.crankGroup.add(crankPin, oilHole);

    [-0.076, 0.076].forEach(dx => {
      const cw = new THREE.Mesh(cwGeo, matDarkSteel);
      cw.position.set(cx + dx, 0, 0);
      cw.rotation.x = -pinAngle;
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.025, rThrow * 1.16, 0.078), matDarkSteel);
      cheek.position.set(cx + dx, Math.cos(pinAngle) * rThrow * 0.5, Math.sin(pinAngle) * rThrow * 0.5);
      cheek.rotation.x = -pinAngle;
      state.crankGroup.add(cw, cheek);
    });

    // Precision Billet Piston: 3 Ring Lands, Molybdenum Skirt Coating Patch, Wrist Pin + Circlips, Crown Geometry!
    const pGrp = new THREE.Group();
    const pBody = tagPickable(makeLathe([
      [0, 0.075], [0.122, 0.075], [0.122, 0.056], [0.113, 0.056], [0.113, 0.046],
      [0.122, 0.046], [0.122, 0.032], [0.113, 0.032], [0.113, 0.022],
      [0.122, 0.022], [0.122, 0.006], [0.112, 0.006], [0.112, -0.006],
      [0.121, -0.006], [0.121, -0.072], [0.104, -0.072], [0.104, 0.05]
    ], matAlum, { segments: 36 }), "engine_block");
    pGrp.add(pBody);

    // Dark Molybdenum-Disulfide Anti-Friction Skirt Coating Patches on thrust faces (+Z / -Z)!
    const molyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.3 });
    [0.15, Math.PI + 0.15].forEach(phi => {
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(0.1218, 0.1218, 0.054, 14, 1, true, phi, Math.PI * 0.7), molyMat);
      patch.position.y = -0.038;
      pGrp.add(patch);
    });

    // 3 Piston Rings (Top plasma-moly chrome, 2nd Napier scraper, 3rd 3-piece bronze-expander oil ring)
    [0.051, 0.027, 0.000].forEach((ry, rIdx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1215, 0.0045, 8, 32, Math.PI * 1.94), rIdx === 2 ? matBrass : matChrome);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      pGrp.add(ring);
    });

    // Wrist Pin + Brass Small-End Bushing + Retaining Circlips
    const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.214, 18), matChrome);
    wristPin.rotation.z = Math.PI / 2;
    wristPin.position.y = -0.022;
    pGrp.add(wristPin);

    if (!isCVT) {
      // Mazda SKYACTIV-G 13.0:1 High-Compression Domed Crown with Central Stepped Direct-Injection Vortex Bowl!
      const dome = makeLathe([[0.0, 0.064], [0.044, 0.064], [0.052, 0.098], [0.084, 0.104], [0.112, 0.076]], matBrass, { segments: 28 });
      pGrp.add(dome);
    } else {
      // Honda L15Z1 4-Valve Pocket Reliefs machined into piston crown!
      [[-0.042, -0.052], [0.042, -0.052], [-0.042, 0.052], [0.042, 0.052]].forEach(([vx, vz]) => {
        const relief = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.006, 14), matDarkSteel);
        relief.position.set(vx, 0.074, vz);
        pGrp.add(relief);
      });
    }

    pGrp.position.set(cx, 0.30, 0);
    blockGrp.add(pGrp);

    // Forged H-Beam Connecting Rod + Bronze Small-End Bushing + Split Big-End Cap & 12-Point ARP Cap Bolts!
    const rodPivot = new THREE.Group();
    const smallEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.046, 18), matDarkSteel);
    smallEnd.rotation.z = Math.PI / 2;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.040), matDarkSteel);
    beam.position.y = -0.185;
    const flangeL = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.32, 0.010), matCastAlum);
    flangeL.position.set(0, -0.185, 0.020);
    const flangeR = flangeL.clone();
    flangeR.position.z = -0.020;
    const bigEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.050, 22), matDarkSteel);
    bigEnd.rotation.z = Math.PI / 2;
    bigEnd.position.y = -0.36;
    const bearingShell = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.052, 20), matCopper);
    bearingShell.rotation.z = Math.PI / 2;
    bearingShell.position.y = -0.36;
    [-0.058, 0.058].forEach(bz => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.068, 6), matChrome);
      bolt.position.set(0, -0.36, bz);
      rodPivot.add(bolt);
    });
    rodPivot.add(smallEnd, beam, flangeL, flangeR, bigEnd, bearingShell);
    blockGrp.add(rodPivot);

    state.pistons.push({
      x: cx, throwAng: pinAngle, cycleOffset: cycleOffsets[i],
      r: rThrow, L: 0.36, piston: pGrp, rod: rodPivot, linerMat
    });
  }
  addPin(blockGrp, new THREE.Vector3(-0.05, 0.46, 0.33), isCVT ? "L15Z1 1.5L 16V i-VTEC Block" : "SKYACTIV-G 13:1 DOHC Block", "engine_block");

  // ==================== 3. EXTREME 16-VALVE HEAD: BRONZE GUIDES, ROCKERS/BUCKETS, CAM CAPS & HEAD STUDS ====================
  const headGrp = regGroup("head", "16V Cylinder Head & Rockers", new THREE.Vector3(-0.92, 0.70, 0), new THREE.Vector3(-0.32, 0.46, 0), "engine_block");

  const headCasting = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.56), new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1, metalness: 0.42, roughness: 0.22, transparent: true, opacity: 0.26, depthWrite: false
  })), "engine_block");
  addCadEdges(headCasting, cadEdges);
  headGrp.add(headCasting);

  // 10 × 12-Point Cylinder Head Studs clamping head to block!
  const headStudSpecs = [];
  [-0.67, -0.34, 0, 0.34, 0.67].forEach(hx => {
    [-0.23, 0.23].forEach(hz => headStudSpecs.push({ pos: [hx, 0.122, hz], scale: 1.05 }));
  });

  // Cutaway Intake (-Z cyan) & Exhaust (+Z copper) Internal Head Port Runners!
  const inPortMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.22, depthWrite: false });
  const exPortMat = new THREE.MeshPhysicalMaterial({ color: 0xea580c, transparent: true, opacity: 0.22, depthWrite: false });
  cylX.forEach(cx => {
    headGrp.add(makePipe([[cx, -0.10, -0.08], [cx, -0.03, -0.18], [cx, 0.02, -0.28]], 0.044, inPortMat, 14, 10));
    headGrp.add(makePipe([[cx, -0.10, 0.08], [cx, -0.03, 0.18], [cx, 0.02, 0.28]], 0.042, exPortMat, 14, 10));
  });

  // 16 Poppet Valves + Bronze Valve Guides + Green Viton Stem Seals + Closed-End Helical Springs + Retainers + Rockers/Buckets!
  const matValveIn = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.88, roughness: 0.16 });
  const matValveEx = new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.88, roughness: 0.16 });
  const matSeal = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
  const springGeoProto = makeHelicalSpring({ radius: 0.022, wireRadius: 0.0036, turns: 6.0, height: 0.096, tubularSegments: 64, material: matChrome }).geometry;

  // For Honda L15Z1 SOHC i-VTEC: Twin Rocker Shafts + VTEC Spool Solenoid Valve!
  if (isCVT) {
    [-0.042, 0.042].forEach(rz => {
      const rShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.38, 14), matChrome);
      rShaft.rotation.z = Math.PI / 2;
      rShaft.position.set(0, 0.082, rz);
      headGrp.add(rShaft);
    });
    // Honda i-VTEC Hydraulic Spool Solenoid on rear-intake corner of cylinder head!
    state.vtecSolenoidMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.65, roughness: 0.25 });
    const vtecBody = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.11, 16), state.vtecSolenoidMat);
    vtecBody.position.set(0.64, 0.12, -0.22);
    headGrp.add(vtecBody);
  } else {
    // Mazda SKYACTIV-G Rear Cam-Driven 20 MPa High-Pressure Direct-Injection Fuel Pump (HPFP) + Braided Line!
    const hpfp = new THREE.Group();
    hpfp.position.set(0.62, 0.18, 0.12);
    const pumpCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.12, 18), matAlum);
    const regulator = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.075, 14), matBrass);
    regulator.rotation.x = Math.PI / 2;
    regulator.position.set(0, 0.03, 0.05);
    const hpLine = makePipe([[0.62, 0.16, 0.16], [0.64, 0.02, 0.26], [0.45, -0.06, 0.22]], 0.007, matChrome, 18, 8);
    hpfp.add(pumpCyl, regulator);
    headGrp.add(hpfp, hpLine);
  }

  for (let i = 0; i < 4; i++) {
    const cx = cylX[i];
    [-0.052, 0.052].forEach(dx => {
      [
        { isIntake: true, zOff: -0.084, tilt: 0.24, mat: matValveIn },
        { isIntake: false, zOff: 0.084, tilt: -0.24, mat: matValveEx }
      ].forEach(cfg => {
        const vHolder = new THREE.Group();
        vHolder.position.set(cx + dx, -0.02, cfg.zOff);
        vHolder.rotation.x = cfg.tilt;

        // Stationary Bronze Valve Guide + Green Viton Stem Oil Seal
        const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 12), matBrass);
        guide.position.y = -0.005;
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.014, 12), matSeal);
        seal.position.y = 0.024;

        // Moving Poppet Valve Stem + Tulip Head + Anodized Retainer + Split Keepers
        const poppet = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.148, 10), cfg.mat);
        const head = makeLathe([[0, -0.076], [0.037, -0.076], [0.037, -0.069], [0.006, -0.052]], cfg.mat, { segments: 20 });
        const retainer = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.012, 16), matBrass);
        retainer.position.y = 0.068;
        const keeper = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.010, 10), matDarkSteel);
        keeper.position.y = 0.074;
        poppet.add(stem, head, retainer, keeper);

        const spring = new THREE.Mesh(springGeoProto, matChrome);
        spring.position.y = 0.022;

        // Cam Follower Hardware: Articulated SOHC Roller-Finger Rocker Arm (Mobilio) vs Direct DOHC Tappet Bucket (CX-5)!
        let rockerPivot = null;
        if (isCVT) {
          rockerPivot = new THREE.Group();
          const rSign = cfg.isIntake ? -1 : 1;
          rockerPivot.position.set(cx + dx, 0.082, rSign * 0.042);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.015, 0.068), matAlum);
          arm.position.z = rSign * 0.024;
          const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 12), matChrome);
          roller.rotation.z = Math.PI / 2;
          roller.position.z = -rSign * 0.012;
          const lashScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.024, 6), matBrass);
          lashScrew.position.set(0, 0.008, rSign * 0.052);
          rockerPivot.add(arm, roller, lashScrew);
          headGrp.add(rockerPivot);
        } else {
          const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.024, 16), matDarkSteel);
          bucket.position.y = 0.082;
          poppet.add(bucket);
        }

        vHolder.add(guide, seal, poppet, spring);
        headGrp.add(vHolder);
        state.valves.push({
          poppet, spring, rockerPivot, cylIdx: i, isIntake: cfg.isIntake, cycleOffset: cycleOffsets[i]
        });
      });
    });
  }

  // Camshafts + Egg-Shaped Lobes (+ Center High-Lift i-VTEC Lobe on Mobilio!) + 5 Machined Cam Bearing Caps w/ 20 M6 Bolts!
  const lobeShape = new THREE.Shape();
  lobeShape.absarc(0, 0, 0.032, Math.PI, Math.PI * 2, false);
  lobeShape.quadraticCurveTo(0.028, 0.058, 0, 0.064);
  lobeShape.quadraticCurveTo(-0.028, 0.058, -0.032, 0);
  const lobeGeo = new THREE.ExtrudeGeometry(lobeShape, { depth: 0.017, bevelEnabled: false });
  lobeGeo.translate(0, 0, -0.0085);
  lobeGeo.rotateY(Math.PI / 2);

  const camConfigs = isCVT
    ? [{ z: 0, phaseShift: 0 }]
    : [{ z: -0.115, phaseShift: 0 }, { z: 0.115, phaseShift: Math.PI * 0.55 }];

  const camCapBolts = [];
  camConfigs.forEach((cc, cIdx) => {
    const camGrp = new THREE.Group();
    camGrp.position.set(0, 0.112, cc.z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.48, 20), matDarkSteel);
    shaft.rotation.z = Math.PI / 2;
    camGrp.add(shaft);

    for (let i = 0; i < 4; i++) {
      [-0.052, 0.052].forEach((dx, lIdx) => {
        const lobe = new THREE.Mesh(lobeGeo, matChrome);
        lobe.position.x = cylX[i] + dx;
        lobe.rotation.x = -(cycleOffsets[i] * 0.5 + cc.phaseShift + (isCVT && lIdx === 1 ? 1.1 : 0));
        camGrp.add(lobe);
      });
      if (isCVT) {
        // High-Lift Gold Center i-VTEC Cam Lobe between primary intake lobes!
        const vtecLobe = new THREE.Mesh(lobeGeo, matBrass);
        vtecLobe.scale.set(1.1, 1.18, 1.18);
        vtecLobe.position.x = cylX[i];
        vtecLobe.rotation.x = -(cycleOffsets[i] * 0.5);
        camGrp.add(vtecLobe);
      }
    }

    // 38-Tooth VVT Cam Phaser Sprocket w/ 6 CNC Lightening Holes & Internal Vane Cover Bolts!
    const camGear = makeInvoluteGear({
      radius: 0.108, thickness: 0.026, teeth: 38, toothDepth: 0.011, boreRadius: 0.025,
      lighteningHoles: 5, material: matBrass
    });
    camGear.position.x = -0.76;
    const phaserHub = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.042, 20), cIdx === 0 && !isCVT ? matDarkSteel : matAlum);
    phaserHub.rotation.z = Math.PI / 2;
    phaserHub.position.x = -0.775;
    camGrp.add(camGear, phaserHub);

    // 5 Machined Aluminum Cam Bearing Bridges clamping the camshaft journals!
    [-0.66, -0.34, 0, 0.34, 0.66].forEach(bx => {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.042, 0.095), matAlum);
      bridge.position.set(bx, 0.122, cc.z);
      headGrp.add(bridge);
      [-0.034, 0.034].forEach(bz => camCapBolts.push({ pos: [bx, 0.144, cc.z + bz], scale: 0.68 }));
    });

    headGrp.add(camGrp);
    state.camshafts.push(camGrp);
  });

  // Sculpted Ribbed Valve Cover + 14 Perimeter Flange Bolts + Knurled Oil Filler Cap
  const vcMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x1e293b : 0x0f172a, metalness: 0.45, roughness: 0.34, transparent: true, opacity: 0.42, depthWrite: false
  });
  const vcMain = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.11, 0.48), vcMat);
  vcMain.position.y = 0.215;
  addCadEdges(vcMain, cadEdges);
  headGrp.add(vcMain);

  const vcBolts = [];
  [-0.66, -0.33, 0, 0.33, 0.66].forEach(vx => {
    [-0.225, 0.225].forEach(vz => vcBolts.push({ pos: [vx, 0.272, vz], scale: 0.72 }));
  });
  addBoltBatch(headGrp, [...headStudSpecs, ...camCapBolts, ...vcBolts], matChrome);

  for (let rb = -2; rb <= 2; rb++) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.016, 0.020),
      isCVT ? matAlum : new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.65, roughness: 0.28 })
    );
    strip.position.set(0, 0.274, rb * 0.08);
    headGrp.add(strip);
  }
  state.oilCapMesh = makeLathe([[0, 0], [0.048, 0], [0.052, 0.036], [0.042, 0.046], [0, 0.046]], matDarkSteel, { segments: 20 });
  state.oilCapMesh.position.set(-0.48, 0.272, 0.14);
  headGrp.add(state.oilCapMesh);

  // ==================== 4. 64-LINK FIGURE-8 ROLLER TIMING CHAIN + GEROTOR OIL PUMP CUTAWAY ====================
  const chainGrp = regGroup("timing_chain", "64-Link Timing Chain & Oil Pump", new THREE.Vector3(-1.68, 0.25, 0), new THREE.Vector3(-0.78, 0.10, 0), "engine_block");

  // 19-Tooth Crank Timing Sprocket (exact 1:2 ratio with 38-tooth cam phasers!)
  const crankSprocket = makeInvoluteGear({ radius: 0.062, thickness: 0.028, teeth: 19, toothDepth: 0.011, boreRadius: 0.022, material: matDarkSteel });
  crankSprocket.position.set(0, -0.36, 0);
  chainGrp.add(crankSprocket);

  // Lower Cutaway Trochoid / Gerotor Engine Oil Pump driven off crank nose!
  const oilPumpGrp = new THREE.Group();
  oilPumpGrp.position.set(0, -0.58, 0.12);
  const pumpHousing = makeLathe([[0.018, -0.024], [0.078, -0.024], [0.078, 0.024], [0.066, 0.024], [0.066, -0.014], [0.018, -0.014]], matCastAlum, {
    segments: 28, phiLength: Math.PI * 1.45, axisX: true
  });
  state.oilPumpRotor = makeInvoluteGear({ radius: 0.048, thickness: 0.022, teeth: 7, toothDepth: 0.016, boreRadius: 0.016, material: matBrass });
  const pumpChain = makePipe([[0, -0.36, 0.048], [0, -0.47, 0.11], [0, -0.58, 0.165], [0, -0.63, 0.12], [0, -0.48, 0.04], [0, -0.36, -0.048]], 0.0085, matDarkSteel, 28, 6);
  oilPumpGrp.add(pumpHousing, state.oilPumpRotor);
  chainGrp.add(oilPumpGrp, pumpChain);

  // Aluminum-backed Curved Polymer Chain Guides + Ratcheting Hydraulic Plunger Tensioner
  const guideMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
  const guideL = makePipe([[0, -0.32, -0.088], [0, 0.08, -0.142], [0, 0.48, -0.12]], 0.014, guideMat, 24, 8);
  const guideBackL = makePipe([[0, -0.32, -0.105], [0, 0.08, -0.160], [0, 0.48, -0.138]], 0.009, matAlum, 24, 6);
  const guideR = makePipe([[0, -0.32, 0.088], [0, 0.08, 0.142], [0, 0.48, 0.12]], 0.014, guideMat, 24, 8);
  const tensionerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.095, 14), matCastAlum);
  tensionerBody.rotation.x = Math.PI / 2;
  tensionerBody.position.set(0, -0.04, 0.20);
  const tensionerPlunger = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.055, 12), matChrome);
  tensionerPlunger.rotation.x = Math.PI / 2;
  tensionerPlunger.position.set(0, -0.04, 0.155);
  chainGrp.add(guideL, guideBackL, guideR, tensionerBody, tensionerPlunger);

  const cLoopPts = isCVT
    ? [
        new THREE.Vector3(0, -0.422, 0),
        new THREE.Vector3(0, -0.36, 0.075),
        new THREE.Vector3(0, 0.10, 0.118),
        new THREE.Vector3(0, 0.55, 0.102),
        new THREE.Vector3(0, 0.635, 0),
        new THREE.Vector3(0, 0.55, -0.102),
        new THREE.Vector3(0, 0.10, -0.118),
        new THREE.Vector3(0, -0.36, -0.075)
      ]
    : [
        new THREE.Vector3(0, -0.422, 0),
        new THREE.Vector3(0, -0.36, 0.075),
        new THREE.Vector3(0, 0.10, 0.148),
        new THREE.Vector3(0, 0.56, 0.215),
        new THREE.Vector3(0, 0.648, 0.118),
        new THREE.Vector3(0, 0.605, 0),
        new THREE.Vector3(0, 0.648, -0.118),
        new THREE.Vector3(0, 0.56, -0.215),
        new THREE.Vector3(0, 0.10, -0.148),
        new THREE.Vector3(0, -0.36, -0.075)
      ];
  state.chainCurve = new THREE.CatmullRomCurve3(cLoopPts, true);
  state.chainInst = new THREE.InstancedMesh(getFigure8ChainLinkGeo(), matChrome, state.chainCount);
  chainGrp.add(state.chainInst);

  // ==================== 5. LASER IRIDIUM SPARK PLUGS, COIL PACKS, WIRING LOOM, 12V BATTERY & ECU ====================
  const plugGrp = regGroup("plugs", "Iridium Plugs, Coils & Loom", new THREE.Vector3(-0.92, 0.88, 0), new THREE.Vector3(-0.32, 0.90, 0), "spark_plugs");
  const matCeramic = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.14, metalness: 0.04 });

  // Main corrugated ignition wiring harness conduit + 4 coil hold-down M6 bolts
  const loomConduit = makePipe([[-0.65, 0.135, -0.11], [-0.20, 0.135, -0.11], [0.25, 0.135, -0.11], [0.58, 0.135, -0.11]], 0.016, matRubber, 24, 10);
  plugGrp.add(loomConduit);
  const coilBolts = [];

  cylX.forEach(cx => {
    const unit = new THREE.Group();
    unit.position.set(cx, 0, 0);

    const insulator = tagPickable(makeLathe([
      [0, 0.09], [0.018, 0.09], [0.022, 0.076], [0.017, 0.066], [0.022, 0.056],
      [0.017, 0.046], [0.022, 0.036], [0.023, 0.0], [0.013, -0.095], [0, -0.095]
    ], matCeramic, { segments: 24 }), "spark_plugs");
    const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.032, 6), matChrome);
    hexNut.position.y = -0.01;
    const crushGasket = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 18), matCopper);
    crushGasket.rotation.x = Math.PI / 2;
    crushGasket.position.y = -0.028;
    const threads = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.072, 20), matDarkSteel);
    threads.position.y = -0.062;
    const iridiumTip = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0045, 0.017, 10), matChrome);
    iridiumTip.position.y = -0.104;
    const jStrap = makePipe([[0.018, -0.096, 0], [0.018, -0.121, 0], [0.0, -0.121, 0]], 0.0032, matDarkSteel, 12, 6);

    const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.016, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    arc.position.y = -0.112;

    const coilTop = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.056, 0.108), matRubber), "spark_plugs");
    coilTop.position.set(0, 0.126, -0.01);
    const branchWire = makePipe([[0, 0.135, -0.06], [0, 0.135, -0.11]], 0.008, new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 }), 8, 6);

    unit.add(insulator, hexNut, crushGasket, threads, iridiumTip, jStrap, arc, coilTop, branchWire);
    plugGrp.add(unit);
    coilBolts.push({ pos: [cx + 0.045, 0.155, -0.03], scale: 0.72 });
    state.sparkArcs.push(arc);
  });
  addBoltBatch(plugGrp, coilBolts, matChrome);
  addPin(plugGrp, new THREE.Vector3(0.17, 0.20, 0), "Laser Iridium Plugs & Coils (×4)", "spark_plugs");

  // ==================== 6. INTAKE MANIFOLD, THROTTLE BUTTERFLY, FUEL RAIL, AIRBOX & 12V BATTERY/ECU ====================
  const airGrp = regGroup("air_box", "Intake, Throttle, Airbox & ECU", new THREE.Vector3(-0.92, 0.62, -0.42), new THREE.Vector3(-0.32, 0.42, -0.92), "air_box");
  const plenumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.50, metalness: 0.28 });

  const plenum = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 1.20, 24), plenumMat), "air_box");
  plenum.rotation.z = Math.PI / 2;
  plenum.position.set(0, 0.06, -0.05);
  airGrp.add(plenum);

  cylX.forEach(cx => {
    airGrp.add(makePipe([[cx, 0.06, -0.05], [cx, 0.165, 0.10], [cx, 0.05, 0.24], [cx, -0.04, 0.32]], 0.044, plenumMat, 24, 14));
  });

  // Electronic Drive-by-Wire Throttle Body +Stepper Motor Pod + Brass Butterfly Plate
  const tbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.115, 22), matAlum);
  tbBody.rotation.z = Math.PI / 2;
  tbBody.position.set(-0.65, 0.06, -0.05);
  const tbMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.085, 16), matDarkSteel);
  tbMotor.position.set(-0.65, 0.06, -0.12);
  state.throttlePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.006, 20), matBrass);
  state.throttlePlate.position.copy(tbBody.position);
  airGrp.add(tbBody, tbMotor, state.throttlePlate);

  // Fuel Rail + 4 Injectors (Port PGM-FI on Mobilio vs High-Pressure Direct Cylinder Injectors on CX-5!)
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.22, 16), matChrome);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, isCVT ? -0.01 : -0.08, isCVT ? 0.24 : 0.31);
  airGrp.add(rail);

  cylX.forEach(cx => {
    const inj = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.011, 0.09, 12),
      new THREE.MeshStandardMaterial({ color: isCVT ? 0x2563eb : 0xd97706, roughness: 0.28 })
    );
    inj.position.set(cx, isCVT ? -0.05 : -0.12, isCVT ? 0.26 : 0.33);
    inj.rotation.x = isCVT ? 0.38 : 0.18;
    const sprayMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, depthWrite: false });
    const spray = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.115, 14), sprayMat);
    spray.position.set(cx, isCVT ? -0.11 : -0.18, isCVT ? 0.29 : 0.35);
    spray.rotation.x = (isCVT ? 0.38 : 0.18) + Math.PI;
    airGrp.add(inj, spray);
    state.injectorCones.push(sprayMat);
  });

  // Cutaway Airbox + 18 Fine Filter Pleats + MAF Sensor Plug + 12V Battery & Finned Aluminum ECU!
  const airBoxCase = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.36), new THREE.MeshPhysicalMaterial({
    color: 0x0f172a, transparent: true, opacity: 0.40, roughness: 0.38, depthWrite: false
  })), "air_box");
  airBoxCase.position.set(-0.92, 0.08, -0.22);
  addCadEdges(airBoxCase, cadEdges);
  airGrp.add(airBoxCase);

  state.airPleatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  for (let p = 0; p < 18; p++) {
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.125, 0.29), state.airPleatMat);
    pleat.position.set(-1.14 + p * 0.026, 0.08, -0.22);
    airGrp.add(pleat);
  }
  const mafSensor = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.048, 0.052), matDarkSteel);
  mafSensor.position.set(-0.77, 0.13, -0.17);
  const intakeDuct = makePipe([[-0.70, 0.06, -0.05], [-0.76, 0.08, -0.18], [-0.85, 0.08, -0.22]], 0.052, matRubber, 18, 14);
  airGrp.add(mafSensor, intakeDuct);

  // 12V EFB/Lead-Acid Automotive Battery (+ Red / - Black Terminals) + Finned Die-Cast Engine ECU!
  const battGrp = new THREE.Group();
  battGrp.position.set(-0.92, -0.22, -0.36);
  const battBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.24), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 }));
  const battTop = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.032, 0.25), new THREE.MeshStandardMaterial({ color: isCVT ? 0x1d4ed8 : 0x334155, roughness: 0.4 }));
  battTop.position.y = 0.135;
  const termPos = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.035, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
  termPos.position.set(0.12, 0.165, 0.07);
  const termNeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.035, 12), matChrome);
  termNeg.position.set(-0.12, 0.165, 0.07);
  const ecu = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.22, 0.20), matAlum);
  ecu.position.set(0.26, 0.02, 0);
  battGrp.add(battBox, battTop, termPos, termNeg, ecu);
  airGrp.add(battGrp);

  addPin(airGrp, new THREE.Vector3(-0.92, 0.24, -0.22), "Pleated Airbox, MAF & 12V ECU", "air_box");

  // ==================== 7. FLANGED EXHAUST HEADER (4-1 vs SKYACTIV 4-2-1) & HONEYCOMB CAT CUTAWAY ====================
  const exhGrp = regGroup("exhaust", "Exhaust Header & Honeycomb Cat", new THREE.Vector3(-0.92, 0.42, 0.34), new THREE.Vector3(-0.32, 0.12, 0.88), "engine_block");
  const matStainless = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.86, roughness: 0.26 });

  // Laser-cut Steel Exhaust Manifold Head Flange + 8 Copper Exhaust Stud Nuts!
  const exhFlange = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.095, 0.018), matDarkSteel);
  exhFlange.position.set(0, 0.14, -0.045);
  exhGrp.add(exhFlange);
  const exhStuds = [];
  cylX.forEach(cx => {
    [-0.048, 0.048].forEach(dx => exhStuds.push({ pos: [cx + dx, 0.14, -0.032], dir: [0, 0, 1], scale: 0.72 }));
  });
  addBoltBatch(exhGrp, exhStuds, matCopper);

  if (isCVT) {
    cylX.forEach(cx => {
      exhGrp.add(makePipe([[cx, 0.14, -0.04], [cx * 0.72, 0.04, 0.14], [0, -0.16, 0.20]], 0.036, matStainless, 24, 14));
    });
  } else {
    const pairs = [
      [[cylX[0], 0.14, -0.04], [-0.42, 0.02, 0.22], [-0.14, -0.18, 0.28], [0, -0.34, 0.24]],
      [[cylX[3], 0.14, -0.04], [0.42, 0.02, 0.22], [-0.10, -0.18, 0.28], [0, -0.34, 0.24]],
      [[cylX[1], 0.14, -0.04], [-0.14, -0.02, 0.16], [0.12, -0.20, 0.20], [0, -0.34, 0.24]],
      [[cylX[2], 0.14, -0.04], [0.16, -0.02, 0.16], [0.12, -0.20, 0.20], [0, -0.34, 0.24]]
    ];
    pairs.forEach(pts => exhGrp.add(makePipe(pts, 0.035, matStainless, 30, 14)));
  }

  const catY = isCVT ? -0.28 : -0.44;
  const catZ = isCVT ? 0.20 : 0.24;
  const catShell = makeLathe([[0.042, 0.15], [0.095, 0.085], [0.095, -0.085], [0.045, -0.15]], matChrome, { segments: 28, phiLength: Math.PI * 1.45 });
  catShell.position.set(0, catY, catZ);
  // Dual-Brick Platinum/Rhodium Ceramic Honeycomb Substrate + Upstream & Downstream Lambda O2 Sensors!
  [-0.038, 0.038].forEach(dy => {
    const brick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.062, 22),
      new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.42, roughness: 0.88 })
    );
    brick.position.set(0, catY + dy, catZ);
    exhGrp.add(brick);
  });
  [0.11, -0.11].forEach(oy => {
    const o2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.075, 6), matBrass);
    o2.rotation.x = Math.PI / 2;
    o2.position.set(0.04, catY + oy, catZ + 0.06);
    exhGrp.add(o2);
  });
  exhGrp.add(catShell);

  // ==================== 8. 18-BOLT FINNED OIL SUMP, BAFFLE PLATE, STRAINER & 28-PLEAT CUTAWAY OIL FILTER ====================
  const panGrp = regGroup("oil_pan", "18-Bolt Oil Sump & Strainer", new THREE.Vector3(-0.92, -0.50, 0), new THREE.Vector3(-0.32, -0.46, 0), "oil_pan");
  const panShell = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.28, 0.58), new THREE.MeshPhysicalMaterial({
    color: 0x475569, metalness: 0.65, roughness: 0.28, transparent: true, opacity: 0.34, depthWrite: false
  })), "oil_pan");
  addCadEdges(panShell, cadEdges);
  panGrp.add(panShell);

  // Slosh Windage Baffle Tray + 18 Perimeter Sump Flange Bolts!
  const windageTray = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.008, 0.48), matAlum);
  windageTray.position.y = 0.11;
  panGrp.add(windageTray);
  const panBolts = [];
  for (let px = -0.64; px <= 0.65; px += 0.213) {
    [-0.275, 0.275].forEach(pz => panBolts.push({ pos: [px, 0.142, pz], dir: [0, -1, 0], scale: 0.72 }));
  }
  addBoltBatch(panGrp, panBolts, matChrome);

  for (let f = -5; f <= 5; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.018, 0.014), matCastAlum);
    fin.position.set(0, -0.148, f * 0.046);
    panGrp.add(fin);
  }

  const pickupPipe = makePipe([[-0.55, 0.24, 0], [-0.45, 0.05, 0], [-0.12, -0.07, 0]], 0.022, matChrome, 20, 12);
  const strainerBell = makeLathe([[0, -0.11], [0.078, -0.11], [0.078, -0.08], [0.024, -0.05]], matBrass, { segments: 24 });
  strainerBell.position.set(-0.12, -0.01, 0);
  panGrp.add(pickupPipe, strainerBell);

  state.oilBathMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.82
  });
  const oilBath = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.52), state.oilBathMat);
  oilBath.position.y = -0.03;
  panGrp.add(oilBath);

  state.drainPlugMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.042, 6), matBrass);
  state.drainPlugMesh.position.set(0.54, -0.155, 0.16);
  const crushWasher = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 8, 18), matAlum);
  crushWasher.rotation.x = Math.PI / 2;
  crushWasher.position.y = 0.018;
  state.drainPlugMesh.add(crushWasher);

  state.oilDrainStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.020, 0.65, 14),
    new THREE.MeshBasicMaterial({ color: 0x1c1917, transparent: true, opacity: 0.92 })
  );
  state.oilDrainStream.position.set(0.54, -0.48, 0.16);
  state.oilDrainStream.visible = false;

  state.oilPourStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.012, 0.55, 14),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 })
  );
  state.oilPourStream.position.set(-1.40, 1.24, 0.14);
  state.oilPourStream.visible = false;
  ctx.root.add(state.oilPourStream);

  panGrp.add(state.drainPlugMesh, state.oilDrainStream);
  addPin(panGrp, new THREE.Vector3(-0.18, -0.16, 0.30), "18-Bolt Oil Sump (0W-20)", "oil_pan");

  // Ultra-Detailed 255°-Cutaway 28-Pleat Spin-On Oil Filter!
  const filterGrp = regGroup("oil_filter", "28-Pleat Cutaway Oil Filter", new THREE.Vector3(-0.44, -0.38, 0.36), new THREE.Vector3(-0.22, -0.44, 0.78), "oil_filter");
  const filterHolder = new THREE.Group();
  filterHolder.rotation.x = isCVT ? Math.PI / 3 : 0;

  const canColor = isCVT ? 0x1d4ed8 : 0x1e293b;
  const canShell = tagPickable(makeLathe([
    [0, -0.118], [0.082, -0.118], [0.094, -0.102], [0.094, 0.106], [0.085, 0.114]
  ], new THREE.MeshStandardMaterial({ color: canColor, metalness: 0.55, roughness: 0.26, side: THREE.DoubleSide }), {
    segments: 34, phiLength: Math.PI * 1.42
  }), "oil_filter");

  // Baseplate w/ 8 dirty-oil inlet holes + Orange Silicone Anti-Drainback Umbrella Valve!
  const basePlate = makeLathe([[0.028, 0.104], [0.086, 0.104], [0.086, 0.112], [0.028, 0.112]], matChrome, { segments: 28, phiLength: Math.PI * 1.42 });
  const adbvFlap = makeLathe([[0.036, 0.094], [0.082, 0.101], [0.082, 0.104], [0.036, 0.099]], new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }), {
    segments: 26, phiLength: Math.PI * 1.42
  });

  state.oilPleatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 });
  const starShape = new THREE.Shape();
  const nPleats = 28;
  for (let k = 0; k < nPleats * 2; k++) {
    const a = (k / (nPleats * 2)) * Math.PI * 2;
    const r = k % 2 === 0 ? 0.084 : 0.043;
    if (k === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const holeP = new THREE.Path();
  holeP.absarc(0, 0, 0.032, 0, Math.PI * 2, true);
  starShape.holes.push(holeP);
  const pleatGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.165, bevelEnabled: false });
  pleatGeo.rotateX(Math.PI / 2);
  pleatGeo.translate(0, 0.082, 0);
  const pleatCore = new THREE.Mesh(pleatGeo, state.oilPleatMat);

  // Top & Bottom galvanized steel filter cartridge end-caps + Perforated center core + Helical Bypass Spring!
  const endCapTop = makeLathe([[0.031, 0.082], [0.085, 0.082], [0.085, 0.088], [0.031, 0.088]], matAlum, { segments: 26, phiLength: Math.PI * 1.42 });
  const endCapBot = makeLathe([[0.025, -0.088], [0.085, -0.088], [0.085, -0.082], [0.025, -0.082]], matAlum, { segments: 26, phiLength: Math.PI * 1.42 });
  const centerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.18, 18), matChrome);
  const bypassSpring = makeHelicalSpring({ radius: 0.018, wireRadius: 0.0025, turns: 4.5, height: 0.026, tubularSegments: 36, material: matChrome });
  bypassSpring.position.y = -0.104;

  state.oilBypassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.012, 16),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x000000 })
  );
  state.oilBypassMesh.position.y = -0.092;

  const baseGasket = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.010, 8, 28), matRubber);
  baseGasket.rotation.x = Math.PI / 2;
  baseGasket.position.y = 0.114;

  filterHolder.add(canShell, basePlate, adbvFlap, pleatCore, endCapTop, endCapBot, centerTube, bypassSpring, state.oilBypassMesh, baseGasket);
  filterGrp.add(filterHolder);
  addPin(filterGrp, new THREE.Vector3(0, -0.14, 0.12), "Cutaway 28-Pleat Oil Filter", "oil_filter");

  // ==================== 9. SERPENTINE BELT, CUTAWAY WATER PUMP & THERMOSTAT, COPPER ALTERNATOR & RADIATOR ====================
  const beltGrp = regGroup("belt_drive", "Belt, Water Pump & Alternator", new THREE.Vector3(-1.76, 0.05, 0), new THREE.Vector3(-1.16, 0, 0), "belt_drive");
  const pulleySpecs = [
    { y: -0.20, z: 0.00, r: 0.145, bolts: 1 },
    { y: 0.12,  z: 0.24, r: 0.085, bolts: 4 },
    { y: 0.34,  z: -0.16, r: 0.078, bolts: 1 },
    { y: -0.18, z: -0.25, r: 0.105, bolts: 3 },
    { y: 0.06,  z: -0.06, r: 0.052, bolts: 1 }
  ];

  pulleySpecs.forEach((ps, idx) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(0, ps.y, ps.z);
    const p = tagPickable(makeLathe([
      [0.018, -0.032], [ps.r, -0.032], [ps.r, -0.024], [ps.r * 0.94, -0.018],
      [ps.r, -0.010], [ps.r * 0.94, 0.0], [ps.r, 0.010], [ps.r * 0.94, 0.018],
      [ps.r, 0.024], [ps.r, 0.032], [0.018, 0.032]
    ], idx === 0 ? matDarkSteel : matAlum, { segments: 30, axisX: true }), "belt_drive");
    pGrp.add(p);
    const pBolts = [];
    for (let b = 0; b < ps.bolts; b++) {
      const ba = (b / ps.bolts) * Math.PI * 2;
      const br = ps.bolts === 1 ? 0 : ps.r * 0.45;
      pBolts.push({ pos: [-0.033, Math.sin(ba) * br, Math.cos(ba) * br], dir: [-1, 0, 0], scale: 0.72 });
    }
    addBoltBatch(pGrp, pBolts, matChrome);
    beltGrp.add(pGrp);
    state.beltPulleys.push(pGrp);
  });

  // Cutaway Centrifugal Water Pump Volute + 6-Blade Brass Impeller + Thermostat Wax-Pellet Valve & Spring!
  const wpGroup = new THREE.Group();
  wpGroup.position.set(0.11, 0.12, 0.24);
  const wpVolute = makeLathe([[0.02, -0.03], [0.095, -0.03], [0.095, 0.03], [0.082, 0.03], [0.082, -0.02], [0.02, -0.02]], matCastAlum, {
    segments: 24, phiLength: Math.PI * 1.4, axisX: true
  });
  state.waterPumpImpeller = new THREE.Group();
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.062, 0.006), matBrass);
    vane.position.set(0, Math.sin(a) * 0.042, Math.cos(a) * 0.042);
    vane.rotation.x = -a + 0.4;
    state.waterPumpImpeller.add(vane);
  }
  // Cutaway Thermostat Housing + Wax Pellet + Helical Thermostat Spring!
  const tstatSpring = makeHelicalSpring({ radius: 0.022, wireRadius: 0.003, turns: 4.5, height: 0.055, tubularSegments: 36, material: matChrome });
  tstatSpring.rotation.z = Math.PI / 2;
  tstatSpring.position.set(0.04, 0.12, 0.06);
  const tstatPellet = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.065, 12), matCopper);
  tstatPellet.rotation.z = Math.PI / 2;
  tstatPellet.position.copy(tstatSpring.position);
  wpGroup.add(wpVolute, state.waterPumpImpeller, tstatSpring, tstatPellet);
  beltGrp.add(wpGroup);

  // Vented Alternator Housing w/ Slotted Stator Frame, Copper Windings & Red B+ Stud
  const altGroup = new THREE.Group();
  altGroup.position.set(0.16, 0.34, -0.16);
  const altShell = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.116, 0.18, 22, 1, true), matCastAlum);
  altShell.rotation.z = Math.PI / 2;
  const copperCore = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.135, 20), matCopper);
  copperCore.rotation.z = Math.PI / 2;
  altGroup.add(altShell, copperCore);
  beltGrp.add(altGroup);

  const acBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.21, 20), matCastAlum);
  acBody.rotation.z = Math.PI / 2;
  acBody.position.set(0.16, -0.18, -0.25);
  beltGrp.add(acBody);

  const beltPts = [
    [0, -0.345, 0.00], [0, -0.20, 0.145], [0, 0.12, 0.325], [0, 0.205, 0.24],
    [0, 0.415, -0.16], [0, 0.34, -0.238], [0, -0.18, -0.355], [0, -0.285, -0.25],
    [0, 0.01, -0.06]
  ];
  const serpCurve = new THREE.CatmullRomCurve3(beltPts.map(p => new THREE.Vector3(...p)), true);
  const serpBelt = tagPickable(new THREE.Mesh(new THREE.TubeGeometry(serpCurve, 84, 0.019, 8, true), matRubber), "belt_drive");
  beltGrp.add(serpBelt);
  addPin(beltGrp, new THREE.Vector3(-0.06, -0.32, 0.32), "Belt, Water Pump & Alternator", "belt_drive");

  // Multi-Fin Aluminum Crossflow Radiator, 7-Blade Fan, Pressure Cap, Coolant Reservoir & Molded Hoses
  const radGrp = regGroup("radiator", "27-Fin Radiator & Coolant", new THREE.Vector3(-2.28, 0.08, 0), new THREE.Vector3(-1.72, 0, 0), "radiator");
  const topTank = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 1.18), matDarkSteel), "radiator");
  topTank.position.y = 0.41;
  const botTank = topTank.clone();
  botTank.position.y = -0.41;
  const radCap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12), matChrome);
  radCap.position.set(0, 0.46, -0.42);
  const radCapEars = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.095), matChrome);
  radCapEars.position.set(0, 0.472, -0.42);
  radGrp.add(topTank, botTank, radCap, radCapEars);

  for (let fn = -13; fn <= 13; fn++) {
    const finPlate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.74, 0.012), matAlum);
    finPlate.position.z = fn * 0.041;
    radGrp.add(finPlate);
  }

  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.024, 12, 36), matDarkSteel);
  shroud.rotation.y = Math.PI / 2;
  shroud.position.set(0.075, 0, -0.10);
  state.radFan = new THREE.Group();
  state.radFan.position.set(0.08, 0, -0.10);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 18), matDarkSteel);
  fanHub.rotation.z = Math.PI / 2;
  state.radFan.add(fanHub);
  for (let b = 0; b < 7; b++) {
    const a = (b / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.058), matDarkSteel);
    blade.position.set(0, Math.cos(a) * 0.16, Math.sin(a) * 0.16);
    blade.rotation.x = -a;
    blade.rotateY(0.38);
    state.radFan.add(blade);
  }
  radGrp.add(shroud, state.radFan);

  state.coolantTankMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x0284c7 : 0x16a34a, roughness: 0.12, transparent: true, opacity: 0.85
  });
  const resTank = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.36, 20), state.coolantTankMat), "radiator");
  resTank.position.set(0.14, 0.16, 0.50);
  const upperHose = makePipe([[0.05, 0.38, 0.36], [0.32, 0.44, 0.34], [0.62, 0.36, 0.18]], 0.032, matRubber, 24, 12);
  const lowerHose = makePipe([[0.05, -0.38, -0.34], [0.30, -0.34, -0.22], [0.54, -0.10, 0.18]], 0.032, matRubber, 24, 12);
  radGrp.add(resTank, upperHose, lowerHose);
  addPin(radGrp, new THREE.Vector3(0, 0.56, 0.42), isCVT ? "27-Fin Radiator (Type 2 Blue)" : "27-Fin Radiator (FL22 Green)", "radiator");

  return state;
}
