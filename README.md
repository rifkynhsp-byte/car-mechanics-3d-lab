# 3D Car Mechanics & Maintenance Lab (v3.0 Extreme CAD Workstation)

Interactive **Three.js PBR CAD Cutaway Powertrain, Sub-Assembly Isolation Workstation, 3D Service Simulator & 4× Micron Loupe Per-KM Maintenance Web App** built to visualize how a 16-valve 4-stroke engine, **Continuously Variable Transmission (CVT)**, and **6-Speed Stepped Planetary Automatic (AT)** work down to individual fasteners, ball bearings, rocker arms, valve-body hydraulic worm-tracks, and Rzeppa CV balls inside two real reference vehicles:

1. **2015 Honda Mobilio 1.5L (DD4)** — `L15Z1` SOHC 16-Valve i-VTEC (16 roller-finger rocker arms, center high-lift i-VTEC lobes & hydraulic spool solenoid ≥4,200 rpm) + **Honda Earth Dreams CVT** (`HCF-2` fluid, 32-vane cutaway torque converter w/ 1-way roller sprag stator + DNR input planetary + conical variator sheaves on 14-ball bearings & **220-element Bosch stamped steel push-belt** with dual maraging steel ring packs, ratios `2.526 – 0.408 : 1`, front 32-vane cross-drilled ventilated discs + cutaway rear drum brakes w/ star-wheel self-adjuster).
2. **2014 Mazda CX-5 (KE SKYACTIV)** — `PE-VPS 2.0L / PY-VPS 2.5L` DOHC 16-Valve `13.0:1` direct-injection `SKYACTIV-G` (stepped vortex-cavity domed pistons, moly skirt patches, cam-driven `20 MPa` GDI HPFP + long `4-2-1` scavenging exhaust header) + **SKYACTIV-Drive `FW6A-EL` 6-Speed Automatic** (Blue `ATF-FZ`, multi-plate wet lock-up torque converter ≥10–12 km/h w/ nested coaxial damper springs + **Front Simple & Rear Compound Ravigneaux involute planetary gearsets** w/ meshing long/short pinions + **5 splined aluminum clutch drums (`C1–B2`)** w/ hydraulic apply pistons & illuminating CNC worm-track valve body, 4-wheel disc brakes).

> **Live Web App (GitHub Pages):** https://rifkynhsp-byte.github.io/car-mechanics-3d-lab/

---

## v3.0 Extreme CAD Workstation Capabilities

- **PBR Metallic Studio IBL & Micro-Detail Bump Maps (`docs/js/pbr_materials.js`)**: `RoomEnvironment` specular reflections, 45° cross-hatch cylinder honing, sand-cast aluminum block grain, radial-lathed rotor/flywheel finish, and `InstancedMesh` M6/M10 hex flange bolt batches.
- **Sub-Assembly Solo Isolation (`🔍 Isolate Selected Part`) & BOM Strip**: Isolate any of 10 mechanical sub-assemblies at 360° macro zoom, overlay technical **`📐 CAD Edges`**, animate internal **`💧 Oil & Coolant Flow`** (pressurized main oil gallery, 4 brass under-piston cooling oil squirters & water-jacket coolant loop), and trace **`⚡ Torque Power Path`**.
- **Interactive Rack-and-Pinion Steering (`-28° ↔ +28°`) & Cutaway Rzeppa 6-Ball CV Joint**: Turn the steering rack to watch the helical pinion slide the toothed rack bar, articulate tie-rods & knuckles, and spin the 6 chrome torque balls inside the cutaway Rzeppa CV bell and 14-ball wheel hub bearing.
- **4× Micron Microscope Loupe & OEM Torque Blueprints (`docs/js/wear_canvases.js`)**: High-DPI blueprints comparing `Fresh Spec (0 km)` vs `Current KM` with a 4× micron loupe inset and factory workshop bolt torque (`Nm`), socket sizes, and OEM part specs.

## Run Locally

```bash
python -m http.server 8770 --directory docs
# Open http://localhost:8770
```
