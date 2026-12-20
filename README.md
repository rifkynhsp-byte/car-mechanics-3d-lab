# 3D Car Mechanics & Maintenance Lab (v2.0 High-Detail CAD Cutaway)

Interactive **Three.js 3D CAD Cutaway Powertrain, Exploded View, 3D Service Simulator & Retina Per-KM Maintenance Web App** built to visualize how a 16-valve 4-stroke engine, **Continuously Variable Transmission (CVT)**, and **6-Speed Stepped Planetary Automatic (AT)** work inside two real reference vehicles:

1. **2015 Honda Mobilio 1.5L (DD4)** — `L15Z1` SOHC 16-Valve i-VTEC + **Honda Earth Dreams CVT** (`HCF-2` fluid, 24-vane cutaway torque converter + DNR input planetary + variable-diameter conical variator sheaves & 96-element stamped steel push-belt with dual maraging steel retaining bands, ratios `2.526 – 0.408 : 1`, front ventilated discs + cutaway rear drum brakes).
2. **2014 Mazda CX-5 (KE SKYACTIV)** — `PE-VPS 2.0L / PY-VPS 2.5L` DOHC 16-Valve `13.0:1` direct-injection `SKYACTIV-G` (domed vortex-cavity pistons + long `4-2-1` scavenging exhaust header) + **SKYACTIV-Drive `FW6A-EL` 6-Speed Automatic** (Blue `ATF-FZ`, ultra-wide multi-plate lock-up torque converter ≥10–12 km/h with tangential damper springs + dual compound involute-toothed planetary gearsets & 5 × 6-plate wet clutch/brake packs `C1–B2`, 4-wheel disc brakes).

> **Live Web App (GitHub Pages):** https://rifkynhsp-byte.github.io/car-mechanics-3d-lab/

---

## v2.0 CAD-Grade Mechanical & Maintenance Highlights

1. **16-Valve Cutaway 4-Stroke Engine (`docs/js/build_engine.js`)**
   - Ribbed cast-aluminum cutaway block, 5 main bearing caps, forged 8-counterweight crankshaft, 46-tooth flywheel ring gear, H-beam rods, and lathe-machined 3-ring pistons (`1-3-4-2` firing order with atomized intake fuel-spray cones, compression glow, live plasma spark-plug arcs, and exhaust sweep).
   - **16 moving tulip poppet valves + 16 coiled 3D helical valve springs**, SOHC vs DOHC cam lobes, 28-tooth brass VVT phasers, and an animated **44-link roller timing chain** with guides & tensioner.
   - Tubular `4-1` vs `4-2-1` copper exhaust header + cutaway ceramic honeycomb catalytic converter, curved 4-runner intake plenum with throttle butterfly, 255°-cutaway **20-pleat spin-on oil filter** (with working green/red internal spring bypass valve!), finned oil sump with submerged pickup strainer, 5-pulley serpentine belt + copper-core alternator, and 23-fin aluminum radiator with 7-blade shrouded fan.
2. **Cutaway 24-Vane Torque Converter, 96-Element CVT vs Dual Planetary 6AT & Suspension (`docs/js/build_trans_chassis.js`)**
   - **24-vane Red Impeller, 16-vane Gold Stator, 24-vane Blue Turbine**, multi-plate lock-up piston, 6 helical torsional damper springs, and **72 swirling hydrokinetic fluid vortex particles**.
   - **Mobilio CVT**: 96 stamped steel V-elements + dual maraging steel bands riding dynamically along variable conical sheaves + toothed reduction countershaft.
   - **CX-5 6AT**: Dual compound planetary gearsets with extruded external & internal involute gear teeth + **30 interleaved clutch plates (`C1–C3, B1–B2`)** that physically squeeze and illuminate green per gear (`R, N, 1..6`) alongside 7 mechatronic valve-body shift solenoids.
   - **Chassis & Brakes**: MacPherson helical coilover struts, lower A-arms, steering rack, 38-tooth differential with 4 bevel spider gears, ribbed CV boots, 24-vane ventilated front disc rotors + twin-piston calipers, and cutaway rear drum shoes (Mobilio) vs rear solid disc (CX-5).
3. **Interactive 4-Step 3D Service Procedure Simulator**
   - Step through **Engine Oil & Filter Change** (unscrew 17 mm drain bolt & stream dark dirty oil → spin off clogged filter → torque new filter & crush washer → lift filler cap & pour golden `0W-20`), **CVT HCF-2 / Blue ATF-FZ Drain & Fill**, and **Iridium Spark Plug Swap** directly on the 3D cutaway.
4. **Retina Side-by-Side Technical Wear Cutaway Canvases (`docs/js/wear_canvases.js`)**
   - High-DPI blueprint cross-sections comparing `Fresh Spec (0 km)` vs `Current KM` across all 9 service items (`0 – 200,000 km`).

## Run Locally

```bash
python -m http.server 8770 --directory docs
# Open http://localhost:8770
```
