/* PBR Studio IBL Environment, Procedural Micro-Detail Textures & Instanced CAD Fasteners
 * Gives machined billet aluminum, honed cross-hatch cylinder liners, radial-turned brake rotors,
 * sand-cast engine blocks, and hex flange bolts true metallic specular realism at zero network cost.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function applyStudioEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1.15;
  pmrem.dispose();
  return envTex;
}

/* 1. 45-Degree Honed Cylinder Liner Cross-Hatch Bump Texture */
export function makeHonedCylinderTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(220,220,220,0.32)";
  ctx.lineWidth = 1.1;
  for (let i = -256; i < 512; i += 9) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i + 256, 0); ctx.lineTo(i, 256); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/* 2. Sand-Cast Aluminum Micro-Grain Bump Texture */
export function makeCastGrainTexture() {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(128, 128);
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 105 + (seed % 50);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/* 3. Radial Lathe-Turned Brushed Metal Texture (Brake Rotors, Flywheel, CVT Cones) */
export function makeRadialBrushedTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, 256, 256);
  for (let r = 8; r < 126; r += 2.2) {
    ctx.strokeStyle = (Math.round(r) % 2 === 0) ? "rgba(235,235,235,0.28)" : "rgba(45,45,45,0.25)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

/* 4. Reusable Hex Flange Bolt Geometry (Flange Washer + 6-Sided Hex Head + Chamfer Top) */
let _hexBoltGeo = null;
export function getHexFlangeBoltGeo() {
  if (_hexBoltGeo) return _hexBoltGeo;
  // Merged single BufferGeometry: round washer base + hex prism head
  const hex = new THREE.CylinderGeometry(0.013, 0.013, 0.014, 6);
  hex.translate(0, 0.009, 0);
  const flange = new THREE.CylinderGeometry(0.0175, 0.0185, 0.004, 14);
  flange.translate(0, 0.002, 0);

  // Combine positions & normals cleanly
  const g1 = hex.toNonIndexed();
  const g2 = flange.toNonIndexed();
  const pos1 = g1.attributes.position.array, pos2 = g2.attributes.position.array;
  const nrm1 = g1.attributes.normal.array, nrm2 = g2.attributes.normal.array;
  const pos = new Float32Array(pos1.length + pos2.length);
  const nrm = new Float32Array(nrm1.length + nrm2.length);
  pos.set(pos1, 0); pos.set(pos2, pos1.length);
  nrm.set(nrm1, 0); nrm.set(nrm2, nrm1.length);

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  _hexBoltGeo = merged;
  return _hexBoltGeo;
}

/* Place an InstancedMesh batch of Hex Flange Bolts on any parent group in 1 draw call!
 * specs: Array of { pos: [x,y,z], dir?: [dx,dy,dz], scale?: number }
 */
export function addBoltBatch(parent, specs, material) {
  if (!specs || !specs.length) return null;
  const geo = getHexFlangeBoltGeo();
  const inst = new THREE.InstancedMesh(geo, material, specs.length);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const targetDir = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  specs.forEach((s, i) => {
    dummy.position.set(s.pos[0], s.pos[1], s.pos[2]);
    if (s.dir) {
      targetDir.set(s.dir[0], s.dir[1], s.dir[2]).normalize();
      quat.setFromUnitVectors(up, targetDir);
      dummy.quaternion.copy(quat);
    } else {
      dummy.quaternion.identity();
    }
    const sc = s.scale || 1.0;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });
  inst.instanceMatrix.needsUpdate = true;
  parent.add(inst);
  return inst;
}

/* Add crisp CAD technical edge lines to key machined housings (toggleable visibility) */
export function addCadEdges(mesh, edgeList, color = 0x38bdf8, opacity = 0.28) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 26);
  const lineMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const lines = new THREE.LineSegments(edgesGeo, lineMat);
  lines.visible = false; // Enabled in CAD Blueprint Edge mode!
  mesh.add(lines);
  if (edgeList) edgeList.push(lines);
  return lines;
}
