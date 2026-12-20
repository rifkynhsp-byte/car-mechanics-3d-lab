# 3D Car Mechanics & Maintenance Lab — CVT vs 6-Speed AT

Interactive **Three.js 3D Powertrain, Exploded View & Per-Kilometer Maintenance Web App** built to visualize how a 4-stroke engine, **Continuously Variable Transmission (CVT)**, and **6-Speed Stepped Planetary Automatic (AT)** work inside two real reference vehicles:

1. **2015 Honda Mobilio 1.5L (DD4)** — `L15Z1` SOHC i-VTEC + **Honda Earth Dreams CVT** (`HCF-2` fluid, torque converter + variable-diameter conical pulleys & 40-element steel push-belt, ratios `2.526 – 0.408 : 1`).
2. **2014 Mazda CX-5 (KE SKYACTIV)** — `PE-VPS / PY-VPS` DOHC 13:1 direct-injection `SKYACTIV-G` (4-2-1 exhaust header) + **SKYACTIV-Drive `FW6A-EL` 6-Speed Automatic** (Blue `ATF-FZ`, ultra-wide multi-plate lock-up torque converter ≥10–12 km/h + compound planetary gearset & `C1–B2` wet clutches).

> **Live Web App (GitHub Pages):** https://rifkynhsp-byte.github.io/car-mechanics-3d-lab/

---

## Core Interactive Modules

1. **3D Powertrain & Exploded View Lab (`Three.js` WebGL)**
   - Real-time 4-stroke inline-4 piston/rod/crank kinematics (`1-3-4-2` firing order with Intake cyan, Compression amber, Spark/Power combustion flash, Exhaust glow).
   - Smooth **0% → 100% 3D Explode Slider** separating cylinder head, iridium spark plugs, oil sump, spin-on oil filter, air box, serpentine belt, radiator, cutaway torque converter, transmission core, and disc brakes.
   - **Live CVT Pulley Morphing** (conical sheaves squeeze/spread and resize the traveling steel push-belt loop in real time) vs **6-Speed Planetary Shifting** (Sun, orbiting Planet gears, Ring gear & glowing `C1–B2` wet clutch packs).
   - **Odometer-linked 3D Wear**: dragging km physically darkens the 3D oil sump & transmission fluid and highlights overdue component pins in amber/red.
2. **CVT vs 6-Speed AT Deep Dive**
   - Live RPM-vs-Road-Speed comparative telemetry curve contrasting stepless CVT plateauing against crisp stepped 6AT shifts and lock-up zones.
3. **Per-KM Wear & Maintenance Visualizer (`0 – 200,000 km`)**
   - Side-by-side **Fresh vs Current KM** cross-section visualizers for Engine Oil (`0W-20`), Spin-On Oil Filter (including bypass-valve opening when clogged!), `Honda HCF-2` vs `Mazda Blue ATF-FZ`, Iridium Spark Plug gap erosion, Brake Pads & hygroscopic DOT 3/4 fluid, Air/Cabin filters, Serpentine Belt, and `Type 2 Blue` / `FL22 Green` coolant.
4. **Mobilio 2015 vs CX-5 2014 Service Matrix (`10k – 120k km`)**
   - Verified fluid specifications, capacities, critical fluid warnings, and Replace (`R`) / Inspect (`I`) kilometer milestones.

## Run Locally

```bash
python -m http.server 8770 --directory docs
# Open http://localhost:8770
```
