/* Simple 3D body for tab 5: clickable body panels, body kit parts, paint stages.
 * The shape is a sketch built from length, width, height, wheelbase and tyre size. It is not a scan. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { applyStudioEnvironment } from "./js/pbr_materials.js";

/* metres. top = bonnet and window line, roof = roof line, [x from the front, height] */
const SHAPES = {
  mg_zs_lux: { L: 4.32, W: 1.81, wb: 2.585, fo: 0.88, R: 0.334, sill: 0.30, wsTop: 1.98, roofEnd: 3.92, seat: 2.62, cEnd: 3.42,
    top: [[0, 0.74], [0.1, 0.88], [0.5, 0.99], [1.22, 1.08], [2.4, 1.10], [3.6, 1.17], [4.1, 1.18], [4.32, 1.10]],
    roof: [[1.22, 1.08], [1.98, 1.55], [2.5, 1.63], [3.1, 1.63], [3.92, 1.53], [4.2, 1.17]] },
  cx5_2014: { L: 4.54, W: 1.84, wb: 2.70, fo: 0.92, R: 0.362, sill: 0.32, wsTop: 2.12, roofEnd: 4.05, seat: 2.74, cEnd: 3.60,
    top: [[0, 0.78], [0.1, 0.93], [0.55, 1.05], [1.34, 1.13], [2.5, 1.14], [3.7, 1.21], [4.3, 1.22], [4.54, 1.12]],
    roof: [[1.34, 1.13], [2.12, 1.60], [2.65, 1.68], [3.3, 1.67], [4.05, 1.58], [4.42, 1.21]] },
  mobilio_2015: { L: 4.39, W: 1.68, wb: 2.65, fo: 0.80, R: 0.311, sill: 0.27, wsTop: 1.86, roofEnd: 4.12, seat: 2.42, cEnd: 3.28,
    top: [[0, 0.66], [0.1, 0.80], [0.45, 0.93], [0.98, 1.03], [2.2, 1.02], [3.2, 1.06], [4.1, 1.08], [4.39, 1.02]],
    roof: [[0.98, 1.03], [1.86, 1.50], [2.4, 1.58], [3.2, 1.59], [4.12, 1.52], [4.33, 1.07]] }
};
const PAINTS = { mg_zs_lux: 0xb9c0c7, cx5_2014: 0xb3202a, mobilio_2015: 0xe9ecef };
const STAGE = { // roughness, clear coat, dirt mix
  dirty: [0.85, 0.05, 0.55], wash: [0.48, 0.35, 0.08], clay: [0.38, 0.55, 0], polish: [0.2, 0.9, 0], protect: [0.1, 1, 0]
};

const lerp = (a, b, t) => a + (b - a) * t;
function curve(pts) { // smooth, never overshoots
  return x => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i][0]) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], [xp, yp] = pts[i - 2] || pts[i - 1], [xn, yn] = pts[i + 1] || pts[i];
        const h = x1 - x0, m = (y1 - y0) / h;
        let m0 = x0 === xp ? m : (y1 - yp) / (x1 - xp), m1 = xn === x1 ? m : (yn - y0) / (xn - x0);
        const lim = s => (m === 0 || s * m < 0 ? 0 : Math.sign(m) * Math.min(Math.abs(s), 3 * Math.abs(m)));
        m0 = lim(m0); m1 = lim(m1);
        const t = (x - x0) / h, t2 = t * t, t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * y1 + (t3 - t2) * h * m1;
      }
    }
    return pts[pts.length - 1][1];
  };
}
function grid(fn, u0, u1, v0, v1, nu, nv) {
  const pos = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...fn(lerp(u0, u1, i / nu), lerp(v0, v1, j / nv)));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function rim(fn, u0, u1, v0, v1) { // outline of a panel = the gap you see on a real car
  const p = [], n = 40;
  const add = (u, v) => p.push(new THREE.Vector3(...fn(u, v)));
  for (let i = 0; i <= n; i++) add(lerp(u0, u1, i / n), v0);
  for (let i = 0; i <= n; i++) add(u1, lerp(v0, v1, i / n));
  for (let i = 0; i <= n; i++) add(lerp(u1, u0, i / n), v1);
  for (let i = 0; i <= n; i++) add(u0, lerp(v1, v0, i / n));
  return new THREE.BufferGeometry().setFromPoints(p);
}

export class CarBody3D {
  constructor(canvas, onPick) {
    this.canvas = canvas; this.onPick = onPick; this.kitOn = new Set(); this.stage = "protect"; this.apart = 0; this.apartNow = 0; this.running = false;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene();
    applyStudioEnvironment(this.renderer, this.scene);
    this.camera = new THREE.PerspectiveCamera(32, 2, 0.1, 60);
    this.camera.position.set(-3.9, 1.9, 4.5);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.maxPolarAngle = 1.52; this.controls.minDistance = 3; this.controls.maxDistance = 12;
    this.controls.target.set(0, 0.7, 0);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-4, 7, 5); this.scene.add(key);
    const back = new THREE.DirectionalLight(0xffffff, 1.3); back.position.set(6, 5, -1); this.scene.add(back);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshStandardMaterial({ color: 0x111c30, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; this.scene.add(floor);
    this.ray = new THREE.Raycaster();
    let down = null;
    canvas.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener("pointerup", e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const r = canvas.getBoundingClientRect();
      this.ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), this.camera);
      const hit = this.ray.intersectObjects(this.parts.filter(m => m.visible), false)[0];
      if (hit) this.pick(hit.object.userData.id);
    });
  }

  build(carId) {
    if (this.car) { this.scene.remove(this.car); this.car.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    const S = SHAPES[carId]; this.carId = carId; this.parts = []; this.movers = [];
    this.paintBase = new THREE.Color(PAINTS[carId]);
    const M = this.mat = {
      paint: new THREE.MeshPhysicalMaterial({ metalness: 0.35, side: THREE.DoubleSide }),
      black: new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.7, side: THREE.DoubleSide }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1420, roughness: 0.06, metalness: 0.2, clearcoat: 1, side: THREE.DoubleSide }),
      lamp: new THREE.MeshPhysicalMaterial({ color: 0xdbe7f3, roughness: 0.08, metalness: 0.5, clearcoat: 1, side: THREE.DoubleSide }),
      red: new THREE.MeshPhysicalMaterial({ color: 0x9b1118, roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide }),
      tyre: new THREE.MeshStandardMaterial({ color: 0x101113, roughness: 0.92 }),
      alloy: new THREE.MeshStandardMaterial({ color: 0xb4bac2, metalness: 0.9, roughness: 0.28 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd9dee5, metalness: 1, roughness: 0.15 })
    };
    const gap = new THREE.LineBasicMaterial({ color: 0x05070a });
    const car = this.car = new THREE.Group(); car.position.x = -S.L / 2; this.scene.add(car);
    this.kit = {};

    const top = curve(S.top), roof = curve(S.roof), hw = S.W / 2;
    const xf = S.fo, xr = S.fo + S.wb, Ra = S.R + 0.065, belt0 = S.roof[0][0], beltEnd = S.roof[S.roof.length - 1][0];
    const plan = x => { const a = Math.max(0, (0.75 - x) / 0.75), b = Math.max(0, (x - (S.L - 0.6)) / 0.6); return 1 - 0.2 * a ** 2.4 - 0.13 * b ** 2.4; };
    const under = x => Math.max(S.sill - 0.04 * Math.max(0, 1 - x / 0.6), ...[xf, xr].map(c => (Math.abs(x - c) < Ra ? S.R + Math.sqrt(Ra * Ra - (x - c) ** 2) : 0)));
    const section = (x, y) => { const t = (y - S.sill) / (top(x) - S.sill); return hw * plan(x) * (1 - 0.055 * (1.9 * (t - 0.52)) ** 2 - 0.05 * Math.max(0, t - 0.86) / 0.14); };
    const nose = (z, zm, k) => k * (1 - (z / zm) ** 2);
    const side = s => (x, v) => { const lo = under(x), y = lerp(lo, top(x), v); return [x, y, s * section(x, y)]; };
    const roofHW = x => hw * 0.735 * plan(x);
    const winSide = (s, off = 0) => (x, v) => {
      const lo = top(x), y = lerp(lo, Math.max(lo, roof(x)), v), full = S.roof[2][1] - lo;
      const z = lerp(section(x, lo) - 0.015, roofHW(x), Math.min(1, ((y - lo) / full) ** 1.15));
      return [x, y, s * (z + off)];
    };
    const upper = (x, u) => { const e = winSide(1)(x, 1), z = lerp(-e[2], e[2], u); return [x, e[1] + 0.045 * (1 - (z / e[2]) ** 2), z]; };
    const hood = (x, u) => { const zm = section(x, top(x)), z = lerp(-zm, zm, u), a = Math.max(0, 1 - x / 0.6) ** 2, b = Math.max(0, 1 - (S.L - x) / 0.25) ** 2; return [x - a * nose(z, zm, 0.13) + b * nose(z, zm, 0.07), top(x) + 0.045 * Math.min(1, x / 0.3) * (1 - (z / zm) ** 2), z]; };
    const cap = (x0, k, dir, off = 0) => (u, v) => { // front and rear faces, bulged outward
      const y = lerp(under(x0), top(x0), v), zm = section(x0, y), z = lerp(-zm, zm, u);
      return [x0 + dir * (nose(z, zm, k) + off), y, z];
    };

    const add = (id, geo, mat, dir, line) => {
      const g = new THREE.Group(), m = new THREE.Mesh(geo, mat.clone ? mat : M.paint);
      m.userData.id = id; g.add(m); this.parts.push(m);
      if (line) g.add(new THREE.Line(line, gap));
      g.userData.dir = new THREE.Vector3(...dir); this.movers.push(g); car.add(g); return g;
    };
    const panel = (id, fn, u0, u1, v0, v1, mat, dir, nu = 26, nv = 12, line = true) =>
      add(id, grid(fn, u0, u1, v0, v1, nu, nv), mat, dir, line ? rim(fn, u0, u1, v0, v1) : null);

    const dF = xf + Ra + 0.06, dR = Math.min(S.cEnd + 0.12, xr - Ra * 0.35), bF = xf - Ra * 0.72, bR = xr + Ra * 0.72;
    panel("fbumper", cap(0, 0.13, -1), 0, 1, 0, 1, M.paint, [-0.7, 0, 0], 40, 20);
    panel("grille", cap(0, 0.13, -1, 0.012), 0.2, 0.8, 0.42, 0.86, M.black, [-0.95, 0, 0], 24, 8);
    panel("grille", cap(0, 0.13, -1, 0.012), 0.14, 0.86, 0.06, 0.26, M.black, [-0.95, 0, 0], 24, 6);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 28), M.chrome);
    badge.rotation.z = Math.PI / 2; badge.position.set(-0.155, lerp(under(0), top(0), 0.66), 0); this.movers[1].add(badge);
    panel("bonnet", hood, 0.0, belt0, 0, 1, M.paint, [0, 0.75, 0], 40, 24);
    panel("windscreen", upper, belt0, S.wsTop, 0, 1, M.glass, [-0.1, 0.85, 0], 24, 16);
    panel("roof", upper, S.wsTop, S.roofEnd, 0, 1, M.paint, [0, 1.0, 0], 40, 18);
    panel("tailgate", upper, S.roofEnd, beltEnd, 0, 1, M.glass, [0.8, 0.35, 0], 20, 16);
    panel("tailgate", hood, beltEnd, S.L, 0, 1, M.paint, [0.8, 0.1, 0], 10, 20, false);
    panel("tailgate", cap(S.L, 0.07, 1), 0.06, 0.94, 0.42, 1, M.paint, [0.8, 0.1, 0], 40, 12);
    panel("tailgate", cap(S.L, 0.07, 1), 0, 0.06, 0.42, 1, M.paint, [0.8, 0.1, 0], 6, 12, false);
    panel("tailgate", cap(S.L, 0.07, 1), 0.94, 1, 0.42, 1, M.paint, [0.8, 0.1, 0], 6, 12, false);
    panel("rbumper", cap(S.L, 0.07, 1), 0, 1, 0, 0.42, M.paint, [0.75, -0.02, 0], 40, 10);
    panel("rbumper", cap(S.L, 0.07, 1, 0.012), 0.08, 0.92, 0.0, 0.17, M.black, [0.75, -0.02, 0], 30, 6);
    [-1, 1].forEach(s => {
      const f = side(s), w = winSide(s), out = 0.55 * s;
      const u = q => (s > 0 ? q : 1 - q);
      panel("fbumper", f, 0, bF, 0, 0.62, M.paint, [-0.7, 0, 0], 22, 14);
      panel("fender", f, 0, bF, 0.62, 1, M.paint, [-0.12, 0.05, out], 22, 10, false);
      panel("fender", f, bF, dF, 0, 1, M.paint, [-0.12, 0.05, out], 60, 14);
      panel("fdoor", f, dF, S.seat, 0.05, 1, M.paint, [-0.05, 0, out * 1.35], 26, 14);
      panel("rdoor", f, S.seat, dR, 0.05, 1, M.paint, [0.12, 0, out * 1.35], 40, 14);
      panel("quarter", f, dR, bR, 0, 1, M.paint, [0.25, 0.05, out], 60, 14);
      panel("quarter", f, bR, S.L, 0.42, 1, M.paint, [0.25, 0.05, out], 20, 10, false);
      panel("rbumper", f, bR, S.L, 0, 0.42, M.paint, [0.75, -0.02, 0], 20, 10);
      panel("fdoor", f, dF, S.seat, 0, 0.05, M.black, [-0.05, 0, out * 1.35], 20, 2, false);
      panel("rdoor", f, S.seat, dR, 0, 0.05, M.black, [0.12, 0, out * 1.35], 20, 2, false);
      panel("headlamp", (x, v) => { const p = f(x, v); p[2] += s * 0.012; return p; }, 0.0, 0.42, 0.70, 0.93, M.lamp, [-0.75, 0.1, out * 0.5], 16, 6);
      panel("headlamp", cap(0, 0.13, -1, 0.014), u(0.82), u(1), 0.72, 0.94, M.lamp, [-0.75, 0.1, out * 0.5], 8, 6);
      panel("taillamp", (x, v) => { const p = f(x, v); p[2] += s * 0.012; return p; }, S.L - 0.3, S.L, 0.66, 0.92, M.red, [0.95, 0.05, out * 0.5], 14, 6);
      panel("taillamp", cap(S.L, 0.07, 1, 0.014), u(0.78), u(1), 0.66, 0.92, M.red, [0.95, 0.05, out * 0.5], 10, 6);
      // side glass and pillars
      panel("glass", w, belt0 + 0.02, beltEnd, 0, 1, M.black, [0, 0.35, out * 0.9], 70, 14, false);
      const pane = (id, a, b) => { const y1 = 0.88; panel(id, (x, v) => { const p = winSide(s, 0.007)(x, v); return p; }, a, b, 0.07, y1, M.glass, id === "glass" ? [0, 0.35, out * 0.9] : [0, 0, out], 24, 10); };
      pane("glass", belt0 + 0.34, S.seat - 0.05); pane("glass", S.seat + 0.05, S.cEnd); pane("glass", S.cEnd + 0.1, S.roofEnd - 0.02);
      // mirror and handles
      const mir = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), M.paint); mir.scale.set(0.75, 0.72, 1.05); mir.position.set(belt0 + 0.52, top(belt0 + 0.5) + 0.1, s * (hw + 0.07)); mir.userData.id = "mirror";
      const mg = new THREE.Group(); mg.add(mir); mg.userData.dir = new THREE.Vector3(0, 0.1, out * 1.6); this.parts.push(mir); this.movers.push(mg); car.add(mg);
      [[S.seat - 0.2, "fdoor", -0.05], [dR - 0.3, "rdoor", 0.12]].forEach(([x, id, dx]) => {
        const y = top(x) - 0.13, h = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.13, 4, 8), M.chrome); h.rotation.z = Math.PI / 2; h.position.set(x, y, s * (section(x, y) + 0.018)); h.userData.id = id;
        const g = new THREE.Group(); g.add(h); g.userData.dir = new THREE.Vector3(dx, 0, out * 1.35); this.parts.push(h); this.movers.push(g); car.add(g);
      });
      [xf, xr].forEach(x => this._wheel(car, S, x, s * (hw - 0.15), s));
    });
    // dark inside, so that wheel arches and gaps look closed
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(S.L - 0.3, 0.16, S.W * 0.78), M.black); floorPan.position.set(S.L / 2, S.sill + 0.04, 0); car.add(floorPan);
    [xf, xr].forEach(x => { const t = new THREE.Mesh(new THREE.CylinderGeometry(Ra, Ra, S.W * 0.62, 36), M.black); t.rotation.x = Math.PI / 2; t.position.set(x, S.R, 0); car.add(t); });

    /* ----- body kit ----- */
    const kitAdd = (id, meshes) => { const g = new THREE.Group(); meshes.forEach(m => { m.userData.id = "kit:" + id; g.add(m); this.parts.push(m); }); g.visible = this.kitOn.has(id); g.userData.dir = new THREE.Vector3(); this.kit[id] = g; car.add(g); };
    const mesh = (g, m) => new THREE.Mesh(g, m);
    const y0 = under(0);
    kitAdd("lip", [mesh(grid((u, v) => { const zm = section(0, y0), z = lerp(-zm, zm, u); return [-nose(z, zm, 0.13) - 0.05 * Math.sin(Math.PI * Math.min(1, v * 1.4)) - 0.015, y0 + 0.045 - 0.1 * v, z * 1.01]; }, 0, 1, 0, 1, 40, 6), M.black),
      ...[-1, 1].map(s => mesh(grid((u, v) => { const x = u * bF, y = under(x); return [x, y + 0.045 - 0.1 * v, s * (section(x, y) + 0.018 + 0.02 * Math.sin(Math.PI * v))]; }, 0, 0.82, 0, 1, 16, 5), M.black))]);
    kitAdd("skirts", [-1, 1].map(s => mesh(grid((u, v) => { const x = lerp(xf + Ra + 0.02, xr - Ra - 0.02, u); return [x, S.sill + 0.075 - 0.135 * v, s * (section(x, S.sill + 0.03) + 0.012 + 0.05 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.1)))]; }, 0, 1, 0, 1, 30, 8), M.paint)));
    const yR = under(S.L);
    const fins = [-0.36, -0.12, 0.12, 0.36].map(z => { const b = mesh(new THREE.BoxGeometry(0.16, 0.12, 0.016), M.chrome); b.position.set(S.L + 0.04, yR - 0.03, z); return b; });
    kitAdd("diffuser", [mesh(grid((u, v) => { const zm = section(S.L, yR), z = lerp(-zm, zm, u); return [S.L + nose(z, zm, 0.07) + 0.02 + 0.035 * Math.sin(Math.PI * v) - 0.05 * v, yR + 0.06 - 0.16 * v, z * 0.98]; }, 0, 1, 0, 1, 36, 8), M.black), ...fins]);
    const re = S.roofEnd;
    kitAdd("spoiler", [mesh(grid((u, v) => { const p = upper(re - 0.12, u); return [re - 0.12 + 0.38 * v - 0.05 * v * (2 * u - 1) ** 2, p[1] + 0.022 - 0.02 * v + 0.02 * Math.sin(Math.PI * v), p[2] * 0.97]; }, 0.02, 0.98, 0, 1, 36, 10), M.paint),
      mesh(grid((u, v) => { const p = upper(re - 0.12, u); return [re + 0.26 - 0.05 * (2 * u - 1) ** 2 - 0.02 * v, p[1] + 0.002 - 0.035 * v, p[2] * 0.97]; }, 0.02, 0.98, 0, 1, 36, 2), M.black)]);
    kitAdd("arches", [xf, xr].flatMap(c => [-1, 1].map(s => mesh(grid((a, v) => { const r = Ra - 0.012 + 0.062 * v, x = c + r * Math.cos(a), y = S.R + r * Math.sin(a); return [x, y, s * (section(x, Math.min(y, top(x) - 0.05)) + 0.02 + 0.03 * Math.sin(Math.PI * Math.min(1, v + 0.12)))]; }, 0.02, Math.PI - 0.02, 0, 1, 36, 6), M.black))));
    const railAt = (x, s) => { const p = winSide(s)(x, 1); return new THREE.Vector3(x, p[1] + 0.075, p[2] - s * 0.05); };
    kitAdd("rails", [...[-1, 1].map(s => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const t = i / 8, v = railAt(lerp(S.wsTop + 0.12, re - 0.1, t), s); if (i === 0 || i === 8) v.y -= 0.07; return v; })), 50, 0.014, 10), M.chrome)),
      ...[0.28, 0.74].map(t => { const a = railAt(lerp(S.wsTop, re, t), 1), b = mesh(new THREE.BoxGeometry(0.06, 0.022, a.z * 2.06), M.black); b.position.set(a.x, a.y + 0.03, 0); return b; })]);
    kitAdd("visors", [-1, 1].flatMap(s => [[belt0 + 0.62, S.seat - 0.05], [S.seat + 0.05, S.cEnd]].map(([a, b]) => mesh(grid((x, v) => { const p = winSide(s, 0.012 + 0.035 * v)(x, 0.93 - 0.15 * v); return p; }, a, b, 0, 1, 24, 4), new THREE.MeshPhysicalMaterial({ color: 0x1b2530, transparent: true, opacity: 0.82, roughness: 0.1, clearcoat: 1, side: THREE.DoubleSide })))));
    kitAdd("flaps", [xf, xr].flatMap(c => [-1, 1].map(s => { const b = mesh(new THREE.BoxGeometry(0.014, 0.24, 0.2), M.black); b.position.set(c + Ra + 0.005, S.sill - 0.05, s * (hw - 0.12)); return b; })));

    this.setStage(this.stage);
    if (this.selected) this.pick(this.selected, false);
  }

  _wheel(car, S, x, z, s) {
    const g = new THREE.Group(), R = S.R, w = 0.215, r = R * 0.66, M = this.mat;
    const prof = [[r, -w / 2], [R - 0.03, -w / 2], [R, -w / 2 + 0.035], [R, w / 2 - 0.035], [R - 0.03, w / 2], [r, w / 2]].map(p => new THREE.Vector2(...p));
    const tyre = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), M.tyre); tyre.rotation.x = Math.PI / 2; g.add(tyre);
    const well = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.12, 48), M.black); well.rotation.x = Math.PI / 2; g.add(well);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r - 0.004, 0.011, 10, 56), M.alloy); lip.position.z = s * w / 2; g.add(lip);
    for (let i = 0; i < 5; i++) [-0.13, 0.13].forEach(o => {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, r - 0.03, 0.028), M.alloy), a = (i / 5) * Math.PI * 2 + o;
      sp.position.set(Math.sin(a) * r * 0.52, Math.cos(a) * r * 0.52, s * (w / 2 - 0.028)); sp.rotation.z = -a; g.add(sp);
    });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.05, 24), M.alloy); hub.rotation.x = Math.PI / 2; hub.position.z = s * (w / 2 - 0.02); g.add(hub);
    g.position.set(x, R, z); g.traverse(o => { if (o.isMesh) { o.userData.id = "wheel"; this.parts.push(o); } });
    g.userData.dir = new THREE.Vector3(0, 0, s * 0.95); g.userData.base = g.position.clone(); this.movers.push(g); car.add(g);
  }

  setStage(name) {
    this.stage = name; if (!this.mat) return;
    const [ro, cc, dirt] = STAGE[name], p = this.mat.paint;
    p.color.copy(this.paintBase).lerp(new THREE.Color(0x6b5a45), dirt); p.roughness = ro; p.clearcoat = cc; p.clearcoatRoughness = ro * 0.5;
    this.mat.alloy.roughness = name === "dirty" ? 0.7 : 0.28; this.mat.alloy.color.set(name === "dirty" ? 0x5a5047 : 0xb4bac2);
  }
  setPaint(hex) { this.paintBase.set(hex); this.setStage(this.stage); }
  setKit(id, on) { on ? this.kitOn.add(id) : this.kitOn.delete(id); if (this.kit[id]) this.kit[id].visible = on; }
  setApart(v) { this.apart = v; }
  view(name) { const p = { front: [-5.3, 1.6, 2.7], side: [0, 1.2, 6.6], rear: [5.3, 1.8, 2.9], top: [-0.4, 6.9, 1.5] }[name]; this.camera.position.set(...p); }

  pick(id, notify = true) {
    this.selected = id;
    for (const m of this.parts) {
      if (m.userData.own) { m.material.dispose(); m.material = m.userData.own; m.userData.own = null; }
      if (m.userData.id === id) { m.userData.own = m.material; m.material = m.material.clone(); m.material.emissive = new THREE.Color(0x1d6bff); m.material.emissiveIntensity = 0.55; }
    }
    if (notify) this.onPick(id);
  }

  start() { if (this.running) return; this.running = true; this._loop(); }
  stop() { this.running = false; }
  _loop() {
    if (!this.running) return;
    requestAnimationFrame(() => this._loop());
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    if (this._w !== w || this._h !== h) { this._w = w; this._h = h; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.fov = w < 520 ? 48 : 32; this.camera.updateProjectionMatrix(); }
    this.apartNow += (this.apart - this.apartNow) * 0.14;
    for (const g of this.movers) { g.position.copy(g.userData.dir).multiplyScalar(this.apartNow); if (g.userData.base) g.position.add(g.userData.base); }
    const zoom = 1 - 0.36 * this.apartNow;
    if (Math.abs(this.camera.zoom - zoom) > 0.001) { this.camera.zoom = zoom; this.camera.updateProjectionMatrix(); }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
