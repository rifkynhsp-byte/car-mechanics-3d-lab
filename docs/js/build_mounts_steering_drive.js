/* v4.0 EXTREME WHOLE-CAR CHASSIS, MOUNTS, BALL JOINTS, EPS POWER STEERING & DRIVETRAIN/CLUTCH BUILDER
 * Covers every mechanical system beyond the engine block:
 *  1) ENGINE & TRANS MOUNTS (partId: "engine_mounts"):
 *     - Longitudinal chassis rails + Front/RH 240°-Cutaway Hydraulic Glycol Engine Mount (rubber dome,
 *       upper/lower fluid chambers, brass orifice plate & decoupler membrane), LH Rubber Transaxle Mount,
 *       and Lower Rear Dogbone Pitch-Stopper Torque Rod (all flexing live with engine torque reaction!).
 *  2) RACK STEER & ELECTRIC POWER STEERING — EPS (partId: "steering_sys"):
 *     - Cockpit 3-Spoke Steering Wheel -> Collapsible Column -> Cutaway Torsion-Bar Torque Sensor ->
 *       Cutaway Brushless EPS Assist Motor + Steel Worm & 36T Nylon Reduction Gear + Finned EPS ECU ->
 *       Intermediate Shaft w/ Dual Cardan U-Joints -> Cutaway Helical Pinion, Spring Preload Yoke,
 *       24-Tooth Sliding Steel Rack, Cutaway Accordion Rack Boots & Inner Axial Ball Joints!
 *  3) BALL JOINTS, CONTROL ARMS & COILOVER SUSPENSION (partId: "ball_joints"):
 *     - Forged Lower A-Arms w/ Cutaway Compliance Hydro-Bushings, Macro 240°-Cutaway Lower Ball Joint
 *       & Outer Tie-Rod Ball Joint (chrome ball stud, blue PTFE/acetal socket, golden MoS2 grease,
 *       cutaway neoprene dust boot, castle nut & cotter pin), Sway-Bar Dual-Ball-Joint End-Links,
 *       and MacPherson Coilover Struts articulating live with Steering (±28°) + Road Bump (±35 mm)!
 *  4) THE DRIVE & CLUTCH + BRAKES (partIds: "drivetrain_clutch" & "brakes"):
 *     - 64T Final-Drive Differential w/ 4 Brass Spider Bevel Gears (spinning differentially in corners!),
 *       Equal-Length Right Intermediate Shaft & Carrier Bearing, Cutaway Plunging 3-Roller Tripod Inner CV,
 *       Cutaway Rzeppa 6-Ball Outer CV, 14-Ball Wheel Hub Bearings, PLUS:
 *       * Mobilio 2015: Cutaway Diaphragm-Spring Dry Friction Clutch Reference Pod (Flywheel, Sprung Friction
 *         Disc, Pressure Plate, 18 Diaphragm Fingers & Throwout Fork) to contrast manual vs CVT wet DNR clutch!
 *       * Mazda CX-5 2014: i-ACTIV AWD Power Take-Off Bevel Transfer Unit (PTU) + Prop Shaft + Rear
 *         Electromagnetic Multi-Plate Clutch Coupling & Rear Differential!
 */
import * as THREE from "three";
import {
  makeInvoluteGear, makeHelicalSpring, makePipe, makeLathe,
  makeBallBearingCutaway, makeRzeppaCVJointCutaway, makeMultiPlateClutchPack,
  makeDetailedDiscBrake
} from "./cad_primitives.js";
import { addBoltBatch, addCadEdges } from "./pbr_materials.js";

/* Helper: Macro 240°-Cutaway Spherical Ball-and-Socket Joint (Lower Ball Joint / Outer Tie-Rod End) */
function makeCutawayBallJoint({
  scale = 1.0,
  studUp = true,
  matSocket,
  matBall,
  matLiner,
  matBoot,
  matGrease,
  matNut
}) {
  const grp = new THREE.Group();
  const dir = studUp ? 1 : -1;

  // Forged steel outer socket cup (240° cutaway revealing internal liner & chrome ball!)
  const socket = makeLathe([
    [0, -0.042 * scale], [0.044 * scale, -0.042 * scale], [0.048 * scale, 0.018 * scale],
    [0.038 * scale, 0.022 * scale], [0.038 * scale, -0.032 * scale], [0, -0.032 * scale]
  ], matSocket, { segments: 28, phiStart: 0.45, phiLength: Math.PI * 1.35 });
  if (!studUp) socket.rotation.x = Math.PI;
  grp.add(socket);

  // Low-friction Blue Acetal / PTFE Polymer Bearing Seat Liner Cup (cutaway)
  const liner = new THREE.Mesh(
    new THREE.SphereGeometry(0.036 * scale, 22, 16, 0.45, Math.PI * 1.35, 0.25, Math.PI * 0.72),
    matLiner
  );
  grp.add(liner);

  // Articulating Polished Chrome Spherical Ball Head + Tapered Shank + Castle Nut & Cotter Pin!
  const studPivot = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.031 * scale, 24, 18), matBall);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.013 * scale, 0.017 * scale, 0.072 * scale, 16), matBall);
  neck.position.y = dir * 0.046 * scale;
  const castleNut = new THREE.Mesh(new THREE.CylinderGeometry(0.021 * scale, 0.021 * scale, 0.022 * scale, 6), matNut);
  castleNut.position.y = dir * 0.078 * scale;
  const cotterPin = new THREE.Mesh(new THREE.CylinderGeometry(0.003 * scale, 0.003 * scale, 0.038 * scale, 8), matBall);
  cotterPin.rotation.z = Math.PI / 2;
  cotterPin.position.y = dir * 0.088 * scale;
  studPivot.add(ball, neck, castleNut, cotterPin);
  grp.add(studPivot);

  // Golden-Amber MoS2 Grease Pack inside Cutaway Neoprene Dust Boot + Twin Retaining Spring Clips!
  const grease = new THREE.Mesh(
    new THREE.SphereGeometry(0.039 * scale, 18, 12, 0.55, Math.PI * 1.25, 0.15, Math.PI * 0.5),
    matGrease
  );
  grease.position.y = dir * 0.024 * scale;
  if (!studUp) grease.rotation.x = Math.PI;

  const boot = makeLathe([
    [0.017 * scale, 0.056 * scale], [0.048 * scale, 0.040 * scale],
    [0.054 * scale, 0.022 * scale], [0.045 * scale, 0.012 * scale]
  ], matBoot, { segments: 26, phiStart: 0.45, phiLength: Math.PI * 1.35 });
  if (!studUp) boot.rotation.x = Math.PI;

  const clipTop = new THREE.Mesh(new THREE.TorusGeometry(0.019 * scale, 0.0025 * scale, 6, 20), matBall);
  clipTop.rotation.x = Math.PI / 2;
  clipTop.position.y = dir * 0.054 * scale;

  grp.add(grease, boot, clipTop);
  return { group: grp, studPivot, grease, boot };
}

/* Helper: Cutaway Plunging 3-Roller Tripod Inner Constant-Velocity (CV) Joint */
function makeTripodInnerCVCutaway({ radius = 0.084, zSign = 1, matTulip, matSpider, matRoller, matBoot }) {
  const grp = new THREE.Group();
  // 3-lobed forged steel tulip housing (cutaway 225 deg)
  const tulip = makeLathe([
    [0.030, -0.08], [radius, -0.055], [radius, 0.055], [radius * 0.84, 0.055], [radius * 0.84, -0.04], [0.030, -0.06]
  ], matTulip, { segments: 28, phiStart: 0.3, phiLength: Math.PI * 1.32 });
  tulip.rotation.x = zSign > 0 ? Math.PI / 2 : -Math.PI / 2;
  grp.add(tulip);

  // Inner 3-arm trunnion spider + 3 spherical chrome needle-bearing rollers!
  const spiderHub = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.036, 16), matSpider);
  spiderHub.rotation.x = Math.PI / 2;
  grp.add(spiderHub);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, radius * 0.72, 10), matSpider);
    post.position.set(Math.cos(a) * radius * 0.36, Math.sin(a) * radius * 0.36, 0);
    post.rotation.z = a - Math.PI / 2;
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 18), matRoller);
    roller.position.set(Math.cos(a) * radius * 0.60, Math.sin(a) * radius * 0.60, 0);
    roller.rotation.z = a;
    grp.add(post, roller);
  }

  // Cutaway inner pleated boot
  const boot = makeLathe([
    [0.028, 0.14], [0.048, 0.115], [0.040, 0.095], [0.064, 0.075], [radius * 0.96, 0.052]
  ], matBoot, { segments: 24, phiStart: 0.4, phiLength: Math.PI * 1.30 });
  boot.rotation.x = zSign > 0 ? Math.PI / 2 : -Math.PI / 2;
  grp.add(boot);
  return grp;
}

export function buildMountsSteeringAndDrive(ctx, isCVT) {
  const {
    matAlum, matCastAlum, matDarkSteel, matChrome, matBrass, matCopper,
    matRubber, matBrushedSteel, regGroup, tagPickable, addPin, cadEdges
  } = ctx;

  const state = {
    // 1. Engine & Trans Mounts
    hydMountRubber: null,
    hydMountFluidMat: null,
    hydMountCrackRing: null,
    transMountRubber: null,
    dogboneGroup: null,
    dogboneBushMat: null,
    // 2. EPS Power Steering & Rack
    steeringWheel: null,
    epsMotorRotor: null,
    epsWormShaft: null,
    epsAssistGlowMat: null,
    uJointUpper: null,
    uJointLower: null,
    steeringRackBar: null,
    steeringPinion: null,
    tieRodOuterL: null,
    tieRodOuterR: null,
    // 3. Ball Joints, Control Arms & Coilover Suspension
    controlArmL: null,
    controlArmR: null,
    coilSpringL: null,
    coilSpringR: null,
    lowerBallJointR: null,
    tieRodBallJointR: null,
    ballJointGreaseMat: null,
    hydroBushCrackMat: null,
    steerPivots: [],
    swayLinkR: null,
    // 4. Final Drive, CV Axles, Clutch Reference Pod & AWD Coupling
    diffRotGroup: null,
    spiderGears: [],
    halfShaftL: null,
    halfShaftR: null,
    tripodInnerR: null,
    wheelSpinGroups: [],
    cvJointBalls: [],
    manualClutchDisc: null,
    manualPressurePlate: null,
    manualThrowoutFork: null,
    awdPropShaft: null,
    awdRearClutchMats: [],
    awdRearWheelRing: null,
    // 5. Brakes
    rotorMats: [],
    frontPads: [],
    drumShoeL: null,
    drumShoeR: null,
    rearCalPad: null
  };

  // ==================== 1. CHASSIS RAILS, HYDRAULIC ENGINE MOUNT, TRANS MOUNT & DOGBONE TORQUE ROD ====================
  const mountGrp = regGroup(
    "engine_mounts",
    "Hydraulic Engine Mounts & Torque Rod",
    new THREE.Vector3(0.0, -0.34, 0),
    new THREE.Vector3(0.0, -0.62, 0),
    "engine_mounts"
  );

  // Longitudinal Front Chassis Frame Rails (Left z=-0.56 & Right z=+0.56) + Front Subframe Crossmember
  const matChassisRail = new THREE.MeshPhysicalMaterial({
    color: 0x334155, metalness: 0.72, roughness: 0.34, transparent: true, opacity: 0.46, depthWrite: false
  });
  [-0.56, 0.56].forEach(zRail => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.085, 0.095), matChassisRail);
    rail.position.set(0.05, -0.26, zRail);
    addCadEdges(rail, cadEdges);
    mountGrp.add(rail);
  });
  const frontCross = makePipe([[-1.65, -0.26, -0.56], [-1.72, -0.28, 0], [-1.65, -0.26, 0.56]], 0.036, matDarkSteel, 20, 10);
  const rearSubCross = makePipe([[0.12, -0.36, -0.56], [0.12, -0.38, 0], [0.12, -0.36, 0.56]], 0.040, matDarkSteel, 20, 10);
  mountGrp.add(frontCross, rearSubCross);

  // 1A) RIGHT / FRONT 240°-CUTAWAY HYDRAULIC FLUID-FILLED ENGINE MOUNT (at x=-1.28, z=+0.52)
  const hydGrp = new THREE.Group();
  hydGrp.position.set(-1.28, 0.02, 0.52);

  // Outer stamped steel mount housing bolted to right chassis rail (4 × M10 flange bolts)
  const hydCan = tagPickable(makeLathe([
    [0, -0.22], [0.135, -0.22], [0.145, -0.20], [0.132, 0.02], [0.075, 0.08], [0.062, 0.08], [0.118, 0.015], [0.122, -0.19], [0, -0.19]
  ], matDarkSteel, { segments: 32, phiStart: 0.45, phiLength: Math.PI * 1.38 }), "engine_mounts");
  hydGrp.add(hydCan);
  addBoltBatch(hydGrp, [
    { pos: [-0.14, -0.21, -0.06], scale: 0.9 }, { pos: [0.14, -0.21, -0.06], scale: 0.9 },
    { pos: [-0.14, -0.21, 0.06], scale: 0.9 },  { pos: [0.14, -0.21, 0.06], scale: 0.9 }
  ], matChrome);

  // Molded Thick Vulcanized Rubber Main Isolator Dome (240° cutaway — compresses/shears with engine torque!)
  const matElastomer = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82, metalness: 0.08, side: THREE.DoubleSide });
  state.hydMountRubber = tagPickable(makeLathe([
    [0.032, 0.11], [0.065, 0.08], [0.118, -0.02], [0.095, -0.05], [0.045, 0.04], [0.022, 0.07]
  ], matElastomer, { segments: 30, phiStart: 0.45, phiLength: Math.PI * 1.38 }), "engine_mounts");
  hydGrp.add(state.hydMountRubber);

  // Red Torn-Elastomer Warning Crack Ring (invisible when healthy; glows red when mount overdue/collapsed!)
  state.hydMountCrackRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.088, 0.007, 8, 24, Math.PI * 1.35),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  state.hydMountCrackRing.rotation.x = Math.PI / 2;
  state.hydMountCrackRing.position.y = 0.02;
  state.hydMountCrackRing.visible = false;
  hydGrp.add(state.hydMountCrackRing);

  // Internal Upper & Lower Hydraulic Glycol Damping Fluid Chambers + Brass Inertia-Track Orifice Plate!
  state.hydMountFluidMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.82, side: THREE.DoubleSide
  });
  const upperFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.105, 0.065, 24, 1, false, 0.45, Math.PI * 1.38), state.hydMountFluidMat);
  upperFluid.position.y = -0.055;
  const orificePlate = makeLathe([[0.014, -0.105], [0.116, -0.105], [0.116, -0.090], [0.014, -0.090]], matBrass, {
    segments: 28, phiStart: 0.45, phiLength: Math.PI * 1.38
  });
  const lowerFluid = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.095, 0.058, 24, 1, false, 0.45, Math.PI * 1.38), state.hydMountFluidMat);
  lowerFluid.position.y = -0.142;
  const rubberDiaphragm = makeLathe([[0, -0.182], [0.096, -0.172], [0.112, -0.155]], matRubber, {
    segments: 24, phiStart: 0.45, phiLength: Math.PI * 1.38
  });
  hydGrp.add(upperFluid, orificePlate, lowerFluid, rubberDiaphragm);

  // Ribbed Cast-Aluminum Engine Bracket Arm bridging from Mount Top Stud onto Engine Block!
  const engBracket = tagPickable(makePipe([[0, 0.12, 0], [0.05, 0.18, -0.12], [0.12, 0.18, -0.24]], 0.028, matAlum, 18, 10), "engine_mounts");
  addBoltBatch(hydGrp, [
    { pos: [0, 0.135, 0], scale: 1.05 },
    { pos: [0.12, 0.18, -0.26], dir: [0, 0, -1], scale: 0.9 },
    { pos: [0.19, 0.18, -0.26], dir: [0, 0, -1], scale: 0.9 }
  ], matChrome);
  hydGrp.add(engBracket);
  mountGrp.add(hydGrp);

  // 1B) LEFT TRANSAXLE RUBBER ISOLATOR MOUNT (at x=+1.12, y=+0.18, z=-0.54)
  const lhMount = new THREE.Group();
  lhMount.position.set(1.12, 0.18, -0.54);
  const lhCradle = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), matDarkSteel), "engine_mounts");
  state.transMountRubber = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.15, 20), matElastomer);
  state.transMountRubber.rotation.z = Math.PI / 2;
  const lhPin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 14), matChrome);
  lhPin.rotation.z = Math.PI / 2;
  const lhArm = makePipe([[0, 0, 0], [0, 0.05, 0.14], [0, 0.02, 0.24]], 0.026, matCastAlum, 14, 10);
  lhMount.add(lhCradle, state.transMountRubber, lhPin, lhArm);
  mountGrp.add(lhMount);

  // 1C) LOWER REAR PITCH-STOPPER / DOGBONE TORQUE ROD (at x=+0.12, y=-0.32, z=+0.16)
  state.dogboneGroup = new THREE.Group();
  state.dogboneGroup.position.set(0.12, -0.32, 0.16);
  state.dogboneBushMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.80 });
  // Forged aluminum I-beam dogbone shank + Large rear subframe voided rubber bushing + Front bellhousing bushing!
  const dbShank = tagPickable(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.036, 0.052), matAlum), "engine_mounts");
  dbShank.position.x = -0.14;
  const bigRing = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.058, 22, 1, true), matAlum);
  bigRing.rotation.x = Math.PI / 2;
  const bigBush = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.054, 20), state.dogboneBushMat);
  bigBush.rotation.x = Math.PI / 2;
  const bigSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.072, 14), matChrome);
  bigSleeve.rotation.x = Math.PI / 2;
  const smRing = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.052, 18), matAlum);
  smRing.position.x = -0.30;
  const smBush = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.054, 16), state.dogboneBushMat);
  smBush.position.x = -0.30;
  state.dogboneGroup.add(dbShank, bigRing, bigBush, bigSleeve, smRing, smBush);
  mountGrp.add(state.dogboneGroup);

  addPin(mountGrp, new THREE.Vector3(-1.28, 0.24, 0.56), "Cutaway Hydraulic Engine Mount & Torque Rod", "engine_mounts");

  // ==================== 2. RACK-AND-PINION & BRUSHLESS ELECTRIC POWER STEERING — EPS ====================
  const steerGrp = regGroup(
    "steering_sys",
    "Rack-and-Pinion & Electric Power Steering (EPS)",
    new THREE.Vector3(1.56, -0.38, 0),
    new THREE.Vector3(1.22, 0.16, 0),
    "steering_sys"
  );

  // 2A) Cutaway Aluminum Rack-and-Pinion Housing + Spring-Loaded Brass Preload Yoke + Sliding 24T Rack!
  const rackHousing = tagPickable(makeLathe([[0.034, -0.58], [0.046, -0.58], [0.046, 0.58], [0.034, 0.58]], matCastAlum, {
    segments: 28, phiStart: 0.52, phiLength: Math.PI * 1.32
  }), "steering_sys");
  rackHousing.rotation.x = Math.PI / 2;
  rackHousing.position.set(-0.24, -0.06, 0);

  // Cutaway Spring-Loaded Rack Guide Preload Yoke Plug behind Pinion (classic 60k km steering knock point!)
  const yokeCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.065, 16), matCastAlum);
  yokeCyl.rotation.z = Math.PI / 2;
  yokeCyl.position.set(-0.285, -0.06, 0.34);
  const yokeSpring = makeHelicalSpring({ radius: 0.018, wireRadius: 0.003, turns: 4.5, height: 0.042, tubularSegments: 32, material: matChrome });
  yokeSpring.rotation.z = Math.PI / 2;
  yokeSpring.position.set(-0.29, -0.06, 0.34);
  const yokeLockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 6), matBrass);
  yokeLockNut.rotation.z = Math.PI / 2;
  yokeLockNut.position.set(-0.318, -0.06, 0.34);
  steerGrp.add(rackHousing, yokeCyl, yokeSpring, yokeLockNut);

  // Sliding Chrome Toothed Rack Bar + 24 Machined Rack Teeth + Cutaway Accordion Inner Rack Boots & Inner Axial Ball Joints!
  state.steeringRackBar = new THREE.Group();
  state.steeringRackBar.position.set(-0.24, -0.06, 0);
  const rackRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.44, 20), matChrome);
  rackRod.rotation.x = Math.PI / 2;
  state.steeringRackBar.add(rackRod);
  for (let rt = -12; rt <= 12; rt++) {
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.010), matDarkSteel);
    tooth.position.set(-0.020, 0.016, 0.34 + rt * 0.016);
    state.steeringRackBar.add(tooth);
  }

  // Inner Axial Rack Ball-and-Socket Joints + Cutaway Accordion Rubber Rack Bellows Boots + Tie-Rod Jam Nuts!
  [-1, 1].forEach(zSign => {
    const innerBallCup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.055, 16), matDarkSteel);
    innerBallCup.rotation.x = Math.PI / 2;
    innerBallCup.position.z = zSign * 0.68;
    const innerBall = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), matChrome);
    innerBall.position.z = zSign * 0.71;
    const rackBoot = makeLathe([
      [0.044, -0.10], [0.052, -0.08], [0.038, -0.06], [0.050, -0.04], [0.036, -0.02],
      [0.048, 0.0], [0.034, 0.02], [0.045, 0.04], [0.020, 0.06]
    ], matRubber, { segments: 24, phiStart: zSign > 0 ? 0.45 : 0, phiLength: zSign > 0 ? Math.PI * 1.32 : Math.PI * 2 });
    rackBoot.rotation.x = zSign > 0 ? Math.PI / 2 : -Math.PI / 2;
    rackBoot.position.z = zSign * 0.66;
    state.steeringRackBar.add(innerBallCup, innerBall, rackBoot);

    // Threaded Tie-Rod + Hex Toe-Alignment Jam Nut!
    const tieRod = new THREE.Group();
    tieRod.position.set(-0.20, -0.06, zSign * 0.88);
    const trBar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 12), matChrome);
    trBar.rotation.x = Math.PI / 2;
    const jamNut = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 6), matBrass);
    jamNut.rotation.x = Math.PI / 2;
    jamNut.position.z = zSign * 0.06;
    tieRod.add(trBar, jamNut);
    steerGrp.add(tieRod);
    if (zSign < 0) state.tieRodOuterL = tieRod; else state.tieRodOuterR = tieRod;
  });
  steerGrp.add(state.steeringRackBar);

  // 2B) Helical Pinion Gear + Dual Cardan U-Joint Intermediate Shaft + Cutaway EPS Motor, Worm Gear, Torque Sensor & 3-Spoke Wheel!
  const pinionHousing = new THREE.Group();
  pinionHousing.position.set(-0.24, -0.02, 0.34);
  state.steeringPinion = makeInvoluteGear({ radius: 0.030, thickness: 0.042, teeth: 10, toothDepth: 0.008, boreRadius: 0.012, material: matBrass });
  state.steeringPinion.rotation.z = Math.PI / 2;
  pinionHousing.add(state.steeringPinion);
  steerGrp.add(pinionHousing);

  // Lower & Upper Cardan Universal U-Joints + Intermediate Splined Steering Shaft!
  const makeCardanUJoint = () => {
    const uj = new THREE.Group();
    const yoke1 = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 8, 16, Math.PI), matDarkSteel);
    const yoke2 = yoke1.clone();
    yoke2.rotation.y = Math.PI / 2;
    yoke2.rotation.z = Math.PI;
    const spider = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), matBrass);
    uj.add(yoke1, yoke2, spider);
    return uj;
  };
  state.uJointLower = makeCardanUJoint();
  state.uJointLower.position.set(-0.18, 0.14, 0.36);
  const interShaft = makePipe([[-0.23, 0.01, 0.34], [-0.18, 0.14, 0.36], [0.04, 0.44, 0.41]], 0.012, matChrome, 16, 10);
  state.uJointUpper = makeCardanUJoint();
  state.uJointUpper.position.set(0.04, 0.44, 0.41);
  steerGrp.add(state.uJointLower, interShaft, state.uJointUpper);

  // Upper Steering Column Assembly (tilted toward driver cockpit at x=+0.04..+0.55, y=+0.44..+0.88, z=+0.44)
  const epsColGrp = new THREE.Group();
  epsColGrp.position.set(0.22, 0.62, 0.44);
  epsColGrp.rotation.z = -0.82; // Natural ergonomic steering column rake toward driver!

  // Cutaway Torsion-Bar Torque Sensor Housing + Dual Brass Optical/Hall Sensor Rings + Continuous Inner Column Shaft
  const innerColShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.62, 14), matChrome);
  innerColShaft.position.y = 0.03;
  const sensorShell = tagPickable(makeLathe([[0.024, -0.14], [0.048, -0.14], [0.048, -0.04], [0.024, -0.04]], matCastAlum, {
    segments: 24, phiLength: Math.PI * 1.35
  }), "steering_sys");
  const torsionBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 12), matBrass);
  torsionBar.position.y = -0.09;
  [-0.11, -0.07].forEach(ry => {
    const tRing = makeInvoluteGear({ radius: 0.034, thickness: 0.010, teeth: 18, toothDepth: 0.005, boreRadius: 0.012, material: matCopper });
    tRing.rotation.z = Math.PI / 2;
    tRing.position.y = ry;
    epsColGrp.add(tRing);
  });
  epsColGrp.add(innerColShaft, sensorShell, torsionBar);

  // Cutaway Brushless Electric Power Steering (EPS) Reduction Gearbox:
  // 36-Tooth White Nylon Helical Wheel on Column + Meshing Steel Worm Shaft + Cutaway Copper-Wound Brushless EPS Motor + Finned EPS ECU!
  const epsGearbox = tagPickable(makeLathe([[0.026, -0.02], [0.092, -0.02], [0.092, 0.06], [0.026, 0.06]], matCastAlum, {
    segments: 28, phiStart: 0.35, phiLength: Math.PI * 1.35
  }), "steering_sys");
  const nylonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 });
  const nylonWheel = makeInvoluteGear({ radius: 0.076, thickness: 0.032, teeth: 32, toothDepth: 0.009, boreRadius: 0.020, material: nylonMat });
  nylonWheel.rotation.z = Math.PI / 2;
  nylonWheel.position.y = 0.02;

  // Meshing Steel Worm Shaft + Brushless EPS Electric Assist Motor sticking out radially (+Z)
  state.epsWormShaft = makeHelicalSpring({ radius: 0.016, wireRadius: 0.0055, turns: 6.5, height: 0.11, tubularSegments: 48, material: matChrome });
  state.epsWormShaft.position.set(0.078, 0.02, 0.04);
  state.epsWormShaft.rotation.x = Math.PI / 2;

  const epsMotorShell = tagPickable(new THREE.CylinderGeometry(0.056, 0.056, 0.14, 22, 1, false, 0.4, Math.PI * 1.4), "steering_sys");
  const epsShellMesh = new THREE.Mesh(epsMotorShell, matDarkSteel);
  epsShellMesh.rotation.x = Math.PI / 2;
  epsShellMesh.position.set(0.078, 0.02, 0.15);
  const epsStator = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.10, 20, 1, true), matCopper);
  epsStator.rotation.x = Math.PI / 2;
  epsStator.position.copy(epsShellMesh.position);
  state.epsMotorRotor = makeInvoluteGear({ radius: 0.032, thickness: 0.095, teeth: 8, toothDepth: 0.008, boreRadius: 0.010, material: matChrome });
  state.epsMotorRotor.rotation.y = Math.PI / 2;
  state.epsMotorRotor.position.copy(epsShellMesh.position);

  // Finned EPS Electronic Control Unit (ECU) + Glowing Cyan Torque-Assist Status Bar
  const epsEcu = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.11), matAlum);
  epsEcu.position.set(0.14, 0.02, 0.14);
  state.epsAssistGlowMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.45 });
  const epsLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.026, 0.085), state.epsAssistGlowMat);
  epsLed.position.set(0.19, 0.02, 0.14);
  epsColGrp.add(epsGearbox, nylonWheel, state.epsWormShaft, epsShellMesh, epsStator, state.epsMotorRotor, epsEcu, epsLed);

  // Upper Column Tube + Rotating 3-Spoke Contoured Cockpit Steering Wheel!
  const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.28, 16), matDarkSteel);
  upperTube.position.y = 0.20;
  epsColGrp.add(upperTube);

  state.steeringWheel = new THREE.Group();
  state.steeringWheel.position.y = 0.35;
  const wheelRim = tagPickable(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.019, 14, 42), matRubber), "steering_sys");
  wheelRim.rotation.x = Math.PI / 2;
  const airbagHub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.042, 20), matDarkSteel);
  const badgeRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0035, 8, 20), matChrome);
  badgeRing.rotation.x = Math.PI / 2;
  badgeRing.position.y = 0.022;
  [0, 2.15, -2.15].forEach((sa, idx) => {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, 0.14), idx === 0 ? matAlum : matBrushedSteel || matAlum);
    spoke.position.set(Math.sin(sa) * 0.11, -0.005, Math.cos(sa) * 0.11);
    spoke.rotation.y = sa;
    state.steeringWheel.add(spoke);
  });
  state.steeringWheel.add(wheelRim, airbagHub, badgeRing);
  epsColGrp.add(state.steeringWheel);
  steerGrp.add(epsColGrp);

  addPin(steerGrp, new THREE.Vector3(0.32, 0.94, 0.44), "Brushless EPS Motor, Torque Sensor & Rack", "steering_sys");

  // ==================== 3. CUTAWAY BALL JOINTS, HYDRO-BUSHING CONTROL ARMS & COILOVER STRUTS ====================
  const suspGrp = regGroup(
    "ball_joints",
    "Ball Joints, Control Arms & Coilover Struts",
    new THREE.Vector3(1.56, -0.38, 0),
    new THREE.Vector3(1.48, -0.18, 0.28),
    "ball_joints"
  );

  const swayBar = makePipe([[0.12, -0.06, -0.96], [0.16, -0.14, -0.68], [0.16, -0.14, 0.68], [0.12, -0.06, 0.96]], 0.015, new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.65, roughness: 0.28 }), 32, 8);
  suspGrp.add(swayBar);

  const matLinerBlue = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 });
  state.ballJointGreaseMat = new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.25, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  const matBootTranslucent = new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.55, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false });
  state.hydroBushCrackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

  const matSpring = new THREE.MeshStandardMaterial({ color: isCVT ? 0x3b82f6 : 0xef4444, metalness: 0.45, roughness: 0.28 });
  const coilGeo = makeHelicalSpring({ radius: 0.082, wireRadius: 0.0135, turns: 5.5, height: 0.42, tubularSegments: 80, material: matSpring }).geometry;

  [-1, 1].forEach(zSign => {
    // Pivoting Lower Wishbone Control Arm (pivots around inner subframe axis z = zSign*0.44 when wheel hits bump!)
    const armPivot = new THREE.Group();
    armPivot.position.set(0, -0.18, zSign * 0.44);

    // Front Rubber Pivot Bushing + Rear Vertical Cutaway Compliance Hydro-Bushing!
    const frontBush = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.068, 16), state.hydroBushCrackMat);
    frontBush.rotation.z = Math.PI / 2;
    frontBush.position.set(-0.16, 0, 0);
    const rearHydroShell = makeLathe([[0.016, -0.035], [0.056, -0.035], [0.056, 0.035], [0.016, 0.035]], matAlum, {
      segments: 24, phiLength: zSign > 0 ? Math.PI * 1.38 : Math.PI * 2
    });
    rearHydroShell.position.set(0.16, 0, 0);
    const rearHydroCore = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.058, 18), state.hydroBushCrackMat);
    rearHydroCore.position.set(0.16, 0, 0);

    // Forged A-Arm Wishbone Blades converging to Outer Lower Ball Joint at local z = zSign * 0.62
    const bladeF = tagPickable(makePipe([[-0.16, 0, 0], [-0.06, 0.01, zSign * 0.34], [0, 0.02, zSign * 0.62]], 0.022, matDarkSteel, 18, 10), "ball_joints");
    const bladeR = tagPickable(makePipe([[0.16, 0, 0], [0.08, 0.01, zSign * 0.34], [0, 0.02, zSign * 0.62]], 0.022, matDarkSteel, 18, 10), "ball_joints");
    armPivot.add(frontBush, rearHydroShell, rearHydroCore, bladeF, bladeR);

    if (zSign > 0) {
      // MACRO 240°-CUTAWAY LOWER BALL JOINT on Front (+Z) Corner!
      const lbj = makeCutawayBallJoint({
        scale: 1.32, studUp: true,
        matSocket: matDarkSteel, matBall: matChrome, matLiner: matLinerBlue,
        matBoot: matBootTranslucent, matGrease: state.ballJointGreaseMat, matNut: matBrass
      });
      lbj.group.position.set(0, 0.035, 0.64);
      tagPickable(lbj.group.children[0], "ball_joints");
      armPivot.add(lbj.group);
      state.lowerBallJointR = lbj;
    } else {
      const lbjSimple = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.075, 16), matDarkSteel);
      lbjSimple.position.set(0, 0.04, -0.64);
      armPivot.add(lbjSimple);
    }

    suspGrp.add(armPivot);
    if (zSign < 0) state.controlArmL = armPivot; else state.controlArmR = armPivot;

    // MacPherson Coilover Strut + Sway-Bar Dual-Ball-Joint Stabilizer End-Link!
    const strutGrp = new THREE.Group();
    strutGrp.position.set(0.0, 0.36, zSign * 0.98);
    strutGrp.rotation.x = -zSign * 0.14;
    const damperBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.38, 18), matDarkSteel);
    damperBody.position.y = -0.18;
    const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 16), matChrome);
    pistonRod.position.y = 0.12;
    const bumpStop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.026, 0.065, 14), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
    bumpStop.position.y = 0.22;
    const coil = tagPickable(new THREE.Mesh(coilGeo, matSpring), "ball_joints");
    coil.position.y = 0.12;
    const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.032, 20), matDarkSteel);
    topMount.position.y = 0.35;
    addBoltBatch(strutGrp, [
      { pos: [0.072, 0.368, 0], scale: 0.72 },
      { pos: [-0.04, 0.368, 0.062], scale: 0.72 },
      { pos: [-0.04, 0.368, -0.062], scale: 0.72 }
    ], matChrome);
    strutGrp.add(damperBody, pistonRod, bumpStop, coil, topMount);
    suspGrp.add(strutGrp);
    if (zSign < 0) state.coilSpringL = coil; else state.coilSpringR = coil;

    // Stabilizer Sway-Bar End-Link with Upper & Lower Mini Ball Joints!
    const swayLink = new THREE.Group();
    const slRod = makePipe([[0.12, -0.06, zSign * 0.96], [0.04, 0.18, zSign * 0.97]], 0.0085, matChrome, 10, 8);
    const slBallBot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), matDarkSteel);
    slBallBot.position.set(0.12, -0.06, zSign * 0.96);
    const slBallTop = slBallBot.clone();
    slBallTop.position.set(0.04, 0.18, zSign * 0.97);
    swayLink.add(slRod, slBallBot, slBallTop);
    suspGrp.add(swayLink);
    if (zSign > 0) state.swayLinkR = swayLink;

    // Macro Cutaway Outer Tie-Rod End Ball Joint on Front (+Z) Steering Arm!
    if (zSign > 0) {
      const trBJ = makeCutawayBallJoint({
        scale: 1.05, studUp: false,
        matSocket: matCastAlum, matBall: matChrome, matLiner: matLinerBlue,
        matBoot: matBootTranslucent, matGrease: state.ballJointGreaseMat, matNut: matBrass
      });
      trBJ.group.position.set(-0.15, -0.04, 1.05);
      tagPickable(trBJ.group.children[0], "ball_joints");
      suspGrp.add(trBJ.group);
      state.tieRodBallJointR = trBJ;
    }
  });

  addPin(suspGrp, new THREE.Vector3(-0.08, -0.18, 1.16), "Cutaway Lower & Tie-Rod Ball Joints + Hydro-Bushing", "ball_joints");

  // ==================== 4. THE DRIVE & CLUTCH: DIFFERENTIAL, CARRIER BEARING, TRIPOD/RZEPPA CVs & CLUTCH/AWD POD ====================
  const driveGrp = regGroup(
    "drivetrain_clutch",
    "Final Drive, CV Axles & Clutch / AWD Coupling",
    new THREE.Vector3(1.56, -0.38, 0),
    new THREE.Vector3(1.58, -0.36, 0),
    "drivetrain_clutch"
  );

  // 4A) Rotating 64T Helical Final Drive Ring Gear + Open Differential Cage + 4 Brass Bevel Spider Gears!
  state.diffRotGroup = new THREE.Group();
  const ringGear = tagPickable(makeInvoluteGear({
    radius: 0.225, thickness: 0.044, teeth: 64, toothDepth: 0.014, boreRadius: 0.115,
    lighteningHoles: 8, material: matDarkSteel
  }), "drivetrain_clutch");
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
  const spiderCrossPin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.23, 12), matChrome);
  state.diffRotGroup.add(diffCage, spiderCrossPin);

  [[0, 0.072, 0, Math.PI / 2], [0, -0.072, 0, -Math.PI / 2], [0, 0, 0.066, 0], [0, 0, -0.066, Math.PI]].forEach(([gx, gy, gz, rx]) => {
    const bg = new THREE.Mesh(new THREE.ConeGeometry(0.050, 0.036, 16), matBrass);
    bg.position.set(gx, gy, gz);
    bg.rotation.x = rx;
    state.diffRotGroup.add(bg);
    state.spiderGears.push(bg);
  });

  // Equal-Length Right Intermediate Jackshaft + Bolted Aluminum Center Carrier Support Ball Bearing (at z=+0.34)!
  const carrierBracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.045), matCastAlum);
  carrierBracket.position.set(-0.04, 0.04, 0.34);
  const carrierBearing = makeBallBearingCutaway({
    innerR: 0.028, outerR: 0.058, width: 0.026, balls: 12, axisZ: true,
    matRace: matDarkSteel, matBall: matChrome, matCage: matBrass
  });
  carrierBearing.position.set(0, 0, 0.34);
  driveGrp.add(carrierBracket, carrierBearing);

  const jackShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.42, 18), matChrome);
  jackShaft.rotation.x = Math.PI / 2;
  jackShaft.position.z = 0.20;
  state.diffRotGroup.add(jackShaft);

  // Cutaway Plunging 3-Roller Tripod Inner CV Joint on Right (+Z=0.44) & Left (-Z=-0.24) + Articulating Half-Shafts!
  state.tripodInnerR = makeTripodInnerCVCutaway({
    radius: 0.078, zSign: 1, matTulip: matDarkSteel, matSpider: matBrass, matRoller: matChrome, matBoot: matRubber
  });
  state.tripodInnerR.position.z = 0.44;
  const tripodInnerL = makeTripodInnerCVCutaway({
    radius: 0.074, zSign: -1, matTulip: matDarkSteel, matSpider: matBrass, matRoller: matChrome, matBoot: matRubber
  });
  tripodInnerL.position.z = -0.24;
  state.diffRotGroup.add(state.tripodInnerR, tripodInnerL);

  state.halfShaftR = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.56, 18), matDarkSteel), "drivetrain_clutch");
  state.halfShaftR.rotation.x = Math.PI / 2;
  state.halfShaftR.position.z = 0.74;
  state.halfShaftL = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.023, 0.78, 18), matDarkSteel), "drivetrain_clutch");
  state.halfShaftL.rotation.x = Math.PI / 2;
  state.halfShaftL.position.z = -0.64;
  state.diffRotGroup.add(state.halfShaftR, state.halfShaftL);
  driveGrp.add(state.diffRotGroup);

  // 4B) VEHICLE-SPECIFIC DRIVE & CLUTCH COMPARISON HARDWARE!
  if (isCVT) {
    // MOBILIO 2015: Cutaway Dry Single-Plate Diaphragm-Spring Clutch Reference Pod (at x=+0.74, y=-0.02, z=-0.78)
    // Lets learners see side-by-side how a traditional Manual Diaphragm Friction Clutch engages/disengages vs CVT's Wet Multi-Plate DNR Clutch!
    const clutchPod = new THREE.Group();
    clutchPod.position.set(0.68, 0.14, -0.78);

    const refFlywheel = makeInvoluteGear({
      radius: 0.20, thickness: 0.022, teeth: 54, toothDepth: 0.010, boreRadius: 0.032, material: matBrushedSteel || matDarkSteel
    });
    // Sprung Organic Friction Clutch Disc + 6 Helical Torsion Damper Springs!
    state.manualClutchDisc = new THREE.Group();
    state.manualClutchDisc.position.x = 0.026;
    const lining = tagPickable(new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.012, 32, 1, false, 0, Math.PI * 1.65),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
    ), "drivetrain_clutch");
    lining.rotation.z = Math.PI / 2;
    const splineHub = makeInvoluteGear({ radius: 0.038, thickness: 0.032, teeth: 12, toothDepth: 0.008, boreRadius: 0.020, material: matChrome });
    state.manualClutchDisc.add(lining, splineHub);
    const dSpGeo = makeHelicalSpring({ radius: 0.012, wireRadius: 0.003, turns: 4.5, height: 0.045, tubularSegments: 32, material: matBrass }).geometry;
    for (let s = 0; s < 5; s++) {
      const a = (s / 6) * Math.PI * 2 + 0.2;
      const sp = new THREE.Mesh(dSpGeo, matBrass);
      sp.position.set(0.006, Math.sin(a) * 0.095, Math.cos(a) * 0.095);
      sp.rotation.x = -a + Math.PI / 2;
      state.manualClutchDisc.add(sp);
    }

    // Cutaway Cast Pressure Plate + 18 Radial Diaphragm Spring Fingers + Throwout Release Bearing & Fork!
    state.manualPressurePlate = new THREE.Group();
    state.manualPressurePlate.position.x = 0.048;
    const ppCover = makeLathe([[0.085, 0.038], [0.195, 0.015], [0.195, -0.010], [0.125, -0.010]], matAlum, {
      segments: 28, phiLength: Math.PI * 1.48, axisX: true
    });
    state.manualPressurePlate.add(ppCover);
    for (let df = 0; df < 14; df++) {
      const a = (df / 18) * Math.PI * 2;
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.082, 0.014), matBrass);
      finger.position.set(0.026, Math.sin(a) * 0.088, Math.cos(a) * 0.088);
      finger.rotation.x = -a;
      finger.rotateZ(-0.22);
      state.manualPressurePlate.add(finger);
    }

    state.manualThrowoutFork = new THREE.Group();
    state.manualThrowoutFork.position.x = 0.105;
    const throwoutBrg = makeBallBearingCutaway({
      innerR: 0.028, outerR: 0.052, width: 0.022, balls: 12, matRace: matDarkSteel, matBall: matChrome, matCage: matBrass
    });
    const forkArm = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.22, 0.034), matCastAlum);
    forkArm.position.y = 0.11;
    state.manualThrowoutFork.add(throwoutBrg, forkArm);

    const outSplineShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 16), matChrome);
    outSplineShaft.rotation.z = Math.PI / 2;
    outSplineShaft.position.x = 0.08;

    clutchPod.add(refFlywheel, state.manualClutchDisc, state.manualPressurePlate, state.manualThrowoutFork, outSplineShaft);
    driveGrp.add(clutchPod);
  } else {
    // MAZDA CX-5 2014: i-ACTIV AWD Power Take-Off Bevel Transfer Unit (PTU) + Prop Shaft + Rear Electromagnetic Multi-Plate Clutch Coupling & Rear Diff!
    const ptuHousing = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.18, 20), matCastAlum), "drivetrain_clutch");
    ptuHousing.rotation.z = Math.PI / 2;
    ptuHousing.position.set(0.22, -0.02, -0.18);
    // Longitudinal AWD Prop-Shaft extending rearward (+X) to Rear Electromagnetic Torque-Split Clutch & Rear Diff!
    state.awdPropShaft = new THREE.Group();
    state.awdPropShaft.position.set(0.72, -0.02, -0.22);
    const propTube = tagPickable(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.86, 18), matDarkSteel), "drivetrain_clutch");
    propTube.rotation.z = Math.PI / 2;
    const uYoke = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 16), matBrass);
    uYoke.rotation.y = Math.PI / 2;
    uYoke.position.x = -0.42;
    state.awdPropShaft.add(propTube, uYoke);

    // Cutaway Rear i-ACTIV Electromagnetic Multi-Plate Wet Clutch Coupling + Rear Bevel Differential (at x=+1.28, z=-0.22)
    const rearCoupling = new THREE.Group();
    rearCoupling.position.set(1.28, -0.02, -0.22);
    const awdFMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5, roughness: 0.4 });
    state.awdRearClutchMats.push(awdFMat);
    const emClutch = makeMultiPlateClutchPack({
      outerR: 0.135, innerR: 0.085, plates: 6, spacing: 0.011, cutawayArc: Math.PI * 1.48,
      withDrum: true, steelMat: matChrome, frictionMat: awdFMat, drumMat: matAlum
    });
    const emCoil = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.016, 10, 26, Math.PI * 1.45), matCopper);
    emCoil.rotation.y = Math.PI / 2;
    emCoil.position.x = -0.055;
    state.awdRearWheelRing = makeInvoluteGear({ radius: 0.145, thickness: 0.034, teeth: 34, toothDepth: 0.012, boreRadius: 0.055, material: matDarkSteel });
    state.awdRearWheelRing.rotation.y = Math.PI / 2;
    state.awdRearWheelRing.position.x = 0.14;
    rearCoupling.add(emClutch.group, emCoil, state.awdRearWheelRing);

    driveGrp.add(ptuHousing, state.awdPropShaft, rearCoupling);
  }

  addPin(
    driveGrp,
    isCVT ? new THREE.Vector3(0.68, 0.38, -0.78) : new THREE.Vector3(1.18, 0.22, -0.22),
    isCVT ? "Tripod/Rzeppa CVs & Diaphragm Clutch Pod" : "Tripod/Rzeppa CVs & i-ACTIV AWD Clutch",
    "drivetrain_clutch"
  );

  // ==================== 5. STEERING KNUCKLES, 14-BALL HUB BEARINGS, 32-VANE BRAKES & REAR DRUM/DISC ====================
  const brakeGrp = regGroup(
    "brakes",
    "Hub Bearings, Hydraulic Calipers & Rear Drum/Disc",
    new THREE.Vector3(1.56, -0.38, 0),
    new THREE.Vector3(1.74, -0.38, 0.42),
    "brakes"
  );

  [-1, 1].forEach(zSign => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(0, 0, zSign * 1.12);
    brakeGrp.add(steerPivot);
    state.steerPivots.push(steerPivot);

    // Cast-Iron Steering Knuckle w/ Upper Strut Clevis, Lower Ball-Joint Boss & Forward Steering Arm!
    const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.055, 22), matCastAlum);
    knuckle.rotation.x = Math.PI / 2;
    knuckle.position.z = -zSign * 0.04;
    const steerArm = makePipe([[0, 0, -zSign * 0.04], [-0.15, -0.04, -zSign * 0.07]], 0.018, matCastAlum, 10, 8);
    const hubBearing = makeBallBearingCutaway({
      innerR: 0.046, outerR: 0.088, width: 0.036, balls: 14, axisZ: true,
      matRace: matDarkSteel, matBall: matChrome, matCage: matBrass
    });
    hubBearing.position.z = -zSign * 0.036;
    steerPivot.add(knuckle, steerArm, hubBearing);

    const wheelSpin = new THREE.Group();
    steerPivot.add(wheelSpin);
    state.wheelSpinGroups.push(wheelSpin);

    if (zSign > 0) {
      const cv = makeRzeppaCVJointCutaway({
        radius: 0.092, matOuter: matDarkSteel, matInner: matBrass, matBall: matChrome, matBoot: matRubber
      });
      cv.group.position.z = -0.085;
      tagPickable(cv.group.children[0], "drivetrain_clutch");
      wheelSpin.add(cv.group);
      state.cvJointBalls = cv.balls;
    } else {
      const bootPts = [];
      for (let b = 0; b <= 10; b++) bootPts.push([b === 0 ? 0.028 : (b % 2 === 0 ? 0.046 : 0.066), (b / 10) * 0.12]);
      const bootOut = makeLathe(bootPts, matRubber, { segments: 22 });
      bootOut.rotation.x = -Math.PI / 2;
      bootOut.position.z = 0.06;
      wheelSpin.add(bootOut);
    }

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
    steerPivot.add(brake.calGrp);
    state.frontPads.push({ outer: brake.padOuter, inner: brake.padInner, baseZ: 0.038 * 0.62 });

    const wheelGrp = new THREE.Group();
    wheelGrp.position.z = zSign * 0.045;
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, metalness: 0.88, roughness: 0.18, transparent: true, opacity: 0.32, depthWrite: false });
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
    const tireMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.88, transparent: true, opacity: 0.26, depthWrite: false });
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.105, 16, 40), tireMat);
    wheelGrp.add(valveStem, tire);
    wheelSpin.add(wheelGrp);
  });

  // Rear Brake Architecture Pod (Cutaway Drum w/ Star-Wheel Adjuster vs Rear Solid Disc)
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

    const wheelCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.098, 16), matAlum);
    wheelCyl.rotation.z = Math.PI / 2;
    wheelCyl.position.set(0, 0.175, 0);
    const wcPistons = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.135, 12), matChrome);
    wcPistons.rotation.z = Math.PI / 2;
    wcPistons.position.set(0, 0.175, 0);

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
  brakeGrp.add(rearBrakePod);
  addPin(brakeGrp, new THREE.Vector3(0.08, 0.44, 1.04), isCVT ? "14-Ball Hub, Calipers & Rear Drum" : "14-Ball Hub & 4-Wheel Discs", "brakes");

  return state;
}
