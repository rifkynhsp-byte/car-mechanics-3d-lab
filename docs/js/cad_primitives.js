/* High-Precision Procedural CAD Primitives for Automotive Cutaways (Three.js)
 * Involute external & internal ring gears, 3D helical coil springs, spun lathe profiles,
 * mandrel-bent tubular manifolds/hoses, and curved turbomachinery bladed rotors.
 */
import * as THREE from "three";

/* 1. Extruded Toothed Spur / Internal Ring Gear (aligned along X-axis by default) */
export function makeInvoluteGear({
  radius = 0.16,
  thickness = 0.08,
  teeth = 18,
  toothDepth = 0.026,
  boreRadius = 0.05,
  internal = false,
  cutawayArc = Math.PI * 2,
  material
}) {
  const fullCircle = cutawayArc >= Math.PI * 1.99;
  const shape = new THREE.Shape();
  const outerRimR = internal ? radius + toothDepth * 1.55 : radius;
  const pitchR = radius;
  const rootR = internal ? pitchR + toothDepth * 0.5 : pitchR - toothDepth * 0.55;
  const tipR = internal ? pitchR - toothDepth * 0.5 : pitchR + toothDepth * 0.45;

  if (!internal) {
    // External toothed gear profile
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.34;
      const a3 = a0 + step * 0.54;
      const a4 = a0 + step * 0.70;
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
  } else {
    // Internal Ring Gear (supports cutaway sector so inner planet gears are visible!)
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
      // Cutaway C-shaped internal ring gear!
      const arcPts = 48;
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
    bevelThickness: Math.min(0.004, thickness * 0.08),
    bevelSize: Math.min(0.003, toothDepth * 0.12),
    bevelSegments: 1,
    curveSegments: 24
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Rotate so gear rotational axis is along X
  geo.rotateY(Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/* 2. True 3D Helical Coil Spring (along Y-axis by default) */
export function makeHelicalSpring({
  radius = 0.045,
  wireRadius = 0.006,
  turns = 6.5,
  height = 0.14,
  radialSegments = 8,
  tubularSegments = 90,
  material
}) {
  const pts = [];
  const totalSteps = Math.max(40, Math.round(turns * 16));
  for (let i = 0; i <= totalSteps; i++) {
    const f = i / totalSteps;
    const ang = f * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, (f - 0.5) * height, Math.sin(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, wireRadius, radialSegments, false);
  return new THREE.Mesh(geo, material);
}

/* 3. Smooth Mandrel-Bent Tubular Pipe / Hose */
export function makePipe(pointsArr, radius, material, tubularSegments = 36, radialSegments = 14) {
  const vecs = pointsArr.map(p => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2])));
  const curve = new THREE.CatmullRomCurve3(vecs);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  return new THREE.Mesh(geo, material);
}

/* 4. Spun Lathe Profile (axis along Y by default; optional X alignment & cutaway phiLength) */
export function makeLathe(pts2d, material, { segments = 36, phiStart = 0, phiLength = Math.PI * 2, axisX = false } = {}) {
  const v2 = pts2d.map(p => new THREE.Vector2(p[0], p[1]));
  const geo = new THREE.LatheGeometry(v2, segments, phiStart, phiLength);
  if (axisX) geo.rotateZ(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/* 5. Curved Multi-Vane Turbomachinery Rotor (Torque Converter Impeller / Turbine / Stator) */
export function makeCurvedVaneRotor({
  outerR = 0.30,
  innerR = 0.12,
  depth = 0.085,
  vanes = 24,
  twistRad = 0.55,
  cutawayArc = Math.PI * 1.45,
  shellMat,
  vaneMat,
  flipX = false
}) {
  const grp = new THREE.Group();
  const dir = flipX ? -1 : 1;

  // Outer spun bowl cutaway
  const bowlPts = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = innerR + (outerR - innerR) * Math.sin(t * Math.PI * 0.5);
    const y = dir * depth * (1 - Math.cos(t * Math.PI * 0.5));
    bowlPts.push([r, y]);
  }
  const bowl = makeLathe(bowlPts, shellMat, { segments: 36, phiLength: cutawayArc, axisX: true });
  grp.add(bowl);

  // Inner core torus hub
  const corePts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const r = innerR * 1.15 + (outerR * 0.78 - innerR * 1.15) * t;
    const y = dir * depth * (0.35 + 0.35 * Math.sin(t * Math.PI));
    corePts.push([r, y]);
  }
  const core = makeLathe(corePts, shellMat, { segments: 28, phiLength: cutawayArc, axisX: true });
  grp.add(core);

  // Radial curved hydrofoil blades
  const vaneSpan = outerR - innerR * 1.04;
  const vaneGeo = new THREE.BoxGeometry(depth * 0.68, vaneSpan, 0.007);
  const maxVanes = Math.floor((cutawayArc / (Math.PI * 2)) * vanes);
  for (let v = 0; v < maxVanes; v++) {
    const a = (v / vanes) * Math.PI * 2 + 0.06;
    const blade = new THREE.Mesh(vaneGeo, vaneMat);
    const midR = innerR * 1.04 + vaneSpan * 0.5;
    blade.position.set(dir * depth * 0.44, Math.sin(a) * midR, Math.cos(a) * midR);
    // Align radially around X-axis and twist hydrofoil pitch
    blade.rotation.x = -a;
    blade.rotateY(dir * twistRad);
    grp.add(blade);
  }
  return grp;
}

/* 6. Interleaved Multi-Plate Wet Clutch Pack (Friction + Steel Discs) */
export function makeMultiPlateClutchPack({
  outerR = 0.255,
  innerR = 0.195,
  plates = 5,
  spacing = 0.014,
  cutawayArc = Math.PI * 1.55,
  steelMat,
  frictionMat
}) {
  const grp = new THREE.Group();
  const discs = [];
  for (let i = 0; i < plates; i++) {
    const isFriction = i % 2 === 1;
    const rOut = isFriction ? outerR * 0.98 : outerR * 1.02;
    const rIn = isFriction ? innerR * 0.96 : innerR * 1.02;
    const shape = new THREE.Shape();
    const segs = 36;
    for (let k = 0; k <= segs; k++) {
      const a = (k / segs) * cutawayArc;
      const x = Math.cos(a) * rOut, y = Math.sin(a) * rOut;
      if (k === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    }
    for (let k = segs; k >= 0; k--) {
      const a = (k / segs) * cutawayArc;
      shape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, isFriction ? frictionMat : steelMat);
    const baseX = (i - (plates - 1) * 0.5) * spacing;
    mesh.position.x = baseX;
    mesh.userData.baseX = baseX;
    grp.add(mesh);
    discs.push(mesh);
  }
  return { group: grp, discs };
}

/* 7. Ventilated / Drilled Brake Rotor + Sculpted Multi-Piston Caliper */
export function makeDetailedDiscBrake({
  radius = 0.31,
  thickness = 0.036,
  ventilated = true,
  caliperColor = 0xdc2626,
  metalMat,
  darkMat
}) {
  const rotorGrp = new THREE.Group(); // spins around Z-axis (wheel axle along Z)

  if (ventilated) {
    // Twin friction faces + internal radial cooling vanes!
    const faceGeo = new THREE.RingGeometry(radius * 0.44, radius, 40);
    const faceMat = metalMat;
    [-thickness * 0.42, thickness * 0.42].forEach(dz => {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness * 0.24, 40), faceMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.z = dz;
      rotorGrp.add(rim);
    });
    const vaneGeo = new THREE.BoxGeometry(radius * 0.46, 0.010, thickness * 0.58);
    for (let v = 0; v < 24; v++) {
      const a = (v / 24) * Math.PI * 2;
      const vn = new THREE.Mesh(vaneGeo, darkMat);
      vn.position.set(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72, 0);
      vn.rotation.z = a;
      rotorGrp.add(vn);
    }
  } else {
    const solid = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, thickness * 0.5, 36), metalMat);
    solid.rotation.x = Math.PI / 2;
    rotorGrp.add(solid);
  }

  // Center hat + 5 wheel lug studs
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius * 0.48, thickness * 1.45, 28), darkMat);
  hat.rotation.x = Math.PI / 2;
  rotorGrp.add(hat);
  for (let s = 0; s < 5; s++) {
    const a = (s / 5) * Math.PI * 2;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.065, 10), metalMat);
    stud.rotation.x = Math.PI / 2;
    stud.position.set(Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28, 0.02);
    rotorGrp.add(stud);
  }

  // Sculpted Curved Floating/Fixed Caliper + Inner/Outer Friction Pads (stationary!)
  const calGrp = new THREE.Group();
  const calMat = new THREE.MeshStandardMaterial({ color: caliperColor, metalness: 0.55, roughness: 0.32 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.85 });

  // Curved caliper bridge wrapping top-front sector of rotor
  const cShape = new THREE.Shape();
  const rIn = radius * 0.62, rOut = radius * 1.11;
  const aStart = -0.35, aEnd = 0.75;
  for (let i = 0; i <= 14; i++) {
    const a = aStart + (i / 14) * (aEnd - aStart);
    const x = Math.cos(a) * rOut, y = Math.sin(a) * rOut;
    if (i === 0) cShape.moveTo(x, y); else cShape.lineTo(x, y);
  }
  for (let i = 14; i >= 0; i--) {
    const a = aStart + (i / 14) * (aEnd - aStart);
    cShape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
  }
  cShape.closePath();
  const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: thickness * 2.35, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
  cGeo.translate(0, 0, -thickness * 1.175);
  const bridge = new THREE.Mesh(cGeo, calMat);
  calGrp.add(bridge);

  // Twin Piston Cylinder Bosses + Bleeder Nipple
  [-0.05, 0.28].forEach(ang => {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, thickness * 2.55, 16), calMat);
    boss.rotation.x = Math.PI / 2;
    boss.position.set(Math.cos(ang + 0.2) * radius * 0.86, Math.sin(ang + 0.2) * radius * 0.86, 0);
    calGrp.add(boss);
  });

  // Inner & Outer Brake Pads (squeeze inward when brake pedal pressed!)
  const padOuter = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.34, radius * 0.56, 0.016), padMat);
  padOuter.position.set(Math.cos(0.2) * radius * 0.82, Math.sin(0.2) * radius * 0.82, thickness * 0.62);
  padOuter.rotation.z = 0.2;
  const padInner = padOuter.clone();
  padInner.position.z = -thickness * 0.62;
  calGrp.add(padOuter, padInner);

  return { rotorGrp, calGrp, padOuter, padInner };
}
