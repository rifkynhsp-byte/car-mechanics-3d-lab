/* Three.js High-Detail CAD Powertrain, 16V Engine, CVT/6AT, Suspension & 3D Service Animator */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildDetailedEngine } from "./js/build_engine.js";
import { buildTransAndChassis } from "./js/build_trans_chassis.js";

export class CarMechanics3D {
  constructor(canvas, labelsContainer, onPartSelect) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.onPartSelect = onPartSelect;

    this.vehicleId = "mobilio_2015";
    this.explodeTarget = 0;
    this.explodeCurrent = 0;
    this.showShell = true;
    this.selectedPartId = "transmission";

    // Live simulation telemetry
    this.engineRpm = 1400;
    this.outputRpm = 480;
    this.currentRatio = 1.65;
    this.activeGear = 1;
    this.isLockedUp = true;
    this.throttlePct = 35;
    this.brakePressure = 0;
    this.timeScale = 1.0;

    this.crankAngle = 0;
    this.chainPhase = 0;
    this.wearRatios = {};

    // Interactive 3D Maintenance Procedure Animation State
    this.serviceAnim = { active: false, type: null, step: 0, t: 0 };

    this.explodables = [];
    this.pins = [];
    this.pickables = [];
    this.eng = null;
    this.trn = null;

    this._initThree();
    this.buildVehicle("mobilio_2015");
    this._bindEvents();
    this._lastT = performance.now();
    this._animate();
  }

  _initThree() {
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;

    this.scene = new THREE.Scene();
    const w = this.canvas.clientWidth || 960;
    const h = this.canvas.clientHeight || 620;
    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.08, 120);
    this.camera.position.set(2.45, 2.25, 6.45);
    this.renderer.setSize(w, h, false);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0.18, 0.08, 0);
    this.controls.maxDistance = 16;
    this.controls.minDistance = 0.9;

    // Rich 4-point CAD Studio Lighting
    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.25));
    const key = new THREE.DirectionalLight(0xffffff, 2.35);
    key.position.set(5, 9, 7);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x60a5fa, 1.15);
    fill.position.set(-7, 4, -5);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfef3c7, 0.90);
    rim.position.set(2, -4, 6);
    this.scene.add(rim);

    const grid = new THREE.GridHelper(16, 32, 0x1e3a8a, 0x152033);
    grid.position.y = -1.35;
    this.scene.add(grid);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  buildVehicle(vehicleId) {
    this.vehicleId = vehicleId;
    const isCVT = vehicleId === "mobilio_2015";

    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.labelsContainer.innerHTML = "";
    this.explodables = [];
    this.pins = [];
    this.pickables = [];

    const ctx = {
      root: this.root,
      matAlum: new THREE.MeshStandardMaterial({ color: 0xdbe4ee, metalness: 0.78, roughness: 0.24 }),
      matCastAlum: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.68, roughness: 0.38 }),
      matDarkSteel: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.26 }),
      matChrome: new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.94, roughness: 0.12 }),
      matBrass: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.82, roughness: 0.22 }),
      matCopper: new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.86, roughness: 0.25 }),
      matRubber: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.06 }),
      matGlassBlock: new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8, metalness: 0.15, roughness: 0.14, transparent: true, opacity: 0.20, depthWrite: false
      }),
      regGroup: (name, label, basePos, explodeVec, partId) => {
        const g = new THREE.Group();
        g.position.copy(basePos);
        g.userData = { name, label, partId };
        this.root.add(g);
        this.explodables.push({ name, group: g, base: basePos.clone(), vec: explodeVec.clone(), partId, extraOffset: new THREE.Vector3() });
        return g;
      },
      tagPickable: (mesh, partId) => {
        mesh.userData.partId = partId;
        this.pickables.push(mesh);
        return mesh;
      },
      addPin: (group, localOffset, label, partId) => {
        const anchor = new THREE.Object3D();
        anchor.position.copy(localOffset);
        group.add(anchor);
        const el = document.createElement("div");
        el.className = "pin-label";
        el.textContent = label;
        el.dataset.part = partId;
        el.addEventListener("click", e => { e.stopPropagation(); this.selectPart(partId); });
        this.labelsContainer.appendChild(el);
        this.pins.push({ anchor, el, partId });
      }
    };

    this.eng = buildDetailedEngine(ctx, isCVT);
    this.trn = buildTransAndChassis(ctx, isCVT);
    if (this.trn.shellGroup) this.trn.shellGroup.visible = this.showShell;

    this.selectPart(this.selectedPartId, false);
    this.applyWearColors();
  }

  selectPart(partId, notify = true) {
    this.selectedPartId = partId;
    this.pins.forEach(p => p.el.classList.toggle("selected", p.partId === partId));
    if (notify && this.onPartSelect) this.onPartSelect(partId);
  }

  focusCamera(mode) {
    if (mode === "full") {
      this._tweenCam(new THREE.Vector3(2.45, 2.25, 6.45), new THREE.Vector3(0.18, 0.08, 0));
    } else if (mode === "engine") {
      this._tweenCam(new THREE.Vector3(-0.90, 0.65, 2.55), new THREE.Vector3(-0.92, 0.20, 0));
    } else if (mode === "valvetrain") {
      this._tweenCam(new THREE.Vector3(-1.35, 1.15, 1.85), new THREE.Vector3(-0.92, 0.65, 0));
    } else if (mode === "tc") {
      this._tweenCam(new THREE.Vector3(0.25, 0.42, 1.55), new THREE.Vector3(0.14, -0.10, 0));
    } else if (mode === "trans") {
      this._tweenCam(new THREE.Vector3(1.18, 0.72, 2.25), new THREE.Vector3(1.10, -0.06, 0));
    } else if (mode === "brakes") {
      this._tweenCam(new THREE.Vector3(2.35, 0.35, 2.55), new THREE.Vector3(1.65, -0.32, 0.85));
    }
  }

  _tweenCam(pos, target) {
    this.camera.position.copy(pos);
    this.controls.target.copy(target);
    this.controls.update();
  }

  setExplode(val01) {
    this.explodeTarget = Math.max(0, Math.min(1, val01));
  }

  setShellVisible(visible) {
    this.showShell = visible;
    if (this.trn && this.trn.shellGroup) this.trn.shellGroup.visible = visible;
  }

  setWearState(wearMap) {
    this.wearRatios = wearMap || {};
    this.applyWearColors();
  }

  /* Trigger Interactive Step-by-Step 3D Maintenance Procedure Animation! */
  setServiceProcedureStep(procType, stepIdx) {
    // Reset all service visual flags first
    this.explodables.forEach(e => e.extraOffset.set(0, 0, 0));
    if (this.eng) {
      if (this.eng.oilDrainStream) this.eng.oilDrainStream.visible = false;
      if (this.eng.oilPourStream) this.eng.oilPourStream.visible = false;
      if (this.eng.drainPlugMesh) this.eng.drainPlugMesh.position.y = -0.155;
      if (this.eng.oilCapMesh) this.eng.oilCapMesh.position.y = 0.27;
    }
    if (this.trn && this.trn.transDrainStream) this.trn.transDrainStream.visible = false;

    if (!procType || stepIdx === 0) {
      this.serviceAnim = { active: false, type: null, step: 0 };
      return;
    }
    this.serviceAnim = { active: true, type: procType, step: stepIdx };

    if (procType === "oil_service") {
      if (stepIdx <= 3) {
        this._tweenCam(new THREE.Vector3(-0.75, 0.14, 2.55), new THREE.Vector3(-0.92, -0.18, 0.10));
      } else {
        this.focusCamera("valvetrain");
      }
      if (stepIdx === 1) {
        // Step 1: Unscrew 17 mm drain bolt & stream dark dirty oil out!
        if (this.eng.drainPlugMesh) this.eng.drainPlugMesh.position.y = -0.28;
        if (this.eng.oilDrainStream) this.eng.oilDrainStream.visible = true;
      } else if (stepIdx === 2) {
        // Step 2: Spin off old clogged oil filter canister outward!
        const fg = this.explodables.find(e => e.name === "oil_filter");
        if (fg) fg.extraOffset.set(0, -0.28, 0.48);
      } else if (stepIdx === 3) {
        // Step 3: Torque new genuine spin-on oil filter & fresh crush washer
        if (this.eng.oilPleatMat) this.eng.oilPleatMat.color.setHex(0xfacc15);
        if (this.eng.oilBypassMesh) this.eng.oilBypassMesh.material.color.setHex(0x10b981);
      } else if (stepIdx === 4) {
        // Step 4: Open valve cover filler cap & pour golden 0W-20 oil in!
        if (this.eng.oilCapMesh) this.eng.oilCapMesh.position.y = 0.48;
        if (this.eng.oilPourStream) this.eng.oilPourStream.visible = true;
        if (this.eng.oilBathMat) this.eng.oilBathMat.color.setHex(0xf59e0b);
      }
    } else if (procType === "trans_service") {
      this.focusCamera("trans");
      if (stepIdx === 1 && this.trn.transDrainStream) {
        this.trn.transDrainStream.visible = true;
      } else if (stepIdx >= 3 && this.trn.transFluidMat) {
        this.trn.transFluidMat.color.setHex(this.vehicleId === "mobilio_2015" ? 0xe07a5f : 0x0ea5e9);
      }
    } else if (procType === "plug_service") {
      this.focusCamera("valvetrain");
      const pg = this.explodables.find(e => e.name === "plugs");
      if (pg && stepIdx <= 2) pg.extraOffset.set(0, 0.65, 0);
    }
  }

  applyWearColors() {
    if (!this.eng || !this.trn) return;
    const isCVT = this.vehicleId === "mobilio_2015";

    // 1. Engine oil bath darkens smoothly
    const wOil = Math.min(1.5, this.wearRatios.oil_pan || 0);
    const cFresh = new THREE.Color(0xf59e0b), cMid = new THREE.Color(0x78350f), cOld = new THREE.Color(0x141416);
    this.eng.oilBathMat.color.copy(wOil < 0.85 ? cFresh.lerp(cMid, wOil / 0.85) : cMid.lerp(cOld, Math.min(1, (wOil - 0.85) / 0.55)));

    // 2. Cutaway Spin-On Oil Filter pleats clog dark + Red Bypass Valve pops open when >=1.0!
    const wFilt = Math.min(1.5, this.wearRatios.oil_filter || 0);
    this.eng.oilPleatMat.color.copy(new THREE.Color(0xfacc15).lerp(new THREE.Color(0x1c1917), Math.min(1, wFilt * 0.85)));
    if (this.eng.oilBypassMesh) {
      const bypassOpen = wFilt >= 1.0;
      this.eng.oilBypassMesh.material.color.setHex(bypassOpen ? 0xef4444 : 0x10b981);
      this.eng.oilBypassMesh.material.emissive.setHex(bypassOpen ? 0xb91c1c : 0x000000);
      this.eng.oilBypassMesh.position.y = bypassOpen ? -0.068 : -0.095;
    }

    // 3. Transmission fluid (HCF-2 vs Blue ATF-FZ)
    const wTr = Math.min(1.5, this.wearRatios.transmission || 0);
    this.trn.transFluidMat.color.copy(new THREE.Color(isCVT ? 0xe07a5f : 0x0ea5e9).lerp(new THREE.Color(0x3b2a1e), Math.min(1, wTr * 0.78)));

    // 4. Air filter pleats
    const wAir = Math.min(1.4, this.wearRatios.air_box || 0);
    this.eng.airPleatMat.color.copy(new THREE.Color(0xf8fafc).lerp(new THREE.Color(0x3f3f46), Math.min(1, wAir * 0.82)));

    // 5. Callout Pin Badges
    this.pins.forEach(p => {
      const r = this.wearRatios[p.partId] || 0;
      p.el.classList.toggle("overdue", r >= 1.02);
      p.el.classList.toggle("due", r >= 0.82 && r < 1.02);
    });
  }

  _updateCVT(dt, wEngine) {
    const tr = this.trn;
    if (!tr.cvtPriGroup) return;

    const t = Math.max(0, Math.min(1, (2.526 - this.currentRatio) / (2.526 - 0.408)));
    const r1 = 0.105 + t * 0.125;
    const r2 = 0.235 - t * 0.125;

    // Sliding movable conical sheaves physically squeeze/open!
    tr.cvtPriMoveSheave.position.x = 0.095 - t * 0.068;
    tr.cvtSecMoveSheave.position.x = -0.030 - t * 0.068;

    const wPri = wEngine;
    const wSec = wPri / Math.max(0.38, this.currentRatio);
    tr.cvtPriGroup.rotation.x += wPri * dt;
    tr.cvtSecGroup.rotation.x += wSec * dt;
    if (tr.cvtCounterGear) tr.cvtCounterGear.rotation.x -= wSec * 0.62 * dt;

    // 96 Steel Push-Belt Elements + Dual Tension Bands tracking exact tangent loop!
    const y1 = 0.10, z1 = -0.22, y2 = -0.06, z2 = 0.24;
    tr.beltPhase = (tr.beltPhase + wPri * r1 * dt * 0.95) % 1;
    const arc1 = Math.PI * r1, arc2 = Math.PI * r2;
    const dC = Math.hypot(y2 - y1, z2 - z1);
    const perim = arc1 + dC + arc2 + dC;
    const baseA = Math.atan2(y2 - y1, z2 - z1);

    const bandPts = [];
    for (let i = 0; i < tr.cvtBeltSegments.length; i++) {
      const seg = tr.cvtBeltSegments[i];
      const s = ((seg.u + tr.beltPhase) % 1) * perim;
      let py, pz, tang;
      if (s < arc1) {
        const a = baseA + Math.PI / 2 + (s / arc1) * Math.PI;
        pz = z1 + Math.cos(a) * r1; py = y1 + Math.sin(a) * r1; tang = a + Math.PI / 2;
      } else if (s < arc1 + dC) {
        const f = (s - arc1) / dC;
        const nA = baseA - Math.PI / 2;
        pz = z1 + Math.cos(nA) * r1 + f * ((z2 + Math.cos(nA) * r2) - (z1 + Math.cos(nA) * r1));
        py = y1 + Math.sin(nA) * r1 + f * ((y2 + Math.sin(nA) * r2) - (y1 + Math.sin(nA) * r1));
        tang = baseA;
      } else if (s < arc1 + dC + arc2) {
        const a = baseA - Math.PI / 2 + ((s - arc1 - dC) / arc2) * Math.PI;
        pz = z2 + Math.cos(a) * r2; py = y2 + Math.sin(a) * r2; tang = a + Math.PI / 2;
      } else {
        const f = (s - arc1 - dC - arc2) / dC;
        const nA = baseA + Math.PI / 2;
        pz = z2 + Math.cos(nA) * r2 + f * ((z1 + Math.cos(nA) * r1) - (z2 + Math.cos(nA) * r2));
        py = y2 + Math.sin(nA) * r2 + f * ((y1 + Math.sin(nA) * r1) - (y2 + Math.sin(nA) * r2));
        tang = baseA + Math.PI;
      }
      seg.mesh.position.set(0, py, pz);
      seg.mesh.rotation.x = -tang;
      if (i % 4 === 0) bandPts.push(new THREE.Vector3(0.026, py, pz));
    }

    // Update maraging steel retaining band geometries sparingly if ratio moved
    if (this._lastCvtR1 === undefined || Math.abs(this._lastCvtR1 - r1) > 0.002) {
      this._lastCvtR1 = r1;
      const orderedPts = [];
      for (let k = 0; k < 28; k++) {
        const s = (k / 28) * perim;
        let py, pz;
        if (s < arc1) { const a = baseA + Math.PI / 2 + (s / arc1) * Math.PI; pz = z1 + Math.cos(a) * (r1 + 0.012); py = y1 + Math.sin(a) * (r1 + 0.012); }
        else if (s < arc1 + dC) { const f = (s - arc1) / dC; const nA = baseA - Math.PI / 2; pz = z1 + Math.cos(nA) * (r1 + 0.012) + f * ((z2 + Math.cos(nA) * (r2 + 0.012)) - (z1 + Math.cos(nA) * (r1 + 0.012))); py = y1 + Math.sin(nA) * (r1 + 0.012) + f * ((y2 + Math.sin(nA) * (r2 + 0.012)) - (y1 + Math.sin(nA) * (r1 + 0.012))); }
        else if (s < arc1 + dC + arc2) { const a = baseA - Math.PI / 2 + ((s - arc1 - dC) / arc2) * Math.PI; pz = z2 + Math.cos(a) * (r2 + 0.012); py = y2 + Math.sin(a) * (r2 + 0.012); }
        else { const f = (s - arc1 - dC - arc2) / dC; const nA = baseA + Math.PI / 2; pz = z2 + Math.cos(nA) * (r2 + 0.012) + f * ((z1 + Math.cos(nA) * (r1 + 0.012)) - (z2 + Math.cos(nA) * (r2 + 0.012))); py = y2 + Math.sin(nA) * (r2 + 0.012) + f * ((y1 + Math.sin(nA) * (r1 + 0.012)) - (y2 + Math.sin(nA) * (r2 + 0.012))); }
        orderedPts.push(new THREE.Vector3(0.025, py, pz));
      }
      const c1 = new THREE.CatmullRomCurve3(orderedPts, true);
      const c2 = new THREE.CatmullRomCurve3(orderedPts.map(p => new THREE.Vector3(-0.025, p.y, p.z)), true);
      tr.cvtBandTop.geometry.dispose();
      tr.cvtBandBot.geometry.dispose();
      tr.cvtBandTop.geometry = new THREE.TubeGeometry(c1, 56, 0.0055, 6, true);
      tr.cvtBandBot.geometry = new THREE.TubeGeometry(c2, 56, 0.0055, 6, true);
    }
  }

  _updateAT6(dt, wEngine) {
    const tr = this.trn;
    if (!tr.atSun1) return;
    const wOut = this.activeGear === 0 ? 0 : (wEngine / (this.activeGear < 0 ? -3.89 : Math.max(0.55, this.currentRatio)));

    tr.atSun1.rotation.x += wEngine * dt;
    tr.atSun2.rotation.x += wEngine * (this.activeGear >= 3 ? 0.8 : -0.5) * dt;
    tr.atCarrier1.rotation.x += wOut * 0.75 * dt;
    tr.atCarrier2.rotation.x += wOut * dt;
    tr.atRing1.rotation.x += (this.activeGear >= 4 ? wEngine * 0.6 : 0) * dt;
    tr.atRing2.rotation.x += wOut * dt;
    tr.planetMeshes.forEach(pg => { pg.rotation.x -= (wEngine - wOut) * 1.65 * dt; });

    const clutchMap = {
      "-1": [0, 0, 1, 0, 1],
      "0":  [0, 0, 0, 0, 0],
      "1":  [1, 0, 0, 0, 1],
      "2":  [1, 0, 0, 1, 0],
      "3":  [1, 0, 1, 0, 0],
      "4":  [1, 1, 0, 0, 0],
      "5":  [0, 1, 1, 0, 0],
      "6":  [0, 1, 0, 1, 0]
    };
    const mask = clutchMap[String(this.activeGear)] || [0, 0, 0, 0, 0];
    tr.clutchPacks.forEach((pk, idx) => {
      const on = mask[idx] === 1;
      pk.fMat.color.setHex(on ? 0x10b981 : 0x92400e);
      pk.fMat.emissive.setHex(on ? 0x059669 : 0x000000);
      pk.discs.forEach(d => { d.position.x = d.userData.baseX * (on ? 0.58 : 1.0); });
    });
    // Light up corresponding mechatronic shift solenoids!
    tr.solenoidMats.forEach((sm, idx) => {
      const sOn = mask[idx % 5] === 1;
      sm.emissive.setHex(sOn ? 0x10b981 : 0x000000);
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;

    // 1. Smooth Explode + 3D Service Extra Offset
    this.explodeCurrent += (this.explodeTarget - this.explodeCurrent) * Math.min(1, dt * 8);
    const tmpTarget = new THREE.Vector3();
    for (const item of this.explodables) {
      tmpTarget.copy(item.base).addScaledVector(item.vec, this.explodeCurrent).add(item.extraOffset);
      item.group.position.lerp(tmpTarget, Math.min(1, dt * 12));
    }

    // 2. Engine Crank, 16 Poppet Valves, Roller Timing Chain & Fuel/Spark Phasing
    const wEngine = (this.engineRpm / 60) * Math.PI * 2 * 0.08 * this.timeScale;
    this.crankAngle = (this.crankAngle + wEngine * dt) % (Math.PI * 4);
    if (this.eng) {
      this.eng.crankGroup.rotation.x = this.crankAngle;
      this.eng.camshafts.forEach(c => { c.rotation.x = this.crankAngle * 0.5; });
      this.eng.beltPulleys.forEach((p, idx) => { p.rotation.x = this.crankAngle * (idx === 0 ? 1 : 1.45); });
      if (this.eng.radFan) this.eng.radFan.rotation.x += dt * 10 * Math.max(0.2, this.timeScale);
      if (this.eng.throttlePlate) this.eng.throttlePlate.rotation.y = (this.throttlePct / 100) * 1.35;

      // Roller Timing Chain Links traveling along closed loop
      this.chainPhase = (this.chainPhase + (wEngine * 0.045 * dt)) % 1;
      if (this.eng.chainCurve) {
        for (const lk of this.eng.chainLinks) {
          const u = (lk.u + this.chainPhase + 1) % 1;
          const pt = this.eng.chainCurve.getPoint(u);
          const tan = this.eng.chainCurve.getTangent(u);
          lk.mesh.position.copy(pt);
          lk.mesh.rotation.x = -Math.atan2(tan.y, tan.z);
        }
      }

      // 4 Pistons + 4-Stroke Combustion Glow + Spark Arcs + Fuel Spray Cones
      for (let i = 0; i < this.eng.pistons.length; i++) {
        const p = this.eng.pistons[i];
        const theta = this.crankAngle + p.throwAng;
        const pinY = -0.15 + Math.cos(theta) * p.r;
        const pinZ = Math.sin(theta) * p.r;
        const dy = Math.sqrt(Math.max(0.01, p.L * p.L - pinZ * pinZ));
        const wristY = pinY + dy;
        p.piston.position.set(p.x, wristY, 0);
        p.rod.position.set(p.x, wristY - 0.022, 0);
        p.rod.rotation.x = Math.asin(pinZ / p.L);

        const cyclePos = (this.crankAngle + p.cycleOffset) % (Math.PI * 4);
        let sparkOn = false, sprayOp = 0;
        if (cyclePos < Math.PI) {
          // POWER
          const fade = 1 - cyclePos / Math.PI;
          p.linerMat.color.setHex(0xf97316);
          p.linerMat.emissive.setHex(0xea580c);
          p.linerMat.emissiveIntensity = 0.3 + fade * 0.95;
          sparkOn = cyclePos < 0.38;
        } else if (cyclePos < Math.PI * 2) {
          // EXHAUST
          p.linerMat.color.setHex(0x94a3b8);
          p.linerMat.emissive.setHex(0x475569);
          p.linerMat.emissiveIntensity = 0.22;
        } else if (cyclePos < Math.PI * 3) {
          // INTAKE
          p.linerMat.color.setHex(0x38bdf8);
          p.linerMat.emissive.setHex(0x0284c7);
          p.linerMat.emissiveIntensity = 0.48;
          sprayOp = Math.sin(((cyclePos - Math.PI * 2) / Math.PI) * Math.PI) * 0.48;
        } else {
          // COMPRESSION
          p.linerMat.color.setHex(0xfbbf24);
          p.linerMat.emissive.setHex(0xd97706);
          p.linerMat.emissiveIntensity = 0.48;
        }
        if (this.eng.sparkArcs[i]) this.eng.sparkArcs[i].visible = sparkOn;
        if (this.eng.injectorCones[i]) this.eng.injectorCones[i].opacity = sprayOp;
      }

      // 16 Poppet Valves Depressing Open & Compressing Their Helical Valve Springs!
      for (const v of this.eng.valves) {
        const cyclePos = (this.crankAngle + v.cycleOffset) % (Math.PI * 4);
        let lift = 0;
        if (v.isIntake && cyclePos >= Math.PI * 2 && cyclePos <= Math.PI * 3) {
          lift = Math.sin(((cyclePos - Math.PI * 2) / Math.PI) * Math.PI) * 0.036;
        } else if (!v.isIntake && cyclePos >= Math.PI && cyclePos <= Math.PI * 2) {
          lift = Math.sin(((cyclePos - Math.PI) / Math.PI) * Math.PI) * 0.036;
        }
        v.poppet.position.y = -lift;
        v.spring.scale.y = 1 - lift * 4.5;
        v.spring.position.y = 0.02 - lift * 0.45;
      }
    }

    // 3. Torque Converter Vanes, Hydrokinetic Fluid Vortex Particles & Lock-Up Damper
    if (this.trn && this.trn.tcImpeller) {
      const slipRatio = this.isLockedUp ? 1.0 : (this.activeGear === 0 ? 0.0 : 0.68);
      this.trn.tcImpeller.rotation.x += wEngine * dt;
      this.trn.tcTurbine.rotation.x += wEngine * slipRatio * dt;
      this.trn.tcStator.rotation.x += (this.isLockedUp ? wEngine : 0) * dt;
      this.trn.lockupGroup.position.x = this.isLockedUp ? -0.092 : -0.125;
      this.trn.lockupMat.color.setHex(this.isLockedUp ? 0x10b981 : 0x475569);
      this.trn.lockupMat.emissive.setHex(this.isLockedUp ? 0x059669 : 0x000000);

      // Swirl 72 fluid particles inside the torus vortex when fluid coupling; hide/calm when locked 1:1
      const vortexSpeed = this.isLockedUp ? 0.15 : 1.8;
      for (const pt of this.trn.tcParticles) {
        pt.vortexPhase = (pt.vortexPhase + dt * vortexSpeed * this.timeScale) % 1;
        pt.ringAng = (pt.ringAng + wEngine * 0.4 * dt) % (Math.PI * 1.45);
        const vAng = pt.vortexPhase * Math.PI * 2;
        const rMajor = 0.22 + Math.cos(vAng) * 0.085;
        const px = Math.sin(vAng) * 0.075;
        pt.mesh.position.set(px, Math.sin(pt.ringAng + 0.1) * rMajor, Math.cos(pt.ringAng + 0.1) * rMajor);
      }

      if (this.vehicleId === "mobilio_2015") this._updateCVT(dt, wEngine);
      else this._updateAT6(dt, wEngine);

      // 4. Differential, Wheels & Brake Clamping / Heat Glow
      const wWheel = (this.outputRpm / 60) * Math.PI * 2 * 0.055 * this.timeScale;
      this.trn.diffRotGroup.rotation.z -= wWheel * dt;
      const bNorm = this.brakePressure / 100;
      this.trn.rotorMats.forEach(m => {
        m.emissive.setHex(bNorm > 0.05 ? 0xea580c : 0x000000);
        m.emissiveIntensity = bNorm * 0.72;
      });
      this.trn.frontPads.forEach(fp => {
        fp.outer.position.z = fp.baseZ - bNorm * 0.008;
        fp.inner.position.z = -fp.baseZ + bNorm * 0.008;
      });
      if (this.trn.drumShoeL && this.trn.drumShoeR) {
        this.trn.drumShoeL.position.x = -bNorm * 0.014;
        this.trn.drumShoeR.position.x = bNorm * 0.014;
      }
    }

    this.controls.update();
    this._resizeIfNeeded();
    this.renderer.render(this.scene, this.camera);
    this._updatePinPositions();
  }

  _resizeIfNeeded() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w > 0 && h > 0 && (this.canvas.width !== Math.floor(w * this.renderer.getPixelRatio()) || this.canvas.height !== Math.floor(h * this.renderer.getPixelRatio()))) {
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
  }

  _updatePinPositions() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const v = new THREE.Vector3();
    for (const p of this.pins) {
      p.anchor.getWorldPosition(v);
      v.project(this.camera);
      if (v.z > 1 || v.z < -1) { p.el.style.display = "none"; continue; }
      p.el.style.display = "block";
      p.el.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
      p.el.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
    }
  }

  _bindEvents() {
    this.canvas.addEventListener("pointerdown", e => { this._downX = e.clientX; this._downY = e.clientY; });
    this.canvas.addEventListener("pointerup", e => {
      if (Math.hypot(e.clientX - this._downX, e.clientY - this._downY) > 6) return;
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const hits = this.raycaster.intersectObjects(this.pickables, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData.partId) obj = obj.parent;
        if (obj && obj.userData.partId) this.selectPart(obj.userData.partId);
      }
    });
  }
}
