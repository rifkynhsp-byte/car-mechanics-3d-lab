/* v3.0 EXTREME CAD Workstation 3D Engine (Three.js + PBR IBL + Instanced Kinematics + Solo Isolation) */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  applyStudioEnvironment, makeHonedCylinderTexture, makeCastGrainTexture, makeRadialBrushedTexture
} from "./js/pbr_materials.js";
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
    this.isolateMode = false;
    this.cadEdgeMode = false;
    this.showFluidFlow = false;
    this.showTorquePath = false;
    this.selectedPartId = "transmission";

    // Live simulation telemetry
    this.engineRpm = 1400;
    this.outputRpm = 480;
    this.currentRatio = 1.65;
    this.activeGear = 1;
    this.isLockedUp = true;
    this.throttlePct = 35;
    this.brakePressure = 0;
    this.steeringDeg = 0;
    this.suspensionBumpMm = 0;
    this.shiftRange = "D"; // "P" | "R" | "N" | "D"
    this.clutchPedalPct = 0; // 0% = Engaged, 100% = Disengaged (manual reference pod & wet start clutch test!)
    this.timeScale = 1.0;

    this.crankAngle = 0;
    this.chainPhase = 0;
    this.torquePulsePhase = 0;
    this.mountShakePhase = 0;
    this._prevSteerDeg = 0;
    this.wearRatios = {};

    this.serviceAnim = { active: false, type: null, step: 0 };

    this.explodables = [];
    this.pins = [];
    this.pickables = [];
    this.cadEdges = [];
    this.eng = null;
    this.trn = null;

    this._dummy = new THREE.Object3D();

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
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    applyStudioEnvironment(this.renderer, this.scene);

    // Procedural PBR micro-detail bump maps (cached once)
    this.texHoned = makeHonedCylinderTexture();
    this.texCast = makeCastGrainTexture();
    this.texBrushed = makeRadialBrushedTexture();

    const w = this.canvas.clientWidth || 960;
    const h = this.canvas.clientHeight || 600;
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 120);
    this.camera.position.set(2.45, 2.25, 6.45);
    this.renderer.setSize(w, h, false);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0.18, 0.08, 0);
    this.controls.maxDistance = 16;
    this.controls.minDistance = 0.42;

    // Studio Key + Rim Accent Lighting supplementing RoomEnvironment IBL
    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.65));
    const key = new THREE.DirectionalLight(0xffffff, 1.55);
    key.position.set(5, 9, 7);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x60a5fa, 0.75);
    fill.position.set(-7, 4, -5);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xfef3c7, 0.65);
    rim.position.set(2, -4, 6);
    this.scene.add(rim);

    const grid = new THREE.GridHelper(16, 40, 0x1e3a8a, 0x131d31);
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
    this._lastCvtR1 = undefined;

    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.labelsContainer.innerHTML = "";
    this.explodables = [];
    this.pins = [];
    this.pickables = [];
    this.cadEdges = [];

    this.matGlassBlock = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8, metalness: 0.18, roughness: 0.14, transparent: true, opacity: 0.19, depthWrite: false
    });

    const ctx = {
      root: this.root,
      cadEdges: this.cadEdges,
      matAlum: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.86, roughness: 0.20 }),
      matCastAlum: new THREE.MeshStandardMaterial({
        color: 0x94a3b8, metalness: 0.72, roughness: 0.36, bumpMap: this.texCast, bumpScale: 0.003
      }),
      matDarkSteel: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.24 }),
      matChrome: new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.97, roughness: 0.08 }),
      matBrass: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.18 }),
      matCopper: new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.90, roughness: 0.22 }),
      matRubber: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.06 }),
      matHonedSteel: new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8, metalness: 0.82, roughness: 0.22, bumpMap: this.texHoned, bumpScale: 0.004,
        transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false
      }),
      matBrushedSteel: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0, metalness: 0.92, roughness: 0.16, bumpMap: this.texBrushed, bumpScale: 0.003, side: THREE.DoubleSide
      }),
      matGlassBlock: this.matGlassBlock,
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
        this.pins.push({ anchor, el, partId, group });
      }
    };

    this.eng = buildDetailedEngine(ctx, isCVT);
    this.trn = buildTransAndChassis(ctx, isCVT);

    this.setShellVisible(this.showShell);
    this.setCadEdgeMode(this.cadEdgeMode);
    this.setFluidFlowVisible(this.showFluidFlow);
    this.setTorquePathVisible(this.showTorquePath);
    this.selectPart(this.selectedPartId, false);
    if (this.isolateMode) this._applyIsolation();
    this.applyWearColors();
  }

  selectPart(partId, notify = true) {
    this.selectedPartId = partId;
    this.pins.forEach(p => p.el.classList.toggle("selected", p.partId === partId));
    if (this.isolateMode) {
      this._applyIsolation();
      this.focusOnPart(partId);
    }
    if (notify && this.onPartSelect) this.onPartSelect(partId);
  }

  setIsolateMode(enabled) {
    this.isolateMode = !!enabled;
    this._applyIsolation();
    if (this.isolateMode) this.focusOnPart(this.selectedPartId);
    else this.focusCamera("full");
  }

  _applyIsolation() {
    for (const item of this.explodables) {
      item.group.visible = !this.isolateMode || item.partId === this.selectedPartId;
    }
    if (this.trn && this.trn.shellGroup) {
      this.trn.shellGroup.visible = !this.isolateMode && this.showShell;
    }
  }

  focusOnPart(partId) {
    const camForPart = {
      engine_block: "valvetrain",
      spark_plugs: "valvetrain",
      oil_pan: "filter",
      oil_filter: "filter",
      engine_mounts: "mounts",
      air_box: "engine",
      belt_drive: "engine",
      radiator: "engine",
      torque_converter: "tc",
      transmission: "trans",
      steering_sys: "steering",
      ball_joints: "balljoints",
      drivetrain_clutch: "driveclutch",
      brakes: "brakes"
    };
    this.focusCamera(camForPart[partId] || "full");
  }

  setCadEdgeMode(enabled) {
    this.cadEdgeMode = !!enabled;
    this.cadEdges.forEach(line => { line.visible = this.cadEdgeMode; });
    if (this.matGlassBlock) {
      this.matGlassBlock.opacity = this.cadEdgeMode ? 0.08 : 0.19;
    }
  }

  setFluidFlowVisible(enabled) {
    this.showFluidFlow = !!enabled;
    if (this.eng && this.eng.flowGroup) this.eng.flowGroup.visible = this.showFluidFlow;
  }

  setTorquePathVisible(enabled) {
    this.showTorquePath = !!enabled;
    if (this.trn && this.trn.torquePathGroup) this.trn.torquePathGroup.visible = this.showTorquePath;
  }

  focusCamera(mode) {
    if (mode === "full") {
      this._tweenCam(new THREE.Vector3(2.45, 2.25, 6.45), new THREE.Vector3(0.18, 0.08, 0));
    } else if (mode === "engine") {
      this._tweenCam(new THREE.Vector3(-0.88, 0.58, 2.35), new THREE.Vector3(-0.92, 0.16, 0));
    } else if (mode === "mounts") {
      this._tweenCam(new THREE.Vector3(-0.85, 0.18, 2.05), new THREE.Vector3(-0.62, -0.34, 0.35));
    } else if (mode === "valvetrain") {
      this._tweenCam(new THREE.Vector3(-1.32, 1.08, 1.55), new THREE.Vector3(-0.94, 0.68, 0));
    } else if (mode === "filter") {
      this._tweenCam(new THREE.Vector3(-0.55, -0.05, 1.65), new THREE.Vector3(-0.72, -0.38, 0.18));
    } else if (mode === "tc") {
      this._tweenCam(new THREE.Vector3(0.24, 0.34, 1.25), new THREE.Vector3(0.14, -0.11, 0));
    } else if (mode === "trans") {
      this._tweenCam(new THREE.Vector3(1.18, 0.65, 1.98), new THREE.Vector3(1.14, -0.06, 0));
    } else if (mode === "valvebody") {
      this._tweenCam(new THREE.Vector3(1.10, -0.02, 1.48), new THREE.Vector3(1.12, -0.25, 0.08));
    } else if (mode === "steering") {
      this._tweenCam(new THREE.Vector3(1.05, 0.72, 2.22), new THREE.Vector3(1.52, -0.02, 0.38));
    } else if (mode === "balljoints") {
      this._tweenCam(new THREE.Vector3(0.74, -0.04, 0.38), new THREE.Vector3(1.50, -0.46, 1.04));
    } else if (mode === "driveclutch") {
      this._tweenCam(new THREE.Vector3(2.72, 0.68, -2.28), new THREE.Vector3(2.02, -0.34, -0.22));
    } else if (mode === "brakes") {
      this._tweenCam(new THREE.Vector3(2.15, 0.24, 2.18), new THREE.Vector3(1.56, -0.34, 0.92));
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
    if (this.trn && this.trn.shellGroup) this.trn.shellGroup.visible = !this.isolateMode && visible;
  }

  setWearState(wearMap) {
    this.wearRatios = wearMap || {};
    this.applyWearColors();
  }

  setServiceProcedureStep(procType, stepIdx) {
    this.explodables.forEach(e => e.extraOffset.set(0, 0, 0));
    if (this.eng) {
      if (this.eng.oilDrainStream) this.eng.oilDrainStream.visible = false;
      if (this.eng.oilPourStream) this.eng.oilPourStream.visible = false;
      if (this.eng.drainPlugMesh) this.eng.drainPlugMesh.position.y = -0.155;
      if (this.eng.oilCapMesh) this.eng.oilCapMesh.position.y = 0.272;
    }
    if (this.trn && this.trn.transDrainStream) this.trn.transDrainStream.visible = false;

    if (!procType || stepIdx === 0) {
      this.serviceAnim = { active: false, type: null, step: 0 };
      return;
    }
    this.serviceAnim = { active: true, type: procType, step: stepIdx };

    if (procType === "oil_service") {
      if (stepIdx <= 3) {
        this._tweenCam(new THREE.Vector3(-0.72, 0.12, 2.35), new THREE.Vector3(-0.90, -0.20, 0.12));
      } else {
        this.focusCamera("valvetrain");
      }
      if (stepIdx === 1) {
        if (this.eng.drainPlugMesh) this.eng.drainPlugMesh.position.y = -0.28;
        if (this.eng.oilDrainStream) this.eng.oilDrainStream.visible = true;
      } else if (stepIdx === 2) {
        const fg = this.explodables.find(e => e.name === "oil_filter");
        if (fg) fg.extraOffset.set(0, -0.28, 0.48);
      } else if (stepIdx === 3) {
        if (this.eng.oilPleatMat) this.eng.oilPleatMat.color.setHex(0xfacc15);
        if (this.eng.oilBypassMesh) this.eng.oilBypassMesh.material.color.setHex(0x10b981);
      } else if (stepIdx === 4) {
        if (this.eng.oilCapMesh) this.eng.oilCapMesh.position.y = 0.48;
        if (this.eng.oilPourStream) this.eng.oilPourStream.visible = true;
        if (this.eng.oilBathMat) this.eng.oilBathMat.color.setHex(0xf59e0b);
      }
    } else if (procType === "trans_service") {
      this.focusCamera("valvebody");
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

    const wOil = Math.min(1.5, this.wearRatios.oil_pan || 0);
    const cFresh = new THREE.Color(0xf59e0b), cMid = new THREE.Color(0x78350f), cOld = new THREE.Color(0x141416);
    this.eng.oilBathMat.color.copy(wOil < 0.85 ? cFresh.lerp(cMid, wOil / 0.85) : cMid.lerp(cOld, Math.min(1, (wOil - 0.85) / 0.55)));

    const wFilt = Math.min(1.5, this.wearRatios.oil_filter || 0);
    this.eng.oilPleatMat.color.copy(new THREE.Color(0xfacc15).lerp(new THREE.Color(0x1c1917), Math.min(1, wFilt * 0.85)));
    if (this.eng.oilBypassMesh) {
      const bypassOpen = wFilt >= 1.0;
      this.eng.oilBypassMesh.material.color.setHex(bypassOpen ? 0xef4444 : 0x10b981);
      this.eng.oilBypassMesh.material.emissive.setHex(bypassOpen ? 0xb91c1c : 0x000000);
      this.eng.oilBypassMesh.position.y = bypassOpen ? -0.064 : -0.092;
    }

    const wTr = Math.min(1.5, this.wearRatios.transmission || 0);
    this.trn.transFluidMat.color.copy(new THREE.Color(isCVT ? 0xe07a5f : 0x0ea5e9).lerp(new THREE.Color(0x3b2a1e), Math.min(1, wTr * 0.78)));

    const wAir = Math.min(1.4, this.wearRatios.air_box || 0);
    this.eng.airPleatMat.color.copy(new THREE.Color(0xf8fafc).lerp(new THREE.Color(0x3f3f46), Math.min(1, wAir * 0.82)));

    // Hydraulic Engine Mount fluid & torn rubber crack ring!
    const wMount = Math.min(1.5, this.wearRatios.engine_mounts || 0);
    if (this.trn.hydMountFluidMat) {
      this.trn.hydMountFluidMat.color.copy(new THREE.Color(0x38bdf8).lerp(new THREE.Color(0x141210), Math.min(1, wMount * 0.88)));
    }
    if (this.trn.hydMountCrackRing) {
      this.trn.hydMountCrackRing.visible = wMount >= 0.98;
    }

    // Ball Joint MoS2 Grease degradation (bright golden -> dry dark rust brown when boot tears!)
    const wBall = Math.min(1.5, this.wearRatios.ball_joints || 0);
    if (this.trn.ballJointGreaseMat) {
      this.trn.ballJointGreaseMat.color.copy(new THREE.Color(0xfacc15).lerp(new THREE.Color(0x451a03), Math.min(1, wBall * 0.88)));
    }

    this.pins.forEach(p => {
      const r = this.wearRatios[p.partId] || 0;
      p.el.classList.toggle("overdue", r >= 1.02);
      p.el.classList.toggle("due", r >= 0.82 && r < 1.02);
    });
  }

  _updateCVT(dt, wEngine) {
    const tr = this.trn;
    if (!tr.cvtPriGroup || !tr.cvtBeltInst) return;

    const t = Math.max(0, Math.min(1, (2.526 - this.currentRatio) / (2.526 - 0.408)));
    const r1 = 0.105 + t * 0.125;
    const r2 = 0.235 - t * 0.125;

    // Sliding movable conical sheaves + expanding/contracting pressurized HCF-2 hydraulic chambers!
    tr.cvtPriMoveSheave.position.x = 0.095 - t * 0.068;
    tr.cvtSecMoveSheave.position.x = -0.030 - t * 0.068;
    if (tr.cvtPriOilChamber) {
      tr.cvtPriOilChamber.scale.y = 0.55 + t * 0.85;
      tr.cvtPriOilChamber.position.x = 0.165 - t * 0.034;
    }
    if (tr.cvtSecOilChamber) {
      tr.cvtSecOilChamber.scale.y = 1.40 - t * 0.85;
      tr.cvtSecOilChamber.position.x = -0.135 - t * 0.034;
    }

    // CVT DNR Forward Wet Multi-Plate Clutch vs Reverse Wet Brake engagement!
    const clutchEngageFactor = Math.max(0, 1 - this.clutchPedalPct / 75);
    const inFwd = this.shiftRange === "D" && clutchEngageFactor > 0.1;
    const inRev = this.shiftRange === "R" && clutchEngageFactor > 0.1;
    if (tr.cvtFwdClutch) {
      tr.cvtFwdClutch.fMat.color.setHex(inFwd ? 0x10b981 : 0x92400e);
      tr.cvtFwdClutch.fMat.emissive.setHex(inFwd ? 0x059669 : 0x000000);
      tr.cvtFwdClutch.discs.forEach(d => { d.position.x = d.userData.baseX * (inFwd ? 0.56 : 1.0); });
    }
    if (tr.cvtRevBrake) {
      tr.cvtRevBrake.fMat.color.setHex(inRev ? 0x10b981 : 0x92400e);
      tr.cvtRevBrake.fMat.emissive.setHex(inRev ? 0x059669 : 0x000000);
      tr.cvtRevBrake.discs.forEach(d => { d.position.x = d.userData.baseX * (inRev ? 0.56 : 1.0); });
    }

    const dirMult = inFwd ? clutchEngageFactor : (inRev ? -0.75 * clutchEngageFactor : 0);
    const wPri = wEngine * dirMult;
    const wSec = wPri / Math.max(0.38, this.currentRatio);
    tr.cvtPriGroup.rotation.x += wPri * dt;
    tr.cvtSecGroup.rotation.x += wSec * dt;
    if (tr.cvtCounterGear) tr.cvtCounterGear.rotation.x -= wSec * 0.62 * dt;

    // 220 Bosch Stamped Steel V-Belt Elements (InstancedMesh!) riding exact tangent loop!
    const y1 = 0.10, z1 = -0.22, y2 = -0.06, z2 = 0.24;
    tr.beltPhase = ((tr.beltPhase + wPri * r1 * dt * 0.95) % 1 + 1) % 1;
    const arc1 = Math.PI * r1, arc2 = Math.PI * r2;
    const dC = Math.hypot(y2 - y1, z2 - z1);
    const perim = arc1 + dC + arc2 + dC;
    const baseA = Math.atan2(y2 - y1, z2 - z1);

    const dummy = this._dummy;
    const N = tr.cvtBeltCount;
    for (let i = 0; i < N; i++) {
      const s = (((i / N) + tr.beltPhase) % 1) * perim;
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
        py = y2 + Math.sin(nA) * r1 + f * ((y1 + Math.sin(nA) * r1) - (y2 + Math.sin(nA) * r2));
        tang = baseA + Math.PI;
      }
      dummy.position.set(0, py, pz);
      dummy.rotation.set(-tang, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      tr.cvtBeltInst.setMatrixAt(i, dummy.matrix);
    }
    tr.cvtBeltInst.instanceMatrix.needsUpdate = true;

    // Dual 9-layer Maraging Steel Retaining Band Packs seated cleanly inside the T-head saddle slots!
    if (this._lastCvtR1 === undefined || Math.abs(this._lastCvtR1 - r1) > 0.002) {
      this._lastCvtR1 = r1;
      const orderedPts = [];
      for (let k = 0; k < 32; k++) {
        const s = (k / 32) * perim;
        let py, pz;
        const offR = 0.008;
        if (s < arc1) { const a = baseA + Math.PI / 2 + (s / arc1) * Math.PI; pz = z1 + Math.cos(a) * (r1 + offR); py = y1 + Math.sin(a) * (r1 + offR); }
        else if (s < arc1 + dC) { const f = (s - arc1) / dC; const nA = baseA - Math.PI / 2; pz = z1 + Math.cos(nA) * (r1 + offR) + f * ((z2 + Math.cos(nA) * (r2 + offR)) - (z1 + Math.cos(nA) * (r1 + offR))); py = y1 + Math.sin(nA) * (r1 + offR) + f * ((y2 + Math.sin(nA) * (r2 + offR)) - (y1 + Math.sin(nA) * (r1 + offR))); }
        else if (s < arc1 + dC + arc2) { const a = baseA - Math.PI / 2 + ((s - arc1 - dC) / arc2) * Math.PI; pz = z2 + Math.cos(a) * (r2 + offR); py = y2 + Math.sin(a) * (r2 + offR); }
        else { const f = (s - arc1 - dC - arc2) / dC; const nA = baseA + Math.PI / 2; pz = z2 + Math.cos(nA) * (r2 + offR) + f * ((z1 + Math.cos(nA) * (r1 + offR)) - (z2 + Math.cos(nA) * (r2 + offR))); py = y2 + Math.sin(nA) * (r2 + offR) + f * ((y1 + Math.sin(nA) * (r1 + offR)) - (y2 + Math.sin(nA) * (r2 + offR))); }
        orderedPts.push(new THREE.Vector3(0.019, py, pz));
      }
      const c1 = new THREE.CatmullRomCurve3(orderedPts, true);
      const c2 = new THREE.CatmullRomCurve3(orderedPts.map(p => new THREE.Vector3(-0.019, p.y, p.z)), true);
      tr.cvtBandTop.geometry.dispose();
      tr.cvtBandBot.geometry.dispose();
      tr.cvtBandTop.geometry = new THREE.TubeGeometry(c1, 64, 0.0046, 6, true);
      tr.cvtBandBot.geometry = new THREE.TubeGeometry(c2, 64, 0.0046, 6, true);
    }

    // Pulse CVT line/pulley pressure solenoids & worm-tracks
    tr.solenoidMats.forEach((sm, idx) => { sm.emissive.setHex(idx < 3 ? 0x059669 : 0x000000); });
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
    tr.planetMeshes.forEach((pg, idx) => {
      const dir = idx % 2 === 1 ? -1 : 1;
      pg.rotation.x -= dir * (wEngine - wOut) * 1.65 * dt;
    });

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
      pk.discs.forEach(d => { d.position.x = d.userData.baseX * (on ? 0.56 : 1.0); });
      if (pk.pistonMesh) pk.pistonMesh.position.x = on ? 0.014 : 0.0;
    });

    // Illuminate the exact CNC Worm-Track Hydraulic Channels & Shift Solenoids feeding active clutches!
    tr.hydraulicChannelMats.forEach((cm, idx) => {
      const on = mask[idx] === 1;
      cm.color.setHex(on ? 0x10b981 : 0x1e293b);
      cm.emissive.setHex(on ? 0x10b981 : 0x000000);
      cm.emissiveIntensity = on ? 0.85 : 0.0;
    });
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

    // 1. Smooth Explode + Service Offset
    this.explodeCurrent += (this.explodeTarget - this.explodeCurrent) * Math.min(1, dt * 8);
    const tmpTarget = new THREE.Vector3();
    for (const item of this.explodables) {
      tmpTarget.copy(item.base).addScaledVector(item.vec, this.explodeCurrent).add(item.extraOffset);
      item.group.position.lerp(tmpTarget, Math.min(1, dt * 12));
    }

    // 2. 16V Engine Kinematics: Crank, 64-Link Figure-8 Chain, Oil/Water Pumps, 16 Valves, i-VTEC Rockers & Flow Loops
    const wEngine = (this.engineRpm / 60) * Math.PI * 2 * 0.08 * this.timeScale;
    this.crankAngle = (this.crankAngle + wEngine * dt) % (Math.PI * 4);
    if (this.eng) {
      this.eng.crankGroup.rotation.x = this.crankAngle;
      this.eng.camshafts.forEach(c => { c.rotation.x = this.crankAngle * 0.5; });
      if (this.eng.oilPumpRotor) this.eng.oilPumpRotor.rotation.x = this.crankAngle * 1.15;
      if (this.eng.waterPumpImpeller) this.eng.waterPumpImpeller.rotation.x = this.crankAngle * 1.45;
      this.eng.beltPulleys.forEach((p, idx) => { p.rotation.x = this.crankAngle * (idx === 0 ? 1 : 1.45); });
      if (this.eng.radFan) this.eng.radFan.rotation.x += dt * 10 * Math.max(0.2, this.timeScale);
      if (this.eng.throttlePlate) this.eng.throttlePlate.rotation.y = (this.throttlePct / 100) * 1.35;

      // Honda i-VTEC High-Cam Locking Pin Solenoid Glow (>= 4,200 rpm)!
      const vtecActive = this.vehicleId === "mobilio_2015" && this.engineRpm >= 4200;
      if (this.eng.vtecSolenoidMat) {
        this.eng.vtecSolenoidMat.emissive.setHex(vtecActive ? 0x10b981 : 0x000000);
        this.eng.vtecSolenoidMat.emissiveIntensity = vtecActive ? 0.9 : 0.0;
      }

      // 64-Link Figure-8 Double-Plate Roller Timing Chain (InstancedMesh)
      this.chainPhase = (this.chainPhase + (wEngine * 0.045 * dt)) % 1;
      if (this.eng.chainCurve && this.eng.chainInst) {
        const dummy = this._dummy;
        const N = this.eng.chainCount;
        for (let i = 0; i < N; i++) {
          const u = ((i / N) + this.chainPhase + 1) % 1;
          const pt = this.eng.chainCurve.getPoint(u);
          const tan = this.eng.chainCurve.getTangent(u);
          dummy.position.copy(pt);
          dummy.rotation.set(-Math.atan2(tan.y, tan.z), 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          this.eng.chainInst.setMatrixAt(i, dummy.matrix);
        }
        this.eng.chainInst.instanceMatrix.needsUpdate = true;
      }

      // Animated Internal Oil & Coolant Flow Particles
      if (this.showFluidFlow) {
        for (const fp of this.eng.flowParticles) {
          fp.u = (fp.u + dt * fp.speed * Math.max(0.25, this.timeScale)) % 1;
          fp.mesh.position.copy(fp.curve.getPoint(fp.u));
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
          const fade = 1 - cyclePos / Math.PI;
          p.linerMat.color.setHex(0xf97316);
          p.linerMat.emissive.setHex(0xea580c);
          p.linerMat.emissiveIntensity = 0.3 + fade * 0.95;
          sparkOn = cyclePos < 0.38;
        } else if (cyclePos < Math.PI * 2) {
          p.linerMat.color.setHex(0x94a3b8);
          p.linerMat.emissive.setHex(0x475569);
          p.linerMat.emissiveIntensity = 0.22;
        } else if (cyclePos < Math.PI * 3) {
          p.linerMat.color.setHex(0x38bdf8);
          p.linerMat.emissive.setHex(0x0284c7);
          p.linerMat.emissiveIntensity = 0.48;
          sprayOp = Math.sin(((cyclePos - Math.PI * 2) / Math.PI) * Math.PI) * 0.52;
        } else {
          p.linerMat.color.setHex(0xfbbf24);
          p.linerMat.emissive.setHex(0xd97706);
          p.linerMat.emissiveIntensity = 0.48;
        }
        if (this.eng.sparkArcs[i]) this.eng.sparkArcs[i].visible = sparkOn;
        if (this.eng.injectorCones[i]) this.eng.injectorCones[i].opacity = sprayOp;
      }

      // 16 Poppet Valves + Helical Valve Springs + Articulated Roller-Finger Rocker Arms!
      const liftAmp = vtecActive ? 0.046 : 0.036;
      for (const v of this.eng.valves) {
        const cyclePos = (this.crankAngle + v.cycleOffset) % (Math.PI * 4);
        let lift = 0;
        if (v.isIntake && cyclePos >= Math.PI * 2 && cyclePos <= Math.PI * 3) {
          lift = Math.sin(((cyclePos - Math.PI * 2) / Math.PI) * Math.PI) * liftAmp;
        } else if (!v.isIntake && cyclePos >= Math.PI && cyclePos <= Math.PI * 2) {
          lift = Math.sin(((cyclePos - Math.PI) / Math.PI) * Math.PI) * 0.036;
        }
        v.poppet.position.y = -lift;
        v.spring.scale.y = 1 - lift * 4.5;
        v.spring.position.y = 0.022 - lift * 0.45;
        if (v.rockerPivot) {
          v.rockerPivot.rotation.x = (v.isIntake ? 1 : -1) * lift * 6.5;
        }
      }
    }

    // 3. 32-Vane Torque Converter, 108 Vortex Particles, 220-Link CVT / Ravigneaux 6AT, Steering Rack & Brakes
    if (this.trn && this.trn.tcImpeller) {
      const slipRatio = this.isLockedUp ? 1.0 : (this.activeGear === 0 ? 0.0 : 0.68);
      this.trn.tcImpeller.rotation.x += wEngine * dt;
      this.trn.tcTurbine.rotation.x += wEngine * slipRatio * dt;
      this.trn.tcStator.rotation.x += (this.isLockedUp ? wEngine : 0) * dt;
      this.trn.lockupGroup.position.x = this.isLockedUp ? -0.092 : -0.125;
      this.trn.lockupMat.color.setHex(this.isLockedUp ? 0x10b981 : 0x475569);
      this.trn.lockupMat.emissive.setHex(this.isLockedUp ? 0x059669 : 0x000000);

      const vortexSpeed = this.isLockedUp ? 0.14 : 1.85;
      for (const pt of this.trn.tcParticles) {
        pt.vortexPhase = (pt.vortexPhase + dt * vortexSpeed * this.timeScale) % 1;
        pt.ringAng = (pt.ringAng + wEngine * 0.4 * dt) % (Math.PI * 1.48);
        const vAng = pt.vortexPhase * Math.PI * 2;
        const rMajor = 0.22 + Math.cos(vAng) * 0.085;
        const px = Math.sin(vAng) * 0.075;
        pt.mesh.position.set(px, Math.sin(pt.ringAng + 0.08) * rMajor, Math.cos(pt.ringAng + 0.08) * rMajor);
      }

      if (this.vehicleId === "mobilio_2015") this._updateCVT(dt, wEngine);
      else this._updateAT6(dt, wEngine);

      // Parking Pawl Mechanical Lock (drops into 12T Parking Gear in "P", lifts clear in R/N/D!)
      if (this.trn.parkPawl) {
        const targetPawl = this.shiftRange === "P" ? -0.05 : -0.45;
        this.trn.parkPawl.rotation.x += (targetPawl - this.trn.parkPawl.rotation.x) * Math.min(1, dt * 14);
      }

      // Live Engine & Transaxle Mount Torque-Reaction Rocking + Worn Hydraulic Mount Cabin Shake!
      const wMount = Math.min(1.6, this.wearRatios.engine_mounts || 0);
      this.mountShakePhase += dt * (22 + this.engineRpm * 0.008) * this.timeScale;
      const driveSign = this.shiftRange === "D" ? 1 : (this.shiftRange === "R" ? -1.15 : 0);
      const complianceMult = 1 + Math.max(0, wMount - 0.5) * 2.6;
      const idleVibration = (wMount >= 0.85 ? Math.sin(this.mountShakePhase) * 0.008 * wMount : 0.0012 * Math.sin(this.mountShakePhase));
      const rockAngleX = ((this.throttlePct / 100) * 0.022 * driveSign * complianceMult) + idleVibration;
      const powertrainParts = new Set(["engine_block", "spark_plugs", "oil_pan", "oil_filter", "torque_converter", "transmission"]);
      for (const item of this.explodables) {
        if (powertrainParts.has(item.partId)) {
          item.group.rotation.x = rockAngleX;
        }
      }
      if (this.trn.hydMountRubber) {
        this.trn.hydMountRubber.scale.y = Math.max(0.72, 1 - rockAngleX * 3.2 - (wMount >= 1.0 ? 0.14 : 0));
      }
      if (this.trn.dogboneGroup) {
        this.trn.dogboneGroup.rotation.z = -rockAngleX * 1.8;
      }

      // Torque Power-Flow Traveling Energy Pulses
      if (this.showTorquePath && this.shiftRange !== "P" && this.shiftRange !== "N" && this.activeGear !== 0) {
        const pDir = (this.shiftRange === "R" || this.activeGear < 0) ? -0.40 : 0.55;
        this.torquePulsePhase = (this.torquePulsePhase + dt * pDir * Math.max(0.25, this.timeScale) + 1) % 1;
        for (const tp of this.trn.torquePulses) {
          const u = (tp.u + this.torquePulsePhase) % 1;
          tp.mesh.position.copy(tp.curve.getPoint(u));
        }
      }

      // Live Cockpit Steering Wheel (14.5:1), Brushless EPS Assist Motor, Worm Gear, Dual Cardan U-Joints & Toothed Rack!
      const steerRad = (this.steeringDeg * Math.PI) / 180;
      const dSteer = this.steeringDeg - this._prevSteerDeg;
      this._prevSteerDeg = this.steeringDeg;
      const rackShiftZ = Math.sin(steerRad) * 0.14;
      if (this.trn.steeringWheel) this.trn.steeringWheel.rotation.y = -steerRad * 14.5;
      if (this.trn.uJointUpper) this.trn.uJointUpper.rotation.y = -steerRad * 6.5;
      if (this.trn.uJointLower) this.trn.uJointLower.rotation.y = -steerRad * 6.5;
      if (this.trn.epsWormShaft && this.trn.epsMotorRotor) {
        const epsSpin = dSteer !== 0 ? dSteer * 0.55 : (Math.abs(this.steeringDeg) > 1 ? dt * 3.2 * Math.sign(this.steeringDeg) : 0);
        this.trn.epsWormShaft.rotation.y += epsSpin;
        this.trn.epsMotorRotor.rotation.z += epsSpin * 2.5;
      }
      if (this.trn.epsAssistGlowMat) {
        // Speed-sensitive EPS: strongest cyan electric assist at low parking speeds, firmer damping at highway speeds!
        const speedDamp = Math.max(0.22, 1 - (this.outputRpm / 1600));
        this.trn.epsAssistGlowMat.emissiveIntensity = 0.25 + (Math.abs(this.steeringDeg) / 28) * 1.1 * speedDamp;
      }
      if (this.trn.steeringRackBar) this.trn.steeringRackBar.position.z = rackShiftZ;
      if (this.trn.steeringPinion) this.trn.steeringPinion.rotation.x = steerRad * 4.2;
      if (this.trn.tieRodOuterL) this.trn.tieRodOuterL.position.z = -0.88 + rackShiftZ * 0.72;
      if (this.trn.tieRodOuterR) this.trn.tieRodOuterR.position.z = 0.88 + rackShiftZ * 0.72;

      // Live 2-Axis Suspension Bump (-35..+35 mm) + Cutaway Lower & Tie-Rod Ball Joint Swivel + Plunging Tripod CV!
      const bumpM = (this.suspensionBumpMm / 1000) * 2.4;
      if (this.trn.controlArmR) this.trn.controlArmR.rotation.x = -bumpM * 1.35;
      if (this.trn.controlArmL) this.trn.controlArmL.rotation.x = bumpM * 0.45;
      if (this.trn.coilSpringR) {
        this.trn.coilSpringR.scale.y = Math.max(0.68, 1 - bumpM * 1.75);
        this.trn.coilSpringR.position.y = 0.12 + bumpM * 0.35;
      }
      if (this.trn.lowerBallJointR) {
        this.trn.lowerBallJointR.studPivot.rotation.set(bumpM * 1.45, steerRad, 0);
      }
      if (this.trn.tieRodBallJointR) {
        this.trn.tieRodBallJointR.group.position.y = -0.04 + bumpM * 0.78;
        this.trn.tieRodBallJointR.group.position.z = 1.05 + rackShiftZ * 0.35;
        this.trn.tieRodBallJointR.studPivot.rotation.set(-bumpM * 1.25, steerRad, 0);
      }
      if (this.trn.swayLinkR) this.trn.swayLinkR.position.y = bumpM * 0.65;
      this.trn.steerPivots.forEach((sp, idx) => {
        sp.rotation.y = steerRad;
        sp.position.y = idx === 1 ? bumpM * 0.82 : -bumpM * 0.25;
      });
      if (this.trn.halfShaftR) {
        this.trn.halfShaftR.rotation.x = Math.PI / 2 - bumpM * 0.38;
        this.trn.halfShaftR.position.y = bumpM * 0.38;
        this.trn.halfShaftR.position.z = 0.74 - Math.abs(bumpM) * 0.18;
      }

      // Differential, Cornering Spider Gears, Dry Diaphragm Clutch Pod / CX-5 i-ACTIV AWD & Wheel Spin!
      const clutchFactor = Math.max(0, 1 - this.clutchPedalPct / 75);
      const gearSign = (this.shiftRange === "P" || this.shiftRange === "N" || this.activeGear === 0)
        ? 0
        : ((this.shiftRange === "R" || this.activeGear < 0) ? -1 : 1) * clutchFactor;
      const wWheel = (this.outputRpm / 60) * Math.PI * 2 * 0.055 * this.timeScale * gearSign;
      this.trn.diffRotGroup.rotation.z -= wWheel * dt;

      // Cornering Ackermann wheel-speed split -> spins the 4 brass bevel spider gears inside the open differential!
      const cornerDiff = (this.steeringDeg / 28) * 0.24;
      this.trn.wheelSpinGroups.forEach((wg, idx) => {
        const sideMult = idx === 0 ? (1 + cornerDiff) : (1 - cornerDiff);
        wg.rotation.z -= wWheel * sideMult * dt;
      });
      if (Math.abs(cornerDiff) > 0.01 && Math.abs(wWheel) > 0.001) {
        this.trn.spiderGears.forEach((sg, sIdx) => {
          sg.rotation.z += (sIdx % 2 === 0 ? 1 : -1) * wWheel * cornerDiff * 2.8 * dt;
        });
      }

      // Mobilio Cutaway Manual Diaphragm-Spring Clutch Reference Pod vs CX-5 i-ACTIV AWD Coupling!
      if (this.trn.manualClutchDisc && this.trn.manualPressurePlate && this.trn.manualThrowoutFork) {
        const diseng = (this.shiftRange === "N" || this.shiftRange === "P") ? 1.0 : Math.min(1, this.clutchPedalPct / 100);
        this.trn.manualThrowoutFork.position.x = 0.108 - diseng * 0.022;
        this.trn.manualPressurePlate.position.x = 0.046 + diseng * 0.012;
        this.trn.manualClutchDisc.rotation.x += wEngine * (1 - diseng) * dt;
      }
      if (this.trn.awdPropShaft && this.trn.awdRearWheelRing) {
        this.trn.awdPropShaft.rotation.x += wWheel * 2.4 * dt;
        this.trn.awdRearWheelRing.rotation.z -= wWheel * dt;
        const awdSplit = Math.min(1, (this.throttlePct / 100) * 0.7 + (Math.abs(this.steeringDeg) / 28) * 0.5);
        this.trn.awdRearClutchMats.forEach(m => { m.emissiveIntensity = Math.abs(wWheel) > 0.001 ? 0.2 + awdSplit * 0.85 : 0.05; });
      }

      const bNorm = this.brakePressure / 100;
      this.trn.rotorMats.forEach(m => {
        m.emissive.setHex(bNorm > 0.05 ? 0xea580c : 0x000000);
        m.emissiveIntensity = bNorm * 0.78;
      });
      this.trn.frontPads.forEach(fp => {
        fp.outer.position.z = fp.baseZ - bNorm * 0.008;
        fp.inner.position.z = -fp.baseZ + bNorm * 0.008;
      });
      if (this.trn.drumShoeL && this.trn.drumShoeR) {
        this.trn.drumShoeL.position.x = -bNorm * 0.015;
        this.trn.drumShoeR.position.x = bNorm * 0.015;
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
      if (p.group && !p.group.visible) { p.el.style.display = "none"; continue; }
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
      const visPickables = this.pickables.filter(m => {
        let cur = m;
        while (cur) { if (!cur.visible) return false; cur = cur.parent; }
        return true;
      });
      const hits = this.raycaster.intersectObjects(visPickables, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData.partId) obj = obj.parent;
        if (obj && obj.userData.partId) this.selectPart(obj.userData.partId);
      }
    });
  }
}
