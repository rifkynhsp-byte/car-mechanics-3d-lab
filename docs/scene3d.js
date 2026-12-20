/* Three.js Articulated 3D Powertrain, CVT vs 6-Speed AT & Maintenance X-Ray Engine
 * Zero external binary GLB assets required — instant procedural PBR metallic CAD meshes.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class CarMechanics3D {
  constructor(canvas, labelsContainer, onPartSelect) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.onPartSelect = onPartSelect;

    this.vehicleId = "mobilio_2015";
    this.explodeTarget = 0;
    this.explodeCurrent = 0;
    this.showShell = true;
    this.xrayMaintenance = false;
    this.selectedPartId = "transmission";

    // Live simulation state
    this.engineRpm = 1200;
    this.outputRpm = 450;
    this.currentRatio = 2.2;
    this.activeGear = 1; // 1..6 or -1 (R) or 0 (N)
    this.isLockedUp = false;
    this.brakePressure = 0;
    this.timeScale = 1.0;
    this.crankAngle = 0;
    this.transAngle = 0;
    this.wheelAngle = 0;

    // Wear visuals (0 = fresh, 1 = due, >1.2 = overdue)
    this.wearRatios = {};

    this.explodables = [];
    this.pins = [];
    this.pickables = [];
    this.pistons = [];
    this.cvtBeltSegments = [];
    this.planetPivots = [];
    this.clutchRings = [];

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

    const w = this.canvas.clientWidth || 900;
    const h = this.canvas.clientHeight || 600;
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 120);
    this.camera.position.set(2.6, 2.35, 6.7);
    this.renderer.setSize(w, h, false);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0.25, 0.12, 0);
    this.controls.maxDistance = 16;
    this.controls.minDistance = 1.6;

    // Studio 3-point + rim lighting
    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(5, 8, 6);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x60a5fa, 0.95);
    fill.position.set(-6, 3, -4);
    this.scene.add(fill);

    const under = new THREE.DirectionalLight(0x38bdf8, 0.55);
    under.position.set(0, -5, 3);
    this.scene.add(under);

    // Subtle studio floor grid
    const grid = new THREE.GridHelper(14, 28, 0x1e3a8a, 0x172033);
    grid.position.y = -1.42;
    this.scene.add(grid);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
  }

  _regGroup(name, label, basePos, explodeVec, partId) {
    const g = new THREE.Group();
    g.position.copy(basePos);
    g.userData = { name, label, partId };
    this.root.add(g);
    this.explodables.push({ group: g, base: basePos.clone(), vec: explodeVec.clone(), partId });
    return g;
  }

  _addPin(group, localOffset, label, partId) {
    const anchor = new THREE.Object3D();
    anchor.position.copy(localOffset);
    group.add(anchor);
    const el = document.createElement("div");
    el.className = "pin-label";
    el.textContent = label;
    el.dataset.part = partId;
    el.addEventListener("click", e => {
      e.stopPropagation();
      this.selectPart(partId);
    });
    this.labelsContainer.appendChild(el);
    this.pins.push({ anchor, el, partId });
  }

  _tagPickable(mesh, partId) {
    mesh.userData.partId = partId;
    this.pickables.push(mesh);
    return mesh;
  }

  _makeToothedGear(radius, thickness, teeth, mat) {
    const g = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, thickness, 28), mat);
    hub.rotation.z = Math.PI / 2;
    g.add(hub);
    const toothGeo = new THREE.BoxGeometry(thickness * 0.96, radius * 0.20, (2 * Math.PI * radius) / (teeth * 2.1));
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const t = new THREE.Mesh(toothGeo, mat);
      t.position.set(0, Math.cos(a) * radius * 0.94, Math.sin(a) * radius * 0.94);
      t.rotation.x = -a;
      g.add(t);
    }
    return g;
  }

  buildVehicle(vehicleId) {
    this.vehicleId = vehicleId;
    const isCVT = vehicleId === "mobilio_2015";

    // Clear old scene objects & pins
    while (this.root.children.length) this.root.remove(this.root.children[0]);
    this.labelsContainer.innerHTML = "";
    this.explodables = [];
    this.pins = [];
    this.pickables = [];
    this.pistons = [];
    this.cvtBeltSegments = [];
    this.planetPivots = [];
    this.clutchRings = [];

    // Shared PBR Materials
    const matAlum = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.30 });
    const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.28 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.92, roughness: 0.14 });
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.80, roughness: 0.24 });
    const matGlassBlock = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8, metalness: 0.1, roughness: 0.15, transparent: true, opacity: 0.24, depthWrite: false
    });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.08 });

    // ==================== 0. GHOST BODY SHELL (MPV vs SUV) ====================
    this.shellGroup = new THREE.Group();
    const shellPts = isCVT
      ? [[-3.1, -0.75], [-3.0, -0.15], [-2.1, 0.18], [-1.0, 0.95], [1.9, 0.98], [2.7, 0.75], [2.9, -0.65], [-3.1, -0.75]] // Mobilio MPV profile
      : [[-3.0, -0.68], [-2.95, 0.05], [-1.75, 0.28], [-0.75, 1.05], [1.65, 1.02], [2.55, 0.45], [2.75, -0.60], [-3.0, -0.68]]; // CX-5 SUV profile
    const shape = new THREE.Shape();
    shape.moveTo(shellPts[0][0], shellPts[0][1]);
    for (let i = 1; i < shellPts.length; i++) shape.lineTo(shellPts[i][0], shellPts[i][1]);
    const extrude = new THREE.ExtrudeGeometry(shape, { depth: 2.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 2 });
    extrude.translate(0, 0, -1.15);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: isCVT ? 0x3b82f6 : 0xef4444, transparent: true, opacity: 0.07, roughness: 0.2, depthWrite: false, side: THREE.DoubleSide
    });
    const shellMesh = new THREE.Mesh(extrude, shellMat);
    shellMesh.position.set(0.2, -0.2, 0);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(extrude, 22), new THREE.LineBasicMaterial({
      color: isCVT ? 0x60a5fa : 0xf87171, transparent: true, opacity: 0.22
    }));
    edges.position.copy(shellMesh.position);
    this.shellGroup.add(shellMesh, edges);
    this.shellGroup.visible = this.showShell;
    this.root.add(this.shellGroup);

    // ==================== 1. INLINE-4 4-STROKE ENGINE ====================
    // Block positioned at x = -1.35 .. -0.15
    const blockGrp = this._regGroup("block", "4-Stroke Engine Block", new THREE.Vector3(-0.85, 0.05, 0), new THREE.Vector3(-0.35, 0, 0), "engine_block");
    const blockBox = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 0.64), matGlassBlock), "engine_block");
    blockBox.position.set(0, 0.22, 0);
    blockGrp.add(blockBox);

    // Crankshaft + 4 Cylinders (firing order 1-3-4-2 -> crank phases 0, PI, PI, 0; cycle offset 0, 3PI, PI, 2PI)
    this.crankGroup = new THREE.Group();
    this.crankGroup.position.set(0, -0.16, 0);
    const mainJournal = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.48, 20), matDarkSteel);
    mainJournal.rotation.z = Math.PI / 2;
    this.crankGroup.add(mainJournal);
    blockGrp.add(this.crankGroup);

    const cylX = [-0.48, -0.16, 0.16, 0.48];
    const crankThrowAngles = [0, Math.PI, Math.PI, 0];
    const cycleOffsets = [0, Math.PI * 3, Math.PI, Math.PI * 2]; // 4-stroke 720 deg cycle

    for (let i = 0; i < 4; i++) {
      // Translucent cylinder liner glow for 4-stroke visualization
      const linerMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false
      });
      const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.56, 22, 1, true), linerMat);
      liner.position.set(cylX[i], 0.26, 0);
      blockGrp.add(liner);

      // Crank web + pin
      const rThrow = 0.11;
      const pinAngle = crankThrowAngles[i];
      const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.13, 14), matChrome);
      crankPin.rotation.z = Math.PI / 2;
      crankPin.position.set(cylX[i], Math.cos(pinAngle) * rThrow, Math.sin(pinAngle) * rThrow);
      this.crankGroup.add(crankPin);

      const webGeo = new THREE.BoxGeometry(0.032, 0.22, 0.09);
      [-0.07, 0.07].forEach(dx => {
        const web = new THREE.Mesh(webGeo, matDarkSteel);
        web.position.set(cylX[i] + dx, Math.cos(pinAngle) * rThrow * 0.45, Math.sin(pinAngle) * rThrow * 0.45);
        web.rotation.x = -pinAngle;
        this.crankGroup.add(web);
      });

      // Piston (SKYACTIV high-compression domed cavity vs Honda flat-top)
      const pGrp = new THREE.Group();
      const crown = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.14, 24), matAlum), "engine_block");
      pGrp.add(crown);
      if (!isCVT) {
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.035, 18), matBrass);
        dome.position.y = 0.08;
        pGrp.add(dome);
      }
      // Piston rings
      for (let r = 0; r < 2; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.119, 0.005, 8, 24), matDarkSteel);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.04 - r * 0.025;
        pGrp.add(ring);
      }
      pGrp.position.set(cylX[i], 0.30, 0);
      blockGrp.add(pGrp);

      // Connecting rod
      const rodMesh = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.36, 0.048), matDarkSteel);
      const rodPivot = new THREE.Group();
      rodMesh.position.y = -0.18;
      rodPivot.add(rodMesh);
      blockGrp.add(rodPivot);

      this.pistons.push({ x: cylX[i], throwAng: pinAngle, cycleOffset: cycleOffsets[i], r: rThrow, L: 0.36, piston: pGrp, rod: rodPivot, linerMat });
    }
    this._addPin(blockGrp, new THREE.Vector3(0, 0.55, 0.35), isCVT ? "L15Z1 1.5L i-VTEC" : "SKYACTIV-G 13:1 Block", "engine_block");

    // Cylinder Head & Camshafts (lifts UP on explode)
    const headGrp = this._regGroup("head", "Cylinder Head & Cam", new THREE.Vector3(-0.85, 0.72, 0), new THREE.Vector3(-0.32, 0.44, 0), "engine_block");
    const headCover = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.22, 0.56), new THREE.MeshStandardMaterial({
      color: isCVT ? 0x1e293b : 0x0f172a, metalness: 0.45, roughness: 0.45, transparent: true, opacity: 0.72
    })), "engine_block");
    headGrp.add(headCover);
    this.camshafts = [];
    const camZOffsets = isCVT ? [0] : [-0.13, 0.13]; // SOHC Mobilio vs DOHC CX-5!
    camZOffsets.forEach(cz => {
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.38, 16), matChrome);
      cam.rotation.z = Math.PI / 2;
      cam.position.set(0, 0.02, cz);
      headGrp.add(cam);
      this.camshafts.push(cam);
    });

    // 4 Iridium Spark Plugs & Ignition Coils (lifts HIGH UP on explode!)
    const plugGrp = this._regGroup("plugs", "Iridium Spark Plugs", new THREE.Vector3(-0.85, 0.90, 0), new THREE.Vector3(-0.32, 0.86, 0), "spark_plugs");
    this.sparkFlashes = [];
    cylX.forEach(cx => {
      const ceramic = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 14), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })), "spark_plugs");
      const coil = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.09), matRubber), "spark_plugs");
      coil.position.y = 0.11;
      const tipMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), tipMat);
      tip.position.y = -0.11;
      const unit = new THREE.Group();
      unit.position.set(cx, 0, 0);
      unit.add(ceramic, coil, tip);
      plugGrp.add(unit);
      this.sparkFlashes.push(tipMat);
    });
    this._addPin(plugGrp, new THREE.Vector3(0.16, 0.22, 0), "Iridium Spark Plugs (×4)", "spark_plugs");

    // Oil Pan & Dynamic Oil Bath (drops DOWN on explode!)
    const panGrp = this._regGroup("oil_pan", "Oil Pan & 0W-20 Sump", new THREE.Vector3(-0.85, -0.52, 0), new THREE.Vector3(-0.32, -0.45, 0), "oil_pan");
    const panShell = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.30, 0.60), new THREE.MeshPhysicalMaterial({
      color: 0x334155, metalness: 0.6, roughness: 0.35, transparent: true, opacity: 0.50
    })), "oil_pan");
    this.oilBathMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.88 });
    const oilBath = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.19, 0.52), this.oilBathMat);
    oilBath.position.y = -0.03;
    const drainBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 6), matBrass);
    drainBolt.position.set(0.55, -0.16, 0.15);
    panGrp.add(panShell, oilBath, drainBolt);
    this._addPin(panGrp, new THREE.Vector3(-0.2, -0.18, 0.32), "Engine Oil Sump (0W-20)", "oil_pan");

    // Spin-On Oil Filter (drops forward & down on explode!)
    const filterGrp = this._regGroup("oil_filter", "Spin-On Oil Filter", new THREE.Vector3(-0.42, -0.38, 0.36), new THREE.Vector3(-0.20, -0.42, 0.78), "oil_filter");
    this.oilFilterMat = new THREE.MeshStandardMaterial({ color: isCVT ? 0x1d4ed8 : 0x1e293b, metalness: 0.45, roughness: 0.35 });
    const filterCan = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.21, 24), this.oilFilterMat), "oil_filter");
    filterCan.rotation.x = isCVT ? Math.PI / 3 : 0; // CX-5 vertical bottom mount vs Honda angled front mount
    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.012, 8, 22), matRubber);
    gasket.rotation.x = Math.PI / 2;
    gasket.position.y = 0.105;
    filterCan.add(gasket);
    filterGrp.add(filterCan);
    this._addPin(filterGrp, new THREE.Vector3(0, -0.12, 0.12), "Spin-On Oil Filter", "oil_filter");

    // Air Intake Box & Filter (pulls back along -Z on explode!)
    const airGrp = this._regGroup("air_box", "Air Intake & Filter", new THREE.Vector3(-0.85, 0.68, -0.52), new THREE.Vector3(-0.35, 0.55, -1.05), "air_box");
    const airHousing = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.38), new THREE.MeshPhysicalMaterial({
      color: 0x1e293b, transparent: true, opacity: 0.55, roughness: 0.5
    })), "air_box");
    this.airPleatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
    const airElement = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.28), this.airPleatMat);
    airGrp.add(airHousing, airElement);
    this._addPin(airGrp, new THREE.Vector3(0, 0.18, -0.15), "Air & Cabin Filter", "air_box");

    // Exhaust Manifold (SKYACTIV 4-2-1 long header vs compact Mobilio manifold)
    const exhGrp = this._regGroup("exhaust", "Exhaust Header", new THREE.Vector3(-0.85, 0.30, 0.44), new THREE.Vector3(-0.35, 0.1, 0.92), "engine_block");
    const headerMat = new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.75, roughness: 0.40 });
    cylX.forEach((cx, idx) => {
      const len = isCVT ? 0.32 : 0.52;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, len, 12), headerMat);
      pipe.position.set(cx * (isCVT ? 0.7 : 0.85), -0.08, 0.08 + (isCVT ? 0 : (idx % 2) * 0.05));
      pipe.rotation.z = -cx * 0.45;
      exhGrp.add(pipe);
    });

    // Serpentine Accessory Belt & Pulleys (left end of engine x = -1.62)
    const beltGrp = this._regGroup("belt_drive", "Serpentine Drive Belt", new THREE.Vector3(-1.62, 0.05, 0), new THREE.Vector3(-1.15, 0, 0), "belt_drive");
    this.beltPulleys = [];
    [[0, -0.16, 0.15], [0, 0.32, 0.10], [0, 0.08, -0.24]].forEach(([px, py, r], idx) => {
      const p = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 22), idx === 2 ? matAlum : matDarkSteel), "belt_drive");
      p.rotation.z = Math.PI / 2;
      p.position.set(0, py, idx === 2 ? 0.24 : (idx === 1 ? -0.14 : 0));
      beltGrp.add(p);
      this.beltPulleys.push(p);
    });
    this.beltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const beltLoop = this._tagPickable(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 32), this.beltMat), "belt_drive");
    beltLoop.rotation.y = Math.PI / 2;
    beltLoop.position.set(0, 0.07, 0.04);
    beltGrp.add(beltLoop);
    this._addPin(beltGrp, new THREE.Vector3(-0.08, 0.36, 0), "Serpentine Drive Belt", "belt_drive");

    // Radiator & Electric Fan (front left nose)
    const radGrp = this._regGroup("radiator", "Radiator & Coolant", new THREE.Vector3(-2.15, 0.08, 0), new THREE.Vector3(-1.75, 0, 0), "radiator");
    const radCore = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 1.15), matAlum), "radiator");
    this.coolantTankMat = new THREE.MeshStandardMaterial({
      color: isCVT ? 0x0284c7 : 0x16a34a, transparent: true, opacity: 0.86, roughness: 0.2
    });
    const resTank = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.34, 16), this.coolantTankMat), "radiator");
    resTank.position.set(0.14, 0.20, 0.46);
    this.radFan = new THREE.Group();
    this.radFan.position.set(0.09, 0, -0.1);
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.26, 0.06), matDarkSteel);
      blade.rotation.x = (b / 5) * Math.PI * 2;
      blade.position.set(0, Math.cos(blade.rotation.x) * 0.13, Math.sin(blade.rotation.x) * 0.13);
      this.radFan.add(blade);
    }
    radGrp.add(radCore, resTank, this.radFan);
    this._addPin(radGrp, new THREE.Vector3(0, 0.48, 0.25), isCVT ? "Radiator (Type 2 Blue)" : "Radiator (FL22 Green)", "radiator");

    // ==================== 2. CUTAWAY TORQUE CONVERTER ====================
    const tcGrp = this._regGroup("tc", "Torque Converter", new THREE.Vector3(0.18, -0.11, 0), new THREE.Vector3(0.32, 0, 0), "torque_converter");
    const tcShell = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 32), new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8, metalness: 0.3, roughness: 0.2, transparent: true, opacity: 0.26, depthWrite: false
    })), "torque_converter");
    tcShell.rotation.z = Math.PI / 2;
    tcGrp.add(tcShell);

    // Impeller (Pump - Red, engine side)
    this.tcImpeller = new THREE.Group();
    const impTorus = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.065, 12, 24), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.65, roughness: 0.3 }));
    impTorus.rotation.y = Math.PI / 2;
    impTorus.position.x = -0.055;
    this.tcImpeller.add(impTorus);

    // Stator (Center - Gold)
    const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 16), matBrass);
    stator.rotation.z = Math.PI / 2;

    // Turbine (Blue, transmission side)
    this.tcTurbine = new THREE.Group();
    const turbTorus = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.065, 12, 24), new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.65, roughness: 0.3 }));
    turbTorus.rotation.y = Math.PI / 2;
    turbTorus.position.x = 0.055;
    this.tcTurbine.add(turbTorus);

    // Multi-Plate Lock-Up Clutch Disc (glows emerald when locked!)
    this.lockupMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, metalness: 0.7, roughness: 0.3 });
    this.lockupDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.028, 28), this.lockupMat);
    this.lockupDisc.rotation.z = Math.PI / 2;
    this.lockupDisc.position.x = -0.10;

    tcGrp.add(this.tcImpeller, stator, this.tcTurbine, this.lockupDisc);
    this._addPin(tcGrp, new THREE.Vector3(0, 0.42, 0), isCVT ? "Torque Converter + Lock-Up" : "SKYACTIV Wide Lock-Up TC", "torque_converter");

    // ==================== 3. TRANSMISSION: CVT vs 6-SPEED PLANETARY AT ====================
    const transGrp = this._regGroup("transmission", "Transmission", new THREE.Vector3(1.18, -0.11, 0), new THREE.Vector3(1.10, 0, 0), "transmission");
    const transCase = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.88, 0.92), matGlassBlock), "transmission");
    transGrp.add(transCase);

    // Fluid Sump inside transmission (HCF-2 amber-pink vs Mazda ATF-FZ sky-blue!)
    this.transFluidMat = new THREE.MeshStandardMaterial({
      color: isCVT ? 0xe07a5f : 0x0ea5e9, roughness: 0.15, transparent: true, opacity: 0.86
    });
    const transPan = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.14, 0.82), this.transFluidMat);
    transPan.position.y = -0.37;
    transGrp.add(transPan);

    if (isCVT) {
      // ---------- HONDA EARTH DREAMS CVT: 2 Variable Conical Pulleys + Steel Push-Belt ----------
      const matSheave = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.90, roughness: 0.18 });
      // Primary (Drive) pulley at z = -0.22; Secondary (Driven) pulley at z = +0.24
      this.cvtPriGroup = new THREE.Group();
      this.cvtPriGroup.position.set(0.05, 0.08, -0.22);
      const priShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 18), matDarkSteel);
      priShaft.rotation.z = Math.PI / 2;
      this.cvtPriSheaveL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 32), matSheave);
      this.cvtPriSheaveL.rotation.z = -Math.PI / 2; // apex points +X
      this.cvtPriSheaveR = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 32), matSheave);
      this.cvtPriSheaveR.rotation.z = Math.PI / 2;  // apex points -X
      this.cvtPriGroup.add(priShaft, this.cvtPriSheaveL, this.cvtPriSheaveR);

      this.cvtSecGroup = new THREE.Group();
      this.cvtSecGroup.position.set(0.05, -0.10, 0.24);
      const secShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 18), matDarkSteel);
      secShaft.rotation.z = Math.PI / 2;
      this.cvtSecSheaveL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 32), matSheave);
      this.cvtSecSheaveL.rotation.z = -Math.PI / 2;
      this.cvtSecSheaveR = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 32), matSheave);
      this.cvtSecSheaveR.rotation.z = Math.PI / 2;
      this.cvtSecGroup.add(secShaft, this.cvtSecSheaveL, this.cvtSecSheaveR);

      // Segmented Steel Push-Belt (36 stamped steel elements traveling around primary & secondary pulleys!)
      this.cvtBeltGroup = new THREE.Group();
      this.cvtBeltGroup.position.x = 0.05;
      const segGeo = new THREE.BoxGeometry(0.075, 0.032, 0.022);
      const segMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.22 });
      for (let s = 0; s < 40; s++) {
        const seg = new THREE.Mesh(segGeo, segMat);
        this.cvtBeltGroup.add(seg);
        this.cvtBeltSegments.push({ mesh: seg, u: s / 40 });
      }
      this.beltPhase = 0;

      transGrp.add(this.cvtPriGroup, this.cvtSecGroup, this.cvtBeltGroup);
      this._addPin(transGrp, new THREE.Vector3(0.05, 0.48, 0), "CVT Pulleys & Steel Push-Belt (HCF-2)", "transmission");
    } else {
      // ---------- MAZDA SKYACTIV-DRIVE FW6A-EL: Planetary Gearsets + Multi-Plate Clutches ----------
      this.atSunGear = this._makeToothedGear(0.11, 0.28, 12, matBrass);
      this.atSunGear.position.set(-0.08, 0.02, 0);

      this.atCarrier = new THREE.Group();
      this.atCarrier.position.set(-0.08, 0.02, 0);
      const matPlanet = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.78, roughness: 0.24 });
      for (let p = 0; p < 3; p++) {
        const ang = (p / 3) * Math.PI * 2;
        const piv = new THREE.Group();
        piv.position.set(0, Math.cos(ang) * 0.20, Math.sin(ang) * 0.20);
        const pg = this._makeToothedGear(0.085, 0.26, 10, matPlanet);
        piv.add(pg);
        this.atCarrier.add(piv);
        this.planetPivots.push(pg);
      }

      // Outer Ring Gear cutaway
      this.atRingGear = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.28, 32, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide })
      );
      this.atRingGear.rotation.z = Math.PI / 2;
      this.atRingGear.position.set(-0.08, 0.02, 0);

      // 5 Multi-Plate Clutch / Brake Packs (C1, C2, C3, B1, B2) that light up per gear 1..6!
      const packX = [-0.46, -0.32, 0.18, 0.32, 0.46];
      packX.forEach((px, idx) => {
        const rMat = new THREE.MeshStandardMaterial({ color: 0x475569, emissive: 0x000000, metalness: 0.7, roughness: 0.3 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 10, 28), rMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(px, 0.02, 0);
        transGrp.add(ring);
        this.clutchRings.push(rMat);
      });

      transGrp.add(this.atSunGear, this.atCarrier, this.atRingGear);
      this._addPin(transGrp, new THREE.Vector3(0, 0.48, 0), "6-Speed Planetary & Clutches (Blue ATF-FZ)", "transmission");
    }

    // ==================== 4. FINAL DRIVE DIFFERENTIAL, AXLES, BRAKES & WHEELS ====================
    const axleGrp = this._regGroup("brakes", "Axles, Disc Brakes & Wheels", new THREE.Vector3(1.55, -0.38, 0), new THREE.Vector3(1.55, -0.35, 0), "brakes");
    const diffGear = this._makeToothedGear(0.18, 0.12, 18, matDarkSteel);
    this.diffRotGroup = new THREE.Group();
    this.diffRotGroup.add(diffGear);
    axleGrp.add(this.diffRotGroup);

    const halfShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.35, 16), matDarkSteel);
    halfShaft.rotation.x = Math.PI / 2;
    this.diffRotGroup.add(halfShaft);

    this.rotorMats = [];
    this.caliperMeshes = [];
    [-1.18, 1.18].forEach(zSide => {
      // Brake rotor spinning with wheel
      const rMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x000000, metalness: 0.88, roughness: 0.22 });
      const rotor = this._tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.038, 32), rMat), "brakes");
      rotor.rotation.x = Math.PI / 2;
      rotor.position.z = zSide * 0.92;
      this.diffRotGroup.add(rotor);
      this.rotorMats.push(rMat);

      // Ghost tire rim outline
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.13, 12, 32),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, transparent: true, opacity: 0.38 })
      );
      tire.position.z = zSide;
      this.diffRotGroup.add(tire);

      // Stationary Brake Caliper & Pads
      const calMat = new THREE.MeshStandardMaterial({ color: isCVT ? 0x64748b : 0xdc2626, metalness: 0.55, roughness: 0.35 });
      const caliper = this._tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.11), calMat), "brakes");
      caliper.position.set(0.24, 0.14, zSide * 0.92);
      axleGrp.add(caliper);
      this.caliperMeshes.push(caliper);
    });
    this._addPin(axleGrp, new THREE.Vector3(0.22, 0.32, 1.08), isCVT ? "Front Disc / Rear Drum Brakes" : "4-Wheel Disc Brakes", "brakes");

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
      this._tweenCam(new THREE.Vector3(2.4, 2.3, 5.8), new THREE.Vector3(0.2, 0.05, 0));
    } else if (mode === "engine") {
      this._tweenCam(new THREE.Vector3(-0.85, 0.75, 3.1), new THREE.Vector3(-0.85, 0.12, 0));
    } else if (mode === "trans") {
      this._tweenCam(new THREE.Vector3(1.15, 0.85, 2.7), new THREE.Vector3(0.85, -0.08, 0));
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
    if (this.shellGroup) this.shellGroup.visible = visible;
  }

  setWearState(wearMap) {
    // wearMap: { oil_pan: ratio, oil_filter: ratio, transmission: ratio, ... }
    this.wearRatios = wearMap || {};
    this.applyWearColors();
  }

  applyWearColors() {
    const isCVT = this.vehicleId === "mobilio_2015";
    // 1. Engine oil color darkens smoothly from golden #F59E0B -> brown #78350F -> black sludge #1C1917
    if (this.oilBathMat) {
      const w = Math.min(1.5, this.wearRatios.oil_pan || 0);
      const cFresh = new THREE.Color(0xf59e0b);
      const cMid = new THREE.Color(0x78350f);
      const cOld = new THREE.Color(0x18181b);
      this.oilBathMat.color.copy(w < 0.85 ? cFresh.lerp(cMid, w / 0.85) : cMid.lerp(cOld, Math.min(1, (w - 0.85) / 0.55)));
    }
    // 2. Transmission fluid color (HCF-2 pink-amber vs Blue ATF-FZ) darkens when overdue
    if (this.transFluidMat) {
      const w = Math.min(1.5, this.wearRatios.transmission || 0);
      const cFresh = new THREE.Color(isCVT ? 0xe07a5f : 0x0ea5e9);
      const cOld = new THREE.Color(0x3f2e21);
      this.transFluidMat.color.copy(cFresh.lerp(cOld, Math.min(1, w * 0.75)));
    }
    // 3. Air filter pleats darken from crisp white to dusty grey
    if (this.airPleatMat) {
      const w = Math.min(1.4, this.wearRatios.air_box || 0);
      this.airPleatMat.color.copy(new THREE.Color(0xf8fafc).lerp(new THREE.Color(0x475569), Math.min(1, w * 0.8)));
    }
    // 4. Pin badges for due (>=0.85) and overdue (>=1.05)
    this.pins.forEach(p => {
      const r = this.wearRatios[p.partId] || 0;
      p.el.classList.toggle("overdue", r >= 1.02);
      p.el.classList.toggle("due", r >= 0.82 && r < 1.02);
    });
  }

  _updateCVTPulleys(dt) {
    if (!this.cvtPriGroup) return;
    // Map currentRatio [0.408 .. 2.526] -> normalized t [0 = Low 2.526, 1 = Overdrive 0.408]
    const t = Math.max(0, Math.min(1, (2.526 - this.currentRatio) / (2.526 - 0.408)));
    // Primary radius grows from 0.11 to 0.23; Secondary shrinks from 0.24 to 0.11
    const r1 = 0.11 + t * 0.12;
    const r2 = 0.24 - t * 0.13;

    // Conical sheaves squeeze together to push belt to larger radius!
    const gap1 = 0.14 - t * 0.065;
    const gap2 = 0.075 + t * 0.065;
    this.cvtPriSheaveL.position.x = -gap1;
    this.cvtPriSheaveR.position.x = gap1;
    this.cvtSecSheaveL.position.x = -gap2;
    this.cvtSecSheaveR.position.x = gap2;

    const wPri = (this.engineRpm / 60) * Math.PI * 2 * 0.06 * this.timeScale;
    const wSec = wPri / Math.max(0.35, this.currentRatio);
    this.cvtPriGroup.rotation.x += wPri * dt;
    this.cvtSecGroup.rotation.x += wSec * dt;

    // Position 40 steel push-belt elements along the tangent stadium loop between (y1,z1)=(0.08,-0.22) and (y2,z2)=(-0.10,0.24)
    const y1 = 0.08, z1 = -0.22, y2 = -0.10, z2 = 0.24;
    this.beltPhase = (this.beltPhase + wPri * r1 * dt * 1.1) % 1;
    const arc1 = Math.PI * r1, arc2 = Math.PI * r2;
    const dCenters = Math.hypot(y2 - y1, z2 - z1);
    const totalPerim = arc1 + dCenters + arc2 + dCenters;
    const baseAngle = Math.atan2(y2 - y1, z2 - z1); // direction from pulley 1 to pulley 2 in Z-Y plane

    for (const seg of this.cvtBeltSegments) {
      let s = ((seg.u + this.beltPhase) % 1) * totalPerim;
      let py, pz, tang;
      if (s < arc1) {
        // Wrap around back of primary pulley
        const a = baseAngle + Math.PI / 2 + (s / arc1) * Math.PI;
        pz = z1 + Math.cos(a) * r1;
        py = y1 + Math.sin(a) * r1;
        tang = a + Math.PI / 2;
      } else if (s < arc1 + dCenters) {
        const f = (s - arc1) / dCenters;
        const nAng = baseAngle - Math.PI / 2;
        pz = z1 + Math.cos(nAng) * r1 + f * ((z2 + Math.cos(nAng) * r2) - (z1 + Math.cos(nAng) * r1));
        py = y1 + Math.sin(nAng) * r1 + f * ((y2 + Math.sin(nAng) * r2) - (y1 + Math.sin(nAng) * r1));
        tang = baseAngle;
      } else if (s < arc1 + dCenters + arc2) {
        const a = baseAngle - Math.PI / 2 + ((s - arc1 - dCenters) / arc2) * Math.PI;
        pz = z2 + Math.cos(a) * r2;
        py = y2 + Math.sin(a) * r2;
        tang = a + Math.PI / 2;
      } else {
        const f = (s - arc1 - dCenters - arc2) / dCenters;
        const nAng = baseAngle + Math.PI / 2;
        pz = z2 + Math.cos(nAng) * r2 + f * ((z1 + Math.cos(nAng) * r1) - (z2 + Math.cos(nAng) * r2));
        py = y2 + Math.sin(nAng) * r2 + f * ((y1 + Math.sin(nAng) * r1) - (y2 + Math.sin(nAng) * r2));
        tang = baseAngle + Math.PI;
      }
      seg.mesh.position.set(0, py, pz);
      seg.mesh.rotation.x = -tang;
    }
  }

  _updateAT6Planetary(dt) {
    if (!this.atSunGear) return;
    const wIn = (this.engineRpm / 60) * Math.PI * 2 * 0.06 * this.timeScale;
    const wOut = this.activeGear === 0 ? 0 : (wIn / (this.activeGear < 0 ? -3.89 : Math.max(0.55, this.currentRatio)));

    this.atSunGear.rotation.x += wIn * dt;
    this.atCarrier.rotation.x += wOut * dt;
    this.atRingGear.rotation.x += (this.activeGear >= 4 ? wIn * 0.65 : 0) * dt;
    this.planetPivots.forEach(pg => { pg.rotation.x -= (wIn - wOut) * 1.4 * dt; });

    // Light up exact active clutch/brake combinations per gear (FW6A-EL logic table)
    const clutchMap = {
      "-1": [0, 0, 1, 0, 1], // Reverse: C3 + B2
      "0":  [0, 0, 0, 0, 0], // Neutral
      "1":  [1, 0, 0, 0, 1], // 1st: C1 + B2
      "2":  [1, 0, 0, 1, 0], // 2nd: C1 + B1
      "3":  [1, 0, 1, 0, 0], // 3rd: C1 + C3
      "4":  [1, 1, 0, 0, 0], // 4th: C1 + C2 (1.000:1 direct!)
      "5":  [0, 1, 1, 0, 0], // 5th: C2 + C3 (overdrive)
      "6":  [0, 1, 0, 1, 0]  // 6th: C2 + B1 (deep overdrive 0.599:1)
    };
    const mask = clutchMap[String(this.activeGear)] || [0, 0, 0, 0, 0];
    this.clutchRings.forEach((mat, idx) => {
      const on = mask[idx] === 1;
      mat.color.setHex(on ? 0x10b981 : 0x475569);
      mat.emissive.setHex(on ? 0x059669 : 0x000000);
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this._lastT) / 1000);
    this._lastT = now;

    // Smooth explode lerp
    this.explodeCurrent += (this.explodeTarget - this.explodeCurrent) * Math.min(1, dt * 8);
    for (const item of this.explodables) {
      item.group.position.lerpVectors(item.base, item.base.clone().add(item.vec), this.explodeCurrent);
    }

    // Engine crank + exact 4-stroke piston kinematics
    const wEngine = (this.engineRpm / 60) * Math.PI * 2 * 0.08 * this.timeScale;
    this.crankAngle = (this.crankAngle + wEngine * dt) % (Math.PI * 4); // 720 deg 4-stroke cycle!
    if (this.crankGroup) this.crankGroup.rotation.x = this.crankAngle;
    if (this.camshafts) this.camshafts.forEach(c => { c.rotation.x = this.crankAngle * 0.5; });
    if (this.beltPulleys) this.beltPulleys.forEach((p, idx) => { p.rotation.x = this.crankAngle * (idx === 0 ? 1 : 1.35); });
    if (this.radFan) this.radFan.rotation.x += dt * 9 * Math.max(0.2, this.timeScale);

    for (let i = 0; i < this.pistons.length; i++) {
      const p = this.pistons[i];
      const theta = this.crankAngle + p.throwAng;
      // Crank pin in block space (crank center at y = -0.16, z = 0)
      const pinY = -0.16 + Math.cos(theta) * p.r;
      const pinZ = Math.sin(theta) * p.r;
      const dy = Math.sqrt(Math.max(0.01, p.L * p.L - pinZ * pinZ));
      const wristY = pinY + dy;
      p.piston.position.set(p.x, wristY, 0);
      p.rod.position.set(p.x, wristY, 0);
      p.rod.rotation.x = Math.asin(pinZ / p.L);

      // 4-Stroke phase coloring (0..PI Power, PI..2PI Exhaust, 2PI..3PI Intake, 3PI..4PI Compression)
      const cyclePos = (this.crankAngle + p.cycleOffset) % (Math.PI * 4);
      let flash = false;
      if (cyclePos < Math.PI) {
        // POWER stroke (bright orange combustion at top!)
        const fade = 1 - cyclePos / Math.PI;
        p.linerMat.color.setHex(0xf97316);
        p.linerMat.emissive.setHex(0xea580c);
        p.linerMat.emissiveIntensity = 0.25 + fade * 0.9;
        flash = cyclePos < 0.36;
      } else if (cyclePos < Math.PI * 2) {
        // EXHAUST stroke
        p.linerMat.color.setHex(0x94a3b8);
        p.linerMat.emissive.setHex(0x475569);
        p.linerMat.emissiveIntensity = 0.2;
      } else if (cyclePos < Math.PI * 3) {
        // INTAKE stroke (cool blue-cyan air charge)
        p.linerMat.color.setHex(0x38bdf8);
        p.linerMat.emissive.setHex(0x0284c7);
        p.linerMat.emissiveIntensity = 0.45;
      } else {
        // COMPRESSION stroke (amber heat build)
        p.linerMat.color.setHex(0xfbbf24);
        p.linerMat.emissive.setHex(0xd97706);
        p.linerMat.emissiveIntensity = 0.45;
      }
      if (this.sparkFlashes[i]) {
        this.sparkFlashes[i].color.setHex(flash ? 0xfef08a : 0x475569);
      }
    }

    // Torque converter & Lock-Up Clutch
    if (this.tcImpeller && this.tcTurbine) {
      this.tcImpeller.rotation.x += wEngine * dt;
      const slip = this.isLockedUp ? 1.0 : (this.activeGear === 0 ? 0.0 : 0.72);
      this.tcTurbine.rotation.x += wEngine * slip * dt;
      this.lockupDisc.position.x = this.isLockedUp ? -0.065 : -0.105;
      this.lockupMat.color.setHex(this.isLockedUp ? 0x10b981 : 0x475569);
      this.lockupMat.emissive.setHex(this.isLockedUp ? 0x059669 : 0x000000);
    }

    // Transmission + Wheels/Brakes
    if (this.vehicleId === "mobilio_2015") this._updateCVTPulleys(dt);
    else this._updateAT6Planetary(dt);

    if (this.diffRotGroup) {
      const wWheel = (this.outputRpm / 60) * Math.PI * 2 * 0.05 * this.timeScale;
      this.diffRotGroup.rotation.z -= wWheel * dt;
      // Brake thermal glow & caliper squeeze
      this.rotorMats.forEach(m => {
        m.emissive.setHex(this.brakePressure > 5 ? 0xdc2626 : 0x000000);
        m.emissiveIntensity = (this.brakePressure / 100) * 0.65;
      });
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
      if (v.z > 1 || v.z < -1) {
        p.el.style.display = "none";
        continue;
      }
      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      p.el.style.display = "block";
      p.el.style.left = `${sx}px`;
      p.el.style.top = `${sy}px`;
    }
  }

  _bindEvents() {
    this.canvas.addEventListener("pointerdown", e => {
      this._downX = e.clientX;
      this._downY = e.clientY;
    });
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
