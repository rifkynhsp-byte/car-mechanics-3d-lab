/* Extreme-Precision Procedural CAD Primitives for Automotive Cutaways (Three.js v3.0)
 * Involute external & internal ring gears with lightening holes, 3D helical coil springs,
 * cutaway ball bearings, Rzeppa 6-ball CV joints, figure-8 roller chain links,
 * Bosch stamped steel CVT push-belt elements, splined clutch drums, and cutaway hydraulic calipers.
 */
import * as THREE from "three";

/* Helper: Merge non-indexed BufferGeometries cleanly */
export function mergeBufferGeos(geos) {
  const nonIdx = geos.map(g => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  nonIdx.forEach(g => { totalVerts += g.attributes.position.count; });
  const pos = new Float32Array(totalVerts * 3);
  const nrm = new Float32Array(totalVerts * 3);
  let offset = 0;
  nonIdx.forEach(g => {
    const p = g.attributes.position.array;
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.normal.array;
    pos.set(p, offset);
    nrm.set(n, offset);
    offset += p.length;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  return out;
}

/* 1. Extruded Toothed Spur / Internal Ring Gear (aligned along X-axis by default) */
export function makeInvoluteGear({
  radius = 0.16,
  thickness = 0.08,
  teeth = 18,
  toothDepth = 0.026,
  boreRadius = 0.05,
  lighteningHoles = 0,
  internal = false,
  cutawayArc = Math.PI * 2,
  material
}) {
  const fullCircle = cutawayArc >= Math.PI * 1.99;
  const shape = new THREE.Shape();
  const outerRimR = internal ? radius + toothDepth * 1.65 : radius;
  const pitchR = radius;
  const rootR = internal ? pitchR + toothDepth * 0.52 : pitchR - toothDepth * 0.56;
  const tipR = internal ? pitchR - toothDepth * 0.50 : pitchR + toothDepth * 0.46;

  if (!internal) {
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.17;
      const a2 = a0 + step * 0.34;
      const a3 = a0 + step * 0.54;
      const a4 = a0 + step * 0.71;
      const p0 = [Math.cos(a0) * rootR, Math.sin(a0) * rootR];
      if (i === 0) shape.moveTo(p0[0], p0[1]);
      else shape.lineTo(p0[0], p0[1]);
      shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
      shape.lineTo(Math.cos(a2) * tipR, Math.sin(a2) * tipR);
      shape.lineTo(Math.cos(a3) * tipR, Math.sin(a3) * tipR);
      shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
    }
    shape.closePath();

    if (boreRadius > 0.004) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    // CNC Lightening Holes in gear web!
    if (lighteningHoles > 0 && rootR - boreRadius > 0.045) {
      const midR = (rootR + boreRadius) * 0.52;
      const hRad = Math.min((rootR - boreRadius) * 0.24, (Math.PI * midR) / (lighteningHoles * 1.8));
      for (let h = 0; h < lighteningHoles; h++) {
        const ha = (h / lighteningHoles) * Math.PI * 2;
        const lh = new THREE.Path();
        lh.absarc(Math.cos(ha) * midR, Math.sin(ha) * midR, hRad, 0, Math.PI * 2, true);
        shape.holes.push(lh);
      }
    }
  } else {
    const maxTeeth = Math.floor((cutawayArc / (Math.PI * 2)) * teeth);
    const step = (Math.PI * 2) / teeth;
    const endAng = maxTeeth * step;

    if (fullCircle) {
      shape.absarc(0, 0, outerRimR, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      for (let i = 0; i < teeth; i++) {
        const a0 = i * step;
        const a1 = a0 + step * 0.2;
        const a2 = a0 + step * 0.35;
        const a3 = a0 + step * 0.55;
        const a4 = a0 + step * 0.7;
        if (i === 0) hole.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        else hole.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
        hole.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
        hole.lineTo(Math.cos(a2) * tipR, Math.sin(a2) * tipR);
        hole.lineTo(Math.cos(a3) * tipR, Math.sin(a3) * tipR);
        hole.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
      }
      hole.closePath();
      shape.holes.push(hole);
    } else {
      const arcPts = 56;
      for (let k = 0; k <= arcPts; k++) {
        const a = (k / arcPts) * endAng;
        const x = Math.cos(a) * outerRimR, y = Math.sin(a) * outerRimR;
        if (k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
      }
      for (let i = maxTeeth - 1; i >= 0; i--) {
        const a0 = i * step;
        const a1 = a0 + step * 0.18;
        const a2 = a0 + step * 0.34;
        const a3 = a0 + step * 0.54;
        const a4 = a0 + step * 0.70;
        const a5 = (i + 1) * step;
        shape.lineTo(Math.cos(a5) * rootR, Math.sin(a5) * rootR);
        shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
        shape.lineTo(Math.cos(a3) * tipR, Math.sin(a3) * tipR);
        shape.lineTo(Math.cos(a2) * tipR, Math.sin(a2) * tipR);
        shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
        shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      }
      shape.closePath();
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.0045, thickness * 0.09),
    bevelSize: Math.min(0.0032, toothDepth * 0.14),
    bevelSegments: 2,
    curveSegments: 28
  });
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateY(Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/* 2. True 3D Helical Coil Spring with Closed Flat Ground Ends (along Y-axis) */
export function makeHelicalSpring({
  radius = 0.045,
  wireRadius = 0.006,
  turns = 6.5,
  height = 0.14,
  radialSegments = 8,
  tubularSegments = 96,
  material
}) {
  const pts = [];
  const totalSteps = Math.max(48, Math.round(turns * 18));
  for (let i = 0; i <= totalSteps; i++) {
    const f = i / totalSteps;
    // Closed end coils flatten near 0 and 1 like real ground automotive valve/strut springs!
    const easedY = f < 0.08 ? -0.5 * height + f * 0.25 * height
      : (f > 0.92 ? 0.5 * height - (1 - f) * 0.25 * height : (f - 0.5) * height);
    const ang = f * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, easedY, Math.sin(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, wireRadius, radialSegments, false);
  return new THREE.Mesh(geo, material);
}

/* 3. Smooth Mandrel-Bent Tubular Pipe / Hose */
export function makePipe(pointsArr, radius, material, tubularSegments = 40, radialSegments = 14) {
  const vecs = pointsArr.map(p => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2])));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  return new THREE.Mesh(geo, material);
}

/* 4. Spun Lathe Profile (axis along Y by default; optional X alignment & cutaway phiLength) */
export function makeLathe(pts2d, material, { segments = 40, phiStart = 0, phiLength = Math.PI * 2, axisX = false } = {}) {
  const v2 = pts2d.map(p => new THREE.Vector2(p[0], p[1]));
  const geo = new THREE.LatheGeometry(v2, segments, phiStart, phiLength);
  if (axisX) geo.rotateZ(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/* 5. Curved Multi-Vane Hydrofoil Rotor (32-Vane Torque Converter Impeller / Turbine) */
export function makeCurvedVaneRotor({
  outerR = 0.30,
  innerR = 0.11,
  depth = 0.088,
  vanes = 32,
  twistRad = 0.58,
  cutawayArc = Math.PI * 1.45,
  shellMat,
  vaneMat,
  hubMat,
  flipX = false
}) {
  const grp = new THREE.Group();
  const dir = flipX ? -1 : 1;

  const bowlPts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const r = innerR + (outerR - innerR) * Math.sin(t * Math.PI * 0.5);
    const y = dir * depth * (1 - Math.cos(t * Math.PI * 0.5));
    bowlPts.push([r, y]);
  }
  grp.add(makeLathe(bowlPts, shellMat, { segments: 42, phiLength: cutawayArc, axisX: true }));

  const corePts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = innerR * 1.16 + (outerR * 0.79 - innerR * 1.16) * t;
    const y = dir * depth * (0.34 + 0.36 * Math.sin(t * Math.PI));
    corePts.push([r, y]);
  }
  grp.add(makeLathe(corePts, shellMat, { segments: 32, phiLength: cutawayArc, axisX: true }));

  // Splined center drive hub + 8 rivet bosses!
  if (hubMat) {
    const hub = makeInvoluteGear({ radius: innerR * 0.85, thickness: 0.036, teeth: 14, toothDepth: 0.012, boreRadius: innerR * 0.45, material: hubMat });
    hub.position.x = dir * depth * 0.72;
    grp.add(hub);
  }

  // Curved 2-segment cambered hydrofoil blades!
  const vaneSpan = outerR - innerR * 1.04;
  const b1 = new THREE.BoxGeometry(depth * 0.38, vaneSpan * 0.96, 0.0055);
  b1.translate(-depth * 0.16, 0, 0);
  const b2 = new THREE.BoxGeometry(depth * 0.38, vaneSpan * 0.96, 0.0055);
  b2.rotateY(0.32 * dir);
  b2.translate(depth * 0.16, 0, 0.005 * dir);
  const camberedVaneGeo = mergeBufferGeos([b1, b2]);

  const maxVanes = Math.floor((cutawayArc / (Math.PI * 2)) * vanes);
  for (let v = 0; v < maxVanes; v++) {
    const a = (v / vanes) * Math.PI * 2 + 0.04;
    const blade = new THREE.Mesh(camberedVaneGeo, vaneMat);
    const midR = innerR * 1.04 + vaneSpan * 0.5;
    blade.position.set(dir * depth * 0.44, Math.sin(a) * midR, Math.cos(a) * midR);
    blade.rotation.x = -a;
    blade.rotateY(dir * twistRad);
    grp.add(blade);
  }
  return grp;
}

/* 6. Cutaway Precision Ball Bearing (Inner Race, Outer Race, Brass Cage & Polished Chrome Balls!) */
export function makeBallBearingCutaway({
  innerR = 0.048,
  outerR = 0.088,
  width = 0.026,
  balls = 14,
  cutawayArc = Math.PI * 1.55,
  axisZ = false,
  matRace,
  matBall,
  matCage
}) {
  const grp = new THREE.Group();
  const midR = (innerR + outerR) * 0.5;
  const ballR = (outerR - innerR) * 0.32;

  const outerRace = makeLathe([
    [outerR - 0.007, -width * 0.5], [outerR, -width * 0.5], [outerR, width * 0.5], [outerR - 0.007, width * 0.5]
  ], matRace, { segments: 32, phiLength: cutawayArc, axisX: !axisZ });
  const innerRace = makeLathe([
    [innerR, -width * 0.5], [innerR + 0.007, -width * 0.5], [innerR + 0.007, width * 0.5], [innerR, width * 0.5]
  ], matRace, { segments: 32, phiLength: Math.PI * 2, axisX: !axisZ });
  if (axisZ) { outerRace.rotation.x = Math.PI / 2; innerRace.rotation.x = Math.PI / 2; }
  grp.add(outerRace, innerRace);

  const bGeo = new THREE.SphereGeometry(ballR, 14, 12);
  const maxB = Math.floor((cutawayArc / (Math.PI * 2)) * balls);
  for (let i = 0; i < maxB; i++) {
    const a = (i / balls) * Math.PI * 2 + 0.1;
    const sp = new THREE.Mesh(bGeo, matBall);
    if (axisZ) sp.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
    else sp.position.set(0, Math.sin(a) * midR, Math.cos(a) * midR);
    grp.add(sp);
  }
  if (matCage) {
    const cage = new THREE.Mesh(new THREE.TorusGeometry(midR, ballR * 0.38, 6, 28, cutawayArc), matCage);
    if (!axisZ) cage.rotation.y = Math.PI / 2;
    grp.add(cage);
  }
  return grp;
}

/* 7. Cutaway Rzeppa 6-Ball Constant Velocity (CV) Joint + Cutaway Ribbed Boot (axis along Z) */
export function makeRzeppaCVJointCutaway({
  radius = 0.095,
  matOuter,
  matInner,
  matBall,
  matBoot
}) {
  const grp = new THREE.Group();
  // Outer forged CV bell housing (cutaway 230 deg so inner 6 chrome balls & star race show!)
  const bell = makeLathe([
    [0.032, -0.09], [radius, -0.05], [radius, 0.045], [radius * 0.86, 0.045], [radius * 0.82, -0.035], [0.032, -0.065]
  ], matOuter, { segments: 32, phiLength: Math.PI * 1.32 });
  bell.rotation.x = Math.PI / 2;
  grp.add(bell);

  // Inner 6-groove star race
  const star = makeInvoluteGear({ radius: radius * 0.50, thickness: 0.044, teeth: 6, toothDepth: 0.016, boreRadius: 0.026, material: matInner });
  star.rotation.y = Math.PI / 2;
  grp.add(star);

  // 6 Polished Chrome Torque-Transfer Steel Balls!
  const ballGeo = new THREE.SphereGeometry(radius * 0.19, 16, 14);
  const balls = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(ballGeo, matBall);
    b.position.set(Math.cos(a) * radius * 0.67, Math.sin(a) * radius * 0.67, 0);
    grp.add(b);
    balls.push(b);
  }

  // Cutaway 5-bellows accordion rubber CV boot behind the bell
  const boot = makeLathe([
    [0.034, -0.22], [0.055, -0.19], [0.044, -0.17], [0.068, -0.145], [0.054, -0.125],
    [0.082, -0.098], [0.068, -0.078], [radius * 0.98, -0.05], [radius * 0.98, -0.035]
  ], matBoot, { segments: 30, phiStart: 0.35, phiLength: Math.PI * 1.35 });
  boot.rotation.x = Math.PI / 2;
  grp.add(boot);

  return { group: grp, balls };
}

/* 8. Double-Plate Figure-8 Roller Timing Chain Link Geometry (for 64-link InstancedMesh) */
let _chainLinkGeo = null;
export function getFigure8ChainLinkGeo() {
  if (_chainLinkGeo) return _chainLinkGeo;
  // Two figure-8 side plates + two cylindrical rollers/pins
  const pShape = new THREE.Shape();
  const r = 0.0085, dx = 0.0095;
  pShape.absarc(-dx, 0, r, Math.PI * 0.35, Math.PI * 1.65, false);
  pShape.quadraticCurveTo(0, -r * 0.58, dx + Math.cos(Math.PI * 1.65) * r, Math.sin(Math.PI * 1.65) * r);
  pShape.absarc(dx, 0, r, -Math.PI * 0.35, Math.PI * 0.35, false);
  pShape.quadraticCurveTo(0, r * 0.58, -dx + Math.cos(Math.PI * 0.35) * r, Math.sin(Math.PI * 0.35) * r);

  const plateL = new THREE.ExtrudeGeometry(pShape, { depth: 0.0032, bevelEnabled: false, curveSegments: 10 });
  plateL.rotateY(Math.PI / 2);
  plateL.translate(-0.013, 0, 0);
  const plateR = plateL.clone();
  plateR.translate(0.023, 0, 0);

  const roller1 = new THREE.CylinderGeometry(0.0055, 0.0055, 0.028, 10);
  roller1.rotateZ(Math.PI / 2);
  roller1.translate(0, 0, -dx);
  const roller2 = roller1.clone();
  roller2.translate(0, 0, dx * 2);

  _chainLinkGeo = mergeBufferGeos([plateL, plateR, roller1, roller2]);
  return _chainLinkGeo;
}

/* 9. Authentic Bosch / Honda CVT Stamped Steel V-Belt Element Geometry (for 220-link InstancedMesh) */
let _cvtElemGeo = null;
export function getBoschPushBeltElementGeo() {
  if (_cvtElemGeo) return _cvtElemGeo;
  // Trapezoidal 11-deg V-flank body + dual maraging band saddle slots + T-head crown & nose dimple
  const s = new THREE.Shape();
  // X in 2D shape = lateral pulley axial width; Y = radial belt height
  s.moveTo(-0.024, -0.014);
  s.lineTo(0.024, -0.014);
  s.lineTo(0.032, 0.004);   // Right 11-deg conical pulley contact flank
  s.lineTo(0.011, 0.004);   // Right band saddle slot floor
  s.lineTo(0.011, 0.013);   // Center T-pillar neck
  s.lineTo(0.027, 0.013);   // Right T-ear retainer
  s.lineTo(0.023, 0.020);
  s.lineTo(-0.023, 0.020);
  s.lineTo(-0.027, 0.013);  // Left T-ear retainer
  s.lineTo(-0.011, 0.013);
  s.lineTo(-0.011, 0.004);  // Left band saddle slot floor
  s.lineTo(-0.032, 0.004);  // Left 11-deg conical pulley contact flank
  s.closePath();

  const body = new THREE.ExtrudeGeometry(s, { depth: 0.0042, bevelEnabled: false });
  body.translate(0, 0, -0.0021);
  // Locating nose pin on front face
  const dimple = new THREE.SphereGeometry(0.0032, 8, 6);
  dimple.translate(0, 0.016, 0.0025);
  _cvtElemGeo = mergeBufferGeos([body, dimple]);
  return _cvtElemGeo;
}

/* 10. Interleaved Multi-Plate Wet Clutch Pack + Optional Splined Cutaway Drum & Apply Piston */
export function makeMultiPlateClutchPack({
  outerR = 0.255,
  innerR = 0.195,
  plates = 6,
  spacing = 0.013,
  cutawayArc = Math.PI * 1.50,
  withDrum = true,
  steelMat,
  frictionMat,
  drumMat
}) {
  const grp = new THREE.Group();
  const discs = [];
  const packWidth = plates * spacing + 0.024;

  // Cutaway Splined Aluminum Clutch Drum Housing + Hydraulic Apply Piston!
  let pistonMesh = null;
  if (withDrum && drumMat) {
    const dR = outerR * 1.07;
    const drum = makeLathe([
      [innerR * 0.72, -packWidth * 0.58],
      [dR, -packWidth * 0.58],
      [dR, packWidth * 0.56],
      [dR - 0.010, packWidth * 0.56],
      [dR - 0.010, -packWidth * 0.50],
      [innerR * 0.72, -packWidth * 0.50]
    ], drumMat, { segments: 36, phiLength: cutawayArc, axisX: true });
    grp.add(drum);

    // Axial spline ribs along inner wall of clutch drum
    const splineCount = Math.floor((cutawayArc / (Math.PI * 2)) * 18);
    const spGeo = new THREE.BoxGeometry(packWidth * 0.96, 0.008, 0.010);
    for (let s = 0; s < splineCount; s++) {
      const a = (s / 18) * Math.PI * 2 + 0.05;
      const rib = new THREE.Mesh(spGeo, drumMat);
      rib.position.set(0, Math.sin(a) * (dR - 0.011), Math.cos(a) * (dR - 0.011));
      rib.rotation.x = -a;
      grp.add(rib);
    }

    // Hydraulic Apply Piston Ring inside drum rear wall
    pistonMesh = makeLathe([
      [innerR * 0.92, -packWidth * 0.48],
      [outerR * 0.99, -packWidth * 0.48],
      [outerR * 0.99, -packWidth * 0.36],
      [innerR * 0.92, -packWidth * 0.36]
    ], steelMat, { segments: 32, phiLength: cutawayArc, axisX: true });
    grp.add(pistonMesh);
  }

  for (let i = 0; i < plates; i++) {
    const isFriction = i % 2 === 1;
    const rOut = isFriction ? outerR * 0.98 : outerR * 1.03;
    const rIn = isFriction ? innerR * 0.95 : innerR * 1.02;
    const shape = new THREE.Shape();
    const segs = 36;
    for (let k = 0; k <= segs; k++) {
      const a = (k / segs) * cutawayArc;
      // Add outer spline tabs on steel plates!
      const tab = (!isFriction && k % 3 === 0) ? 0.008 : 0;
      const x = Math.cos(a) * (rOut + tab), y = Math.sin(a) * (rOut + tab);
      if (k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    for (let k = segs; k >= 0; k--) {
      const a = (k / segs) * cutawayArc;
      const tabIn = (isFriction && k % 3 === 0) ? -0.007 : 0;
      shape.lineTo(Math.cos(a) * (rIn + tabIn), Math.sin(a) * (rIn + tabIn));
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.0055, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, isFriction ? frictionMat : steelMat);
    const baseX = (i - (plates - 1) * 0.5) * spacing;
    mesh.position.x = baseX;
    mesh.userData.baseX = baseX;
    grp.add(mesh);
    discs.push(mesh);
  }
  return { group: grp, discs, pistonMesh };
}

/* 11. 32-Vane Cross-Drilled Ventilated Rotor + Cutaway Twin-Piston Hydraulic Caliper */
export function makeDetailedDiscBrake({
  radius = 0.31,
  thickness = 0.036,
  ventilated = true,
  caliperColor = 0xdc2626,
  metalMat,
  darkMat,
  chromeMat
}) {
  const rotorGrp = new THREE.Group();
  const cChrome = chromeMat || metalMat;

  if (ventilated) {
    [-thickness * 0.42, thickness * 0.42].forEach(dz => {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness * 0.24, 48), metalMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.z = dz;
      rotorGrp.add(rim);
    });
    // 32 internal radial cooling vanes
    const vaneGeo = new THREE.BoxGeometry(radius * 0.46, 0.0085, thickness * 0.60);
    for (let v = 0; v < 32; v++) {
      const a = (v / 32) * Math.PI * 2;
      const vn = new THREE.Mesh(vaneGeo, darkMat);
      vn.position.set(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72, 0);
      vn.rotation.z = a;
      rotorGrp.add(vn);
    }
    // Cross-drilled cooling & degassing slots (10 spiral pairs)
    const slotGeo = new THREE.CylinderGeometry(0.0065, 0.0065, thickness * 0.96, 8);
    slotGeo.rotateX(Math.PI / 2);
    for (let d = 0; d < 12; d++) {
      const a = (d / 12) * Math.PI * 2;
      [0.64, 0.80, 0.91].forEach((rf, ri) => {
        const hole = new THREE.Mesh(slotGeo, darkMat);
        hole.position.set(Math.cos(a + ri * 0.06) * radius * rf, Math.sin(a + ri * 0.06) * radius * rf, 0);
        rotorGrp.add(hole);
      });
    }
  } else {
    const solid = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, thickness * 0.5, 42), metalMat);
    solid.rotation.x = Math.PI / 2;
    rotorGrp.add(solid);
  }

  // Center rotor hat + 5 wheel studs + chrome lug nuts
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.48, thickness * 1.48, 32), darkMat);
  hat.rotation.x = Math.PI / 2;
  rotorGrp.add(hat);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.072, 6), cChrome);
    stud.rotation.x = Math.PI / 2;
    stud.position.set(Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28, 0.022);
    rotorGrp.add(stud);
  }

  // Cutaway Twin-Piston Hydraulic Caliper + Exposed Chrome Pistons + Bleeder + Flexible Brake Hose!
  const calGrp = new THREE.Group();
  const calMat = new THREE.MeshStandardMaterial({ color: caliperColor, metalness: 0.62, roughness: 0.28 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.86 });
  const fluidMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, transparent: true, opacity: 0.78, roughness: 0.1 });

  const cShape = new THREE.Shape();
  const rIn = radius * 0.62, rOut = radius * 1.12;
  const aStart = -0.36, aEnd = 0.78;
  for (let i = 0; i <= 16; i++) {
    const a = aStart + (i / 16) * (aEnd - aStart);
    const x = Math.cos(a) * rOut, y = Math.sin(a) * rOut;
    if (i === 0) cShape.moveTo(x, y); else cShape.lineTo(x, y);
  }
  for (let i = 16; i >= 0; i--) {
    const a = aStart + (i / 16) * (aEnd - aStart);
    cShape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
  }
  cShape.closePath();
  const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: thickness * 2.25, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
  cGeo.translate(0, 0, -thickness * 1.125);
  calGrp.add(new THREE.Mesh(cGeo, calMat));

  // Cutaway Twin Hydraulic Cylinders showing Chrome Pistons & DOT4 Brake Fluid Chamber!
  [-0.04, 0.30].forEach(ang => {
    const bx = Math.cos(ang + 0.2) * radius * 0.86;
    const by = Math.sin(ang + 0.2) * radius * 0.86;
    // Cutaway cylinder sleeve
    const sleeve = makeLathe([[0.032, -0.025], [0.040, -0.025], [0.040, 0.038], [0.032, 0.038]], calMat, { segments: 22, phiStart: 0.4, phiLength: Math.PI * 1.35 });
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(bx, by, thickness * 0.75);
    // Chrome hydraulic caliper piston
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.042, 22), cChrome);
    piston.rotation.x = Math.PI / 2;
    piston.position.set(bx, by, thickness * 0.68);
    // Pressurized DOT4 fluid pocket behind piston
    const dotFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.024, 18), fluidMat);
    dotFluid.rotation.x = Math.PI / 2;
    dotFluid.position.set(bx, by, thickness * 1.02);
    calGrp.add(sleeve, piston, dotFluid);
  });

  // Brass Bleeder Nipple + Flexible Braided Brake Hose
  const bleeder = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.035, 6), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 }));
  bleeder.position.set(Math.cos(0.75) * radius * 1.06, Math.sin(0.75) * radius * 1.06, thickness * 0.65);
  bleeder.rotation.z = -0.5;
  const brakeHose = makePipe([
    [Math.cos(0.35) * radius * 1.02, Math.sin(0.35) * radius * 1.02, -thickness * 1.05],
    [radius * 0.65, radius * 0.85, -0.18],
    [radius * 0.20, radius * 1.10, -0.34]
  ], 0.010, darkMat, 22, 8);
  calGrp.add(bleeder, brakeHose);

  // Inner & Outer Brake Pads + Steel Backing Plates + Acoustic Wear Squealer Tab
  const makePadUnit = zSign => {
    const u = new THREE.Group();
    const friction = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.34, radius * 0.56, 0.015), padMat);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.37, radius * 0.62, 0.0055), darkMat);
    backing.position.z = zSign * 0.010;
    const squealer = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.016), cChrome);
    squealer.position.set(0, radius * 0.29, -zSign * 0.003);
    u.add(friction, backing, squealer);
    u.position.set(Math.cos(0.2) * radius * 0.82, Math.sin(0.2) * radius * 0.82, zSign * thickness * 0.62);
    u.rotation.z = 0.2;
    return u;
  };
  const padOuter = makePadUnit(1);
  const padInner = makePadUnit(-1);
  calGrp.add(padOuter, padInner);

  return { rotorGrp, calGrp, padOuter, padInner };
}
