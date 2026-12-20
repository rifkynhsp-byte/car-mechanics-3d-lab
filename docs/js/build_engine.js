/* Ultra-Detailed 16-Valve Inline-4 4-Stroke Engine Builder
 * Supports:
 *  - 2015 Honda Mobilio 1.5L L15Z1 (SOHC 16V i-VTEC, Port Injection, 4-1 Manifold)
 *  - 2014 Mazda CX-5 SKYACTIV-G 2.0/2.5L (DOHC 16V Dual S-VT, 13:1 Domed Pistons, Direct Injection, 4-2-1 Header)
 */
import * as THREE from "three";
import { makeInvoluteGear, makeHelicalSpring, makePipe, makeLathe } from "./cad_primitives.js";

export function buildDetailedEngine(ctx, isCVT) {
  const {
    matAlum, matCastAlum, matDarkSteel, matChrome, matBrass, matCopper,
    matRubber, matGlassBlock, regGroup, tagPickable, addPin
  } = ctx;

  const state = {
    crankGroup: null,
    pistons: [],
    valves: [],      // 16 animated poppet valves!
    camshafts: [],
    chainLinks: [],
    chainPathLen: 0,
    chainPts: [],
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
    coolantTankMat: null
  };

  const cylX = [-0.51, -0.17, 0.17, 0.51];
  const crankThrowAngles = [0, Math.PI, Math.PI, 0];
  const cycleOffsets = [0, Math.PI * 3, Math.PI, Math.PI * 2]; // 1-3-4-2 firing order!

  // ==================== 1. CAST ALUMINUM ENGINE BLOCK & CRANKCASE ====================
  const blockGrp = regGroup("block", "4-Stroke Engine Block", new THREE.Vector3(-0.92, 0.04, 0), new THREE.Vector3(-0.32, 0, 0), "engine_block");

  // Lower cast crankcase skirts + external structural cooling ribs
  const skirtGeo = new THREE.BoxGeometry(1.46, 0.34, 0.62);
  const skirt = tagPickable(new THREE.Mesh(skirtGeo, matGlassBlock), "engine_block");
  skirt.position.set(0, -0.12, 0);
  blockGrp.add(skirt);

  // Upper transparent water-jacket cylinder deck + external casting ribs
  const deck = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 0.56), matGlassBlock), "engine_block");
  deck.position.set(0, 0.28, 0);
  blockGrp.add(deck);

  // External cast reinforcing ribs & bolt bosses along front/back block walls
  for (let r = 0; r < 7; r++) {
    const rx = -0.60 + r * 0.20;
    [-0.285, 0.285].forEach(rz => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.52, 0.026), matCastAlum);
      rib.position.set(rx, 0.22, rz);
      blockGrp.add(rib);
    });
  }
  // Rear bellhousing mounting flange
  const bellFlange = makeLathe([[0.18, 0], [0.36, 0], [0.36, 0.035], [0.18, 0.035]], matCastAlum, { segments: 32, axisX: true });
  bellFlange.position.set(0.72, -0.14, 0);
  blockGrp.add(bellFlange);

  // 5 Main Bearing Caps & Saddles supporting crankshaft
  [-0.66, -0.34, 0, 0.34, 0.66].forEach(bx => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.34), matDarkSteel);
    cap.position.set(bx, -0.22, 0);
    blockGrp.add(cap);
  });

  // ==================== 2. FORGED CRANKSHAFT, FLYWHEEL, PISTONS & H-BEAM RODS ====================
  state.crankGroup = new THREE.Group();
  state.crankGroup.position.set(0, -0.15, 0);
  const mainShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.56, 24), matChrome);
  mainShaft.rotation.z = Math.PI / 2;
  state.crankGroup.add(mainShaft);

  // Rear Toothed Flywheel / Flexplate Ring Gear!
  const flexplate = makeInvoluteGear({
    radius: 0.31, thickness: 0.028, teeth: 46, toothDepth: 0.018, boreRadius: 0.07, material: matDarkSteel
  });
  flexplate.position.x = 0.76;
  // Lightening holes in flexplate
  for (let h = 0; h < 6; h++) {
    const ha = (h / 6) * Math.PI * 2;
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.034, 12), matBrass);
    boss.rotation.z = Math.PI / 2;
    boss.position.set(0.76, Math.cos(ha) * 0.19, Math.sin(ha) * 0.19);
    state.crankGroup.add(boss);
  }
  state.crankGroup.add(flexplate);
  blockGrp.add(state.crankGroup);

  // Teardrop Counterweights + Crankpins + 4 Detailed Cylinders
  const cwShape = new THREE.Shape();
  cwShape.moveTo(-0.045, -0.03);
  cwShape.lineTo(0.045, -0.03);
  cwShape.absarc(0, -0.105, 0.088, 0.25, Math.PI - 0.25, false);
  cwShape.closePath();
  const cwGeo = new THREE.ExtrudeGeometry(cwShape, { depth: 0.026, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 });
  cwGeo.translate(0, 0, -0.013);
  cwGeo.rotateY(Math.PI / 2);

  for (let i = 0; i < 4; i++) {
    const cx = cylX[i];
    const rThrow = 0.115;
    const pinAngle = crankThrowAngles[i];

    // Honed steel cylinder sleeve + 4-stroke combustion chamber glow
    const sleeveOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.136, 0.136, 0.54, 28, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0x64748b, metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
    );
    sleeveOuter.position.set(cx, 0.27, 0);
    blockGrp.add(sleeveOuter);

    const linerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false
    });
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.52, 26, 1, true), linerMat);
    liner.position.set(cx, 0.27, 0);
    blockGrp.add(liner);

    // Polished crankpin journal + twin forged counterweights opposing the throw!
    const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.11, 18), matChrome);
    crankPin.rotation.z = Math.PI / 2;
    crankPin.position.set(cx, Math.cos(pinAngle) * rThrow, Math.sin(pinAngle) * rThrow);
    state.crankGroup.add(crankPin);

    [-0.075, 0.075].forEach(dx => {
      const cw = new THREE.Mesh(cwGeo, matDarkSteel);
      cw.position.set(cx + dx, 0, 0);
      // Counterweight sits opposite the crankpin (pinAngle)
      cw.rotation.x = -pinAngle;
      state.crankGroup.add(cw);

      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.024, rThrow * 1.15, 0.076), matDarkSteel);
      cheek.position.set(cx + dx, Math.cos(pinAngle) * rThrow * 0.5, Math.sin(pinAngle) * rThrow * 0.5);
      cheek.rotation.x = -pinAngle;
      state.crankGroup.add(cheek);
    });

    // Detailed Machined Piston (3 compression/oil rings + wrist pin + SKYACTIV cavity dome!)
    const pGrp = new THREE.Group();
    const pBody = tagPickable(makeLathe([
      [0, 0.075], [0.122, 0.075], [0.122, 0.056], [0.114, 0.056], [0.114, 0.046],
      [0.122, 0.046], [0.122, 0.032], [0.114, 0.032], [0.114, 0.022],
      [0.122, 0.022], [0.122, 0.006], [0.113, 0.006], [0.113, -0.006],
      [0.121, -0.006], [0.121, -0.072], [0.105, -0.072], [0.105, 0.05]
    ], matAlum, { segments: 32 }), "engine_block");
    pGrp.add(pBody);

    // 3 Piston Rings (Top chrome compression, 2nd cast scraper, 3rd bronze-tint oil ring)
    [0.051, 0.027, 0.000].forEach((ry, rIdx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.0045, 8, 28), rIdx === 2 ? matBrass : matChrome);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      pGrp.add(ring);
    });

    // Gudgeon / Wrist Pin along X-axis
    const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.21, 16), matChrome);
    wristPin.rotation.z = Math.PI / 2;
    wristPin.position.y = -0.022;
    pGrp.add(wristPin);

    if (!isCVT) {
      // Mazda SKYACTIV-G 13:1 High-Compression Domed Piston with Central Direct-Injection Vortex Cavity!
      const dome = makeLathe([[0.0, 0.068], [0.048, 0.068], [0.078, 0.104], [0.105, 0.076]], matBrass, { segments: 24 });
      pGrp.add(dome);
    }

    pGrp.position.set(cx, 0.30, 0);
    blockGrp.add(pGrp);

    // Forged H-Beam Connecting Rod + Big-End Cap & Rod Bolts
    const rodPivot = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.35, 0.042), matDarkSteel);
    beam.position.y = -0.185;
    const flangeL = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.33, 0.010), matCastAlum);
    flangeL.position.set(0, -0.185, 0.020);
    const flangeR = flangeL.clone();
    flangeR.position.z = -0.020;
    const bigEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.048, 20), matDarkSteel);
    bigEnd.rotation.z = Math.PI / 2;
    bigEnd.position.y = -0.36;
    [-0.056, 0.056].forEach(bz => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 8), matChrome);
      bolt.position.set(0, -0.36, bz);
      rodPivot.add(bolt);
    });
    rodPivot.add(beam, flangeL, flangeR, bigEnd);
    blockGrp.add(rodPivot);

    state.pistons.push({
      x: cx, throwAng: pinAngle, cycleOffset: cycleOffsets[i],
      r: rThrow, L: 0.36, piston: pGrp, rod: rodPivot, linerMat
    });
  }
  addPin(blockGrp, new THREE.Vector3(-0.05, 0.46, 0.33), isCVT ? "L15Z1 1.5L 16V Block" : "SKYACTIV-G 13:1 DOHC Block", "engine_block");

  // ==================== 3. 16-VALVE CYLINDER HEAD, SPRINGS, CAMS & VALVE COVER ====================
  const headGrp = regGroup("head", "16-Valve Cylinder Head", new THREE.Vector3(-0.92, 0.70, 0), new THREE.Vector3(-0.32, 0.46, 0), "engine_block");

  // Machined aluminum cylinder head casting (cutaway transparent)
  const headCasting = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.56), new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1, metalness: 0.4, roughness: 0.25, transparent: true, opacity: 0.30, depthWrite: false
  })), "engine_block");
  headGrp.add(headCasting);

  // 16 Poppet Valves (8 Intake on -Z side, 8 Exhaust on +Z side) + 16 Helical Coil Springs!
  const matValveIn = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.85, roughness: 0.2 });
  const matValveEx = new THREE.MeshStandardMaterial({ color: 0xfb923c, metalness: 0.85, roughness: 0.2 });
  const springGeoProto = makeHelicalSpring({ radius: 0.022, wireRadius: 0.0035, turns: 5.5, height: 0.095, tubularSegments: 54, material: matChrome }).geometry;

  for (let i = 0; i < 4; i++) {
    const cx = cylX[i];
    [-0.052, 0.052].forEach(dx => {
      // Intake valve (-Z tilted +15 deg) & Exhaust valve (+Z tilted -15 deg)
      [
        { isIntake: true, zOff: -0.082, tilt: 0.24, mat: matValveIn },
        { isIntake: false, zOff: 0.082, tilt: -0.24, mat: matValveEx }
      ].forEach(cfg => {
        const vHolder = new THREE.Group();
        vHolder.position.set(cx + dx, -0.02, cfg.zOff);
        vHolder.rotation.x = cfg.tilt;

        // Moving poppet stem + tulip head
        const poppet = new THREE.Group();
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.145, 10), cfg.mat);
        const head = makeLathe([[0, -0.075], [0.036, -0.075], [0.036, -0.068], [0.006, -0.052]], cfg.mat, { segments: 18 });
        const retainer = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.018, 0.012, 14), matAlum);
        retainer.position.y = 0.068;
        poppet.add(stem, head, retainer);

        // Coiled 3D valve spring (compresses slightly when valve opens!)
        const spring = new THREE.Mesh(springGeoProto, matChrome);
        spring.position.y = 0.02;

        vHolder.add(poppet, spring);
        headGrp.add(vHolder);
        state.valves.push({ poppet, spring, cylIdx: i, isIntake: cfg.isIntake, cycleOffset: cycleOffsets[i] });
      });
    });
  }

  // Camshafts with Egg-Shaped Cam Lobes (SOHC i-VTEC single cam + rockers vs DOHC dual cams!)
  const lobeShape = new THREE.Shape();
  lobeShape.absarc(0, 0, 0.032, Math.PI, Math.PI * 2, false);
  lobeShape.quadraticCurveTo(0.028, 0.058, 0, 0.064);
  lobeShape.quadraticCurveTo(-0.028, 0.058, -0.032, 0);
  const lobeGeo = new THREE.ExtrudeGeometry(lobeShape, { depth: 0.018, bevelEnabled: false });
  lobeGeo.translate(0, 0, -0.009);
  lobeGeo.rotateY(Math.PI / 2);

  const camConfigs = isCVT
    ? [{ z: 0, phaseShift: 0 }] // Honda L15Z1 SOHC i-VTEC (single central cam actuating intake & exhaust rockers)
    : [{ z: -0.115, phaseShift: 0 }, { z: 0.115, phaseShift: Math.PI * 0.55 }]; // Mazda SKYACTIV-G DOHC!

  camConfigs.forEach(cc => {
    const camGrp = new THREE.Group();
    camGrp.position.set(0, 0.105, cc.z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.48, 18), matDarkSteel);
    shaft.rotation.z = Math.PI / 2;
    camGrp.add(shaft);

    for (let i = 0; i < 4; i++) {
      [-0.052, 0.052].forEach((dx, lIdx) => {
        const lobe = new THREE.Mesh(lobeGeo, matChrome);
        lobe.position.x = cylX[i] + dx;
        lobe.rotation.x = -(cycleOffsets[i] * 0.5 + cc.phaseShift + (isCVT && lIdx === 1 ? 1.1 : 0));
        camGrp.add(lobe);
      });
    }
    // Front VVT Cam Phaser Sprocket!
    const camGear = makeInvoluteGear({ radius: 0.105, thickness: 0.026, teeth: 28, toothDepth: 0.014, boreRadius: 0.025, material: matBrass });
    camGear.position.x = -0.76;
    camGrp.add(camGear);

    headGrp.add(camGrp);
    state.camshafts.push(camGrp);
  });

  // Sculpted Ribbed Valve Cover + Oil Filler Cap (separates slightly above head)
  const vcMat = new THREE.MeshStandardMaterial({
    color: isCVT ? 0x1e293b : 0x0f172a, metalness: 0.50, roughness: 0.38, transparent: true, opacity: 0.52
  });
  const vcMain = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.11, 0.48), vcMat);
  vcMain.position.y = 0.21;
  headGrp.add(vcMain);
  for (let rb = -2; rb <= 2; rb++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.018, 0.022), isCVT ? matAlum : new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.6, roughness: 0.3 }));
    strip.position.set(0, 0.27, rb * 0.08);
    headGrp.add(strip);
  }
  state.oilCapMesh = makeLathe([[0, 0], [0.048, 0], [0.052, 0.035], [0.042, 0.045], [0, 0.045]], matDarkSteel, { segments: 18 });
  state.oilCapMesh.position.set(-0.48, 0.27, 0.14);
  headGrp.add(state.oilCapMesh);

  // ==================== 4. ARTICULATED ROLLER TIMING CHAIN DRIVE ====================
  const chainGrp = regGroup("timing_chain", "Roller Timing Chain", new THREE.Vector3(-1.68, 0.25, 0), new THREE.Vector3(-0.78, 0.10, 0), "engine_block");
  const crankSprocket = makeInvoluteGear({ radius: 0.062, thickness: 0.026, teeth: 16, toothDepth: 0.013, boreRadius: 0.022, material: matDarkSteel });
  crankSprocket.position.set(0, -0.36, 0);
  chainGrp.add(crankSprocket);

  // Curved polymer chain guides + hydraulic chain tensioner
  const guideMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.55 });
  const guideL = makePipe([[0, -0.32, -0.09], [0, 0.08, -0.14], [0, 0.48, -0.12]], 0.014, guideMat, 20, 8);
  const guideR = makePipe([[0, -0.32, 0.09], [0, 0.08, 0.14], [0, 0.48, 0.12]], 0.014, guideMat, 20, 8);
  const tensioner = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 12), matBrass);
  tensioner.rotation.x = Math.PI / 2;
  tensioner.position.set(0, -0.05, 0.17);
  chainGrp.add(guideL, guideR, tensioner);

  // Closed Catmull-Rom loop for 42 animated roller chain links!
  const cLoopPts = isCVT
    ? [
        new THREE.Vector3(0, -0.42, 0),
        new THREE.Vector3(0, -0.36, 0.075),
        new THREE.Vector3(0, 0.10, 0.115),
        new THREE.Vector3(0, 0.55, 0.095),
        new THREE.Vector3(0, 0.63, 0),
        new THREE.Vector3(0, 0.55, -0.095),
        new THREE.Vector3(0, 0.10, -0.115),
        new THREE.Vector3(0, -0.36, -0.075)
      ]
    : [
        new THREE.Vector3(0, -0.42, 0),
        new THREE.Vector3(0, -0.36, 0.075),
        new THREE.Vector3(0, 0.10, 0.145),
        new THREE.Vector3(0, 0.56, 0.21),
        new THREE.Vector3(0, 0.64, 0.115),
        new THREE.Vector3(0, 0.60, 0),
        new THREE.Vector3(0, 0.64, -0.115),
        new THREE.Vector3(0, 0.56, -0.21),
        new THREE.Vector3(0, 0.10, -0.145),
        new THREE.Vector3(0, -0.36, -0.075)
      ];
  state.chainCurve = new THREE.CatmullRomCurve3(cLoopPts, true);
  const linkGeo = new THREE.BoxGeometry(0.032, 0.024, 0.016);
  for (let k = 0; k < 44; k++) {
    const lk = new THREE.Mesh(linkGeo, k % 2 === 0 ? matDarkSteel : matChrome);
    chainGrp.add(lk);
    state.chainLinks.push({ mesh: lk, u: k / 44 });
  }

  // ==================== 5. DETAILED IRIDIUM SPARK PLUGS & COIL-ON-PLUG PACKS ====================
  const plugGrp = regGroup("plugs", "Iridium Spark Plugs", new THREE.Vector3(-0.92, 0.88, 0), new THREE.Vector3(-0.32, 0.90, 0), "spark_plugs");
  const matCeramic = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.16, metalness: 0.05 });

  cylX.forEach(cx => {
    const unit = new THREE.Group();
    unit.position.set(cx, 0, 0);

    // Ribbed white alumina ceramic insulator + hex steel shell + threaded reach + J-ground strap
    const insulator = tagPickable(makeLathe([
      [0, 0.09], [0.018, 0.09], [0.021, 0.075], [0.017, 0.065], [0.021, 0.055],
      [0.017, 0.045], [0.021, 0.035], [0.022, 0.0], [0.013, -0.095], [0, -0.095]
    ], matCeramic, { segments: 20 }), "spark_plugs");
    const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.032, 6), matChrome);
    hexNut.position.y = -0.01;
    const threads = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.072, 18), matDarkSteel);
    threads.position.y = -0.062;
    // Fine 0.6 mm laser iridium center tip + curved J-strap ground electrode
    const iridiumTip = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0045, 0.016, 10), matChrome);
    iridiumTip.position.y = -0.104;
    const jStrap = makePipe([[0.018, -0.096, 0], [0.018, -0.120, 0], [0.0, -0.120, 0]], 0.0032, matDarkSteel, 10, 6);

    // Live Plasma Spark Arc!
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.016, 8), arcMat);
    arc.position.y = -0.112;

    // Molded Coil-on-Plug Ignition Boot & Connector Head
    const coilTop = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.055, 0.098), matRubber), "spark_plugs");
    coilTop.position.set(0, 0.125, 0.012);

    unit.add(insulator, hexNut, threads, iridiumTip, jStrap, arc, coilTop);
    plugGrp.add(unit);
    state.sparkArcs.push(arc);
  });
  addPin(plugGrp, new THREE.Vector3(0.17, 0.19, 0), "Iridium Spark Plugs (×4)", "spark_plugs");

  // ==================== 6. CURVED 4-RUNNER INTAKE MANIFOLD, THROTTLE, FUEL RAIL & AIRBOX ====================
  const airGrp = regGroup("air_box", "Intake Manifold & Air Filter", new THREE.Vector3(-0.92, 0.62, -0.42), new THREE.Vector3(-0.32, 0.42, -0.92), "air_box");
  const plenumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 });

  // Surge plenum log + 4 curved intake runners arching into cylinder head
  const plenum = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 1.18, 22), plenumMat), "air_box");
  plenum.rotation.z = Math.PI / 2;
  plenum.position.set(0, 0.06, -0.05);
  airGrp.add(plenum);

  cylX.forEach(cx => {
    const runner = makePipe([
      [cx, 0.06, -0.05],
      [cx, 0.16, 0.10],
      [cx, 0.05, 0.24],
      [cx, -0.04, 0.32]
    ], 0.044, plenumMat, 22, 12);
    airGrp.add(runner);
  });

  // Electronic Throttle Body + Rotating Brass Butterfly Plate!
  const tbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.11, 20), matAlum);
  tbBody.rotation.z = Math.PI / 2;
  tbBody.position.set(-0.65, 0.06, -0.05);
  state.throttlePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.006, 18), matBrass);
  state.throttlePlate.position.copy(tbBody.position);
  airGrp.add(tbBody, state.throttlePlate);

  // Anodized Fuel Rail + 4 Fuel Injectors + Atomized Fuel Spray Cones!
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.22, 14), matChrome);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, -0.01, 0.24);
  airGrp.add(rail);

  cylX.forEach(cx => {
    const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.085, 12), new THREE.MeshStandardMaterial({ color: isCVT ? 0x2563eb : 0xd97706, roughness: 0.3 }));
    inj.position.set(cx, -0.05, 0.26);
    inj.rotation.x = 0.38;
    const sprayMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, depthWrite: false });
    const spray = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 14), sprayMat);
    spray.position.set(cx, -0.11, 0.29);
    spray.rotation.x = 0.38 + Math.PI;
    airGrp.add(inj, spray);
    state.injectorCones.push(sprayMat);
  });

  // Cutaway Air Cleaner Box with 14 Real Filter Pleats + Intake Snorkel Duct
  const airBoxCase = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.36), new THREE.MeshPhysicalMaterial({
    color: 0x0f172a, transparent: true, opacity: 0.42, roughness: 0.4, depthWrite: false
  })), "air_box");
  airBoxCase.position.set(-0.92, 0.08, -0.22);
  airGrp.add(airBoxCase);

  state.airPleatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  for (let p = 0; p < 14; p++) {
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.12, 0.28), state.airPleatMat);
    pleat.position.set(-1.14 + p * 0.034, 0.08, -0.22);
    airGrp.add(pleat);
  }
  const intakeDuct = makePipe([[-0.70, 0.06, -0.05], [-0.76, 0.08, -0.18], [-0.85, 0.08, -0.22]], 0.052, matRubber, 16, 12);
  airGrp.add(intakeDuct);
  addPin(airGrp, new THREE.Vector3(-0.92, 0.24, -0.22), "Pleated Air & Cabin Filter", "air_box");

  // ==================== 7. TUBULAR EXHAUST HEADER (4-1 vs SKYACTIV 4-2-1) & CATALYTIC CONVERTER ====================
  const exhGrp = regGroup("exhaust", "Exhaust Header & Cat", new THREE.Vector3(-0.92, 0.42, 0.34), new THREE.Vector3(-0.32, 0.12, 0.88), "engine_block");
  const matStainless = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.82, roughness: 0.32 });

  if (isCVT) {
    // Compact Honda 4-into-1 Manifold + Close-Coupled Catalytic Converter
    cylX.forEach(cx => {
      const tube = makePipe([
        [cx, 0.14, -0.04],
        [cx * 0.72, 0.04, 0.14],
        [0, -0.16, 0.20]
      ], 0.036, matStainless, 22, 12);
      exhGrp.add(tube);
    });
  } else {
    // Signature Mazda SKYACTIV-G Long-Tube 4-2-1 Scavenging Exhaust Header! (Cyl 1+4 & Cyl 2+3 pair first!)
    const pairs = [
      [[cylX[0], 0.14, -0.04], [-0.42, 0.02, 0.22], [-0.14, -0.18, 0.28], [0, -0.34, 0.24]],
      [[cylX[3], 0.14, -0.04], [0.42, 0.02, 0.22], [-0.10, -0.18, 0.28], [0, -0.34, 0.24]],
      [[cylX[1], 0.14, -0.04], [-0.14, -0.02, 0.16], [0.12, -0.20, 0.20], [0, -0.34, 0.24]],
      [[cylX[2], 0.14, -0.04], [0.16, -0.02, 0.16], [0.12, -0.20, 0.20], [0, -0.34, 0.24]]
    ];
    pairs.forEach(pts => exhGrp.add(makePipe(pts, 0.035, matStainless, 28, 12)));
  }

  // Cutaway Catalytic Converter with glowing ceramic honeycomb substrate + O2 sensor
  const catY = isCVT ? -0.28 : -0.44;
  const catZ = isCVT ? 0.20 : 0.24;
  const catShell = makeLathe([[0.042, 0.14], [0.092, 0.08], [0.092, -0.08], [0.045, -0.14]], matChrome, { segments: 24, phiLength: Math.PI * 1.45 });
  catShell.position.set(0, catY, catZ);
  const honeycomb = new THREE.Mesh(
    new THREE.CylinderGeometry(0.084, 0.084, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.35, roughness: 0.9 })
  );
  honeycomb.position.set(0, catY, catZ);
  const o2Sensor = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.075, 10), matBrass);
  o2Sensor.rotation.x = Math.PI / 2;
  o2Sensor.position.set(0.04, catY + 0.11, catZ + 0.06);
  exhGrp.add(catShell, honeycomb, o2Sensor);

  // ==================== 8. FINNED OIL SUMP, INTERNAL PICKUP STRAINER & CUTAWAY SPIN-ON FILTER ====================
  const panGrp = regGroup("oil_pan", "Finned Oil Sump & Pickup", new THREE.Vector3(-0.92, -0.50, 0), new THREE.Vector3(-0.32, -0.46, 0), "oil_pan");
  const panShell = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.28, 0.58), new THREE.MeshPhysicalMaterial({
    color: 0x475569, metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0.38, depthWrite: false
  })), "oil_pan");
  panGrp.add(panShell);

  // Cooling fins on bottom of cast oil pan
  for (let f = -5; f <= 5; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.018, 0.014), matCastAlum);
    fin.position.set(0, -0.148, f * 0.046);
    panGrp.add(fin);
  }

  // Internal Oil Pump Pickup Tube + Submerged Mesh Strainer Bell!
  const pickupPipe = makePipe([[-0.55, 0.24, 0], [-0.45, 0.05, 0], [-0.12, -0.07, 0]], 0.022, matChrome, 18, 10);
  const strainerBell = makeLathe([[0, -0.11], [0.075, -0.11], [0.075, -0.08], [0.024, -0.05]], matBrass, { segments: 20 });
  strainerBell.position.set(-0.12, -0.01, 0);
  panGrp.add(pickupPipe, strainerBell);

  state.oilBathMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.84
  });
  const oilBath = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.52), state.oilBathMat);
  oilBath.position.y = -0.03;
  panGrp.add(oilBath);

  // 17 mm Hex Sump Drain Bolt + Crush Washer + Animated Drain Stream!
  state.drainPlugMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.042, 6), matBrass);
  state.drainPlugMesh.position.set(0.54, -0.155, 0.16);
  state.oilDrainStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.020, 0.65, 12),
    new THREE.MeshBasicMaterial({ color: 0x1c1917, transparent: true, opacity: 0.9 })
  );
  state.oilDrainStream.position.set(0.54, -0.48, 0.16);
  state.oilDrainStream.visible = false;

  // Animated Fresh Golden Oil Pouring Stream (above valve cover oil filler cap!)
  state.oilPourStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.012, 0.55, 12),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 })
  );
  state.oilPourStream.position.set(-1.40, 1.24, 0.14);
  state.oilPourStream.visible = false;
  ctx.root.add(state.oilPourStream);

  panGrp.add(state.drainPlugMesh, state.oilDrainStream);
  addPin(panGrp, new THREE.Vector3(-0.18, -0.16, 0.30), "Engine Oil Sump (0W-20)", "oil_pan");

  // Cutaway Fluted Spin-On Oil Filter (revealing internal pleated filter cartridge & red bypass valve!)
  const filterGrp = regGroup("oil_filter", "Spin-On Oil Filter", new THREE.Vector3(-0.44, -0.38, 0.36), new THREE.Vector3(-0.22, -0.44, 0.78), "oil_filter");
  const filterHolder = new THREE.Group();
  filterHolder.rotation.x = isCVT ? Math.PI / 3 : 0;

  const canColor = isCVT ? 0x1d4ed8 : 0x1e293b;
  const canShell = tagPickable(makeLathe([
    [0, -0.115], [0.082, -0.115], [0.092, -0.10], [0.092, 0.105], [0.084, 0.112]
  ], new THREE.MeshStandardMaterial({ color: canColor, metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }), {
    segments: 28, phiLength: Math.PI * 1.42 // 255-deg cutaway window!
  }), "oil_filter");

  // Internal 20-pleat star filter media + perforated steel center tube + spring bypass valve!
  state.oilPleatMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.75 });
  const starShape = new THREE.Shape();
  const nPleats = 20;
  for (let k = 0; k < nPleats * 2; k++) {
    const a = (k / (nPleats * 2)) * Math.PI * 2;
    const r = k % 2 === 0 ? 0.082 : 0.044;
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

  const centerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.18, 16), matChrome);
  // Bottom bypass valve disc (turns red & drops open when clogged!)
  state.oilBypassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.016, 14),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x000000 })
  );
  state.oilBypassMesh.position.y = -0.095;

  const baseGasket = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.011, 8, 24), matRubber);
  baseGasket.rotation.x = Math.PI / 2;
  baseGasket.position.y = 0.112;

  filterHolder.add(canShell, pleatCore, centerTube, state.oilBypassMesh, baseGasket);
  filterGrp.add(filterHolder);
  addPin(filterGrp, new THREE.Vector3(0, -0.14, 0.12), "Cutaway Spin-On Oil Filter", "oil_filter");

  // ==================== 9. SERPENTINE BELT, COPPER ALTERNATOR, AC COMPRESSOR & RADIATOR ====================
  const beltGrp = regGroup("belt_drive", "Serpentine Accessory Drive", new THREE.Vector3(-1.76, 0.05, 0), new THREE.Vector3(-1.16, 0, 0), "belt_drive");
  const pulleySpecs = [
    { y: -0.20, z: 0.00, r: 0.145, name: "Harmonic Crank Damper" },
    { y: 0.12,  z: 0.24, r: 0.085, name: "Water Pump" },
    { y: 0.34,  z: -0.16, r: 0.078, name: "Alternator" },
    { y: -0.18, z: -0.25, r: 0.105, name: "AC Compressor" },
    { y: 0.06,  z: -0.06, r: 0.052, name: "Auto Tensioner" }
  ];

  pulleySpecs.forEach((ps, idx) => {
    const p = tagPickable(makeLathe([
      [0.018, -0.032], [ps.r, -0.032], [ps.r, -0.024], [ps.r * 0.94, -0.018],
      [ps.r, -0.010], [ps.r * 0.94, 0.0], [ps.r, 0.010], [ps.r * 0.94, 0.018],
      [ps.r, 0.024], [ps.r, 0.032], [0.018, 0.032]
    ], idx === 0 ? matDarkSteel : matAlum, { segments: 26, axisX: true }), "belt_drive");
    p.position.set(0, ps.y, ps.z);
    beltGrp.add(p);
    state.beltPulleys.push(p);
  });

  // Vented Alternator Housing with visible internal Copper Stator Coils!
  const altGroup = new THREE.Group();
  altGroup.position.set(0.16, 0.34, -0.16);
  const altShell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.18, 20, 1, true), matCastAlum);
  altShell.rotation.z = Math.PI / 2;
  const copperCore = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.13, 18), matCopper);
  copperCore.rotation.z = Math.PI / 2;
  altGroup.add(altShell, copperCore);
  beltGrp.add(altGroup);

  // AC Compressor Body
  const acBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.21, 18), matCastAlum);
  acBody.rotation.z = Math.PI / 2;
  acBody.position.set(0.16, -0.18, -0.25);
  beltGrp.add(acBody);

  // Continuous Molded EPDM Serpentine Belt Wrapping All 5 Pulleys!
  const beltPts = [
    [0, -0.345, 0.00], [0, -0.20, 0.145], [0, 0.12, 0.325], [0, 0.205, 0.24],
    [0, 0.415, -0.16], [0, 0.34, -0.238], [0, -0.18, -0.355], [0, -0.285, -0.25],
    [0, 0.01, -0.06]
  ];
  const serpCurve = new THREE.CatmullRomCurve3(beltPts.map(p => new THREE.Vector3(...p)), true);
  const serpBelt = tagPickable(new THREE.Mesh(new THREE.TubeGeometry(serpCurve, 72, 0.019, 8, true), matRubber), "belt_drive");
  beltGrp.add(serpBelt);
  addPin(beltGrp, new THREE.Vector3(-0.06, -0.32, 0.32), "Serpentine Belt & Alternator", "belt_drive");

  // Multi-Fin Aluminum Radiator, Curved 7-Blade Fan, Coolant Tank & Molded Hoses!
  const radGrp = regGroup("radiator", "Radiator & Coolant Loop", new THREE.Vector3(-2.28, 0.08, 0), new THREE.Vector3(-1.72, 0, 0), "radiator");
  // Upper & lower radiator tanks + 22 thin aluminum fin louvers
  const topTank = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 1.18), matDarkSteel), "radiator");
  topTank.position.y = 0.41;
  const botTank = topTank.clone();
  botTank.position.y = -0.41;
  const radCap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12), matChrome);
  radCap.position.set(0, 0.46, -0.42);
  radGrp.add(topTank, botTank, radCap);

  for (let fn = -11; fn <= 11; fn++) {
    const finPlate = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.74, 0.014), matAlum);
    finPlate.position.z = fn * 0.048;
    radGrp.add(finPlate);
  }

  // Shrouded 7-Blade Curved Electric Cooling Fan
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.024, 10, 32), matDarkSteel);
  shroud.rotation.y = Math.PI / 2;
  shroud.position.set(0.075, 0, -0.10);
  state.radFan = new THREE.Group();
  state.radFan.position.set(0.08, 0, -0.10);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 16), matDarkSteel);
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

  // Translucent Coolant Overflow Reservoir + Molded Upper/Lower Rubber Coolant Hoses!
  state.coolantTankMat = new THREE.MeshPhysicalMaterial({
    color: isCVT ? 0x0284c7 : 0x16a34a, roughness: 0.15, transparent: true, opacity: 0.85
  });
  const resTank = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.36, 18), state.coolantTankMat), "radiator");
  resTank.position.set(0.14, 0.16, 0.50);
  const upperHose = makePipe([[0.05, 0.38, 0.36], [0.32, 0.44, 0.34], [0.62, 0.36, 0.18]], 0.032, matRubber, 20, 10);
  const lowerHose = makePipe([[0.05, -0.38, -0.34], [0.30, -0.34, -0.22], [0.54, -0.10, 0.18]], 0.032, matRubber, 20, 10);
  radGrp.add(resTank, upperHose, lowerHose);
  addPin(radGrp, new THREE.Vector3(0, 0.56, 0.42), isCVT ? "Multi-Fin Radiator (Type 2 Blue)" : "Multi-Fin Radiator (FL22 Green)", "radiator");

  return state;
}
