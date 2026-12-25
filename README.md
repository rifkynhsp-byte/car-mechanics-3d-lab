# 3D Car Mechanics & Maintenance Lab

**Three cars:** 2015 Honda Mobilio 1.5, 2014 Mazda CX-5, MG ZS 1.5 Lux CVT (first generation, facelift).

**New tabs**
- **Photos, Body Kit & Detailing:** licensed photos inside and outside, a clickable 3D body that comes apart, eight body kit parts, paint stages.
- **Safety Tech:** which car has what, how each system works, how it shows a fault, crash test results.
- **Maintenance 101 and 201:** 24 lessons with ticks that are saved in the browser, plus a quiz.
- **If Something Happens:** 36 problems, each with how urgent it is, what to do now, and the part in 3D.

**Where the numbers come from:** the MG figures are from MG's Philippine specification sheet and the 2023 UK owner's manual. MG service intervals marked "general workshop guide" are not MG figures. MG does not publish its CVT ratios, so the simulator uses typical values. The 3D body is a sketch from main measurements, not a scan. Sources are listed in the Safety tab, photo credits in `docs/img/CREDITS.md`.

**Add a car:** one entry in `docs/data/vehicles.js` (`feat` tells the 3D model what to build), photos and safety rows in `docs/data/learn.js`, a shape in `docs/body3d.js`.

This is a learning page, not a workshop manual.

---

## The cutaway model (Mobilio and CX-5 in detail)

Interactive **Three.js PBR Whole-Car Mechanical Cutaway, Sub-Assembly Isolation Workstation & 4× Micron Loupe Per-KM Maintenance Web App** covering not just the 16-valve engine and CVT/6AT gearboxes, but **Hydraulic Engine & Transaxle Mounts, Cutaway Spherical Ball Joints & Hydro-Bushings, Brushless Electric Power Steering (EPS) & Rack-and-Pinion, and Full FWD/AWD Drivetrain & Wet/Dry Clutches** on two real reference vehicles:

1. **2015 Honda Mobilio 1.5L (DD4)** — `L15Z1` SOHC 16V i-VTEC + **Earth Dreams CVT** (`HCF-2`, 32-vane sprag torque converter + wet multi-plate DNR forward/reverse clutches + **220-element Bosch push-belt** + cutaway dry diaphragm-spring manual clutch reference pod) + **RH Hydraulic Glycol Engine Mount & Rear Dogbone Torque Rod** + **Column Brushless EPS & Preloaded 24T Rack** + **Cutaway Lower/Tie-Rod Ball Joints** + **Equal-Length Carrier Bearing, Plunging 3-Roller Tripod Inner CV & Rzeppa 6-Ball Outer CV**.
2. **2014 Mazda CX-5 (KE SKYACTIV)** — `SKYACTIV-G` DOHC 16V `13:1` GDI (`20 MPa` HPFP + `4-2-1` header) + **SKYACTIV-Drive `FW6A-EL` 6AT** (Blue `ATF-FZ`, multi-plate lock-up TC + compound Ravigneaux long/short pinions + 5 splined clutch drums & illuminating CNC worm-track valve body) + **Silicone-Fluid RH Mount & Torque Strut** + **SKYACTIV 15.5:1 Brushless EPS & Rack** + **Lower Control Arm Hydro-Bushings & Ball Joints** + **`i-ACTIV AWD` PTU Bevel Transfer, Prop-Shaft & Rear Electromagnetic Multi-Plate Clutch Coupling**.

> **Live Web App (GitHub Pages):** https://rifkynhsp-byte.github.io/car-mechanics-3d-lab/

---

## Whole-Car Interactive Simulators & Macro Cutaways

- **Engine Mounts, Trans Mount & Dogbone Torque Rod**: 240°-cutaway RH fluid-filled hydraulic mount (rubber dome, upper/lower glycol chambers, brass inertia-track orifice plate & diaphragm), LH rubber trans mount, and lower rear pitch-stopper rod that **physically rock & flex** under throttle and `R ↔ D` torque reaction (and shudder visibly when worn past `80,000 km`).
- **Rack-and-Pinion & Brushless Electric Power Steering (EPS)**: Live `14.5:1` cockpit steering wheel → cutaway torsion-bar torque sensor → copper-wound brushless EPS assist motor + helical worm & 32T white nylon reduction wheel + finned EPS ECU → dual Cardan U-joints → spring-loaded brass rack guide yoke → 24T sliding rack bar → cutaway accordion rack boots & inner axial ball joints.
- **Cutaway Ball Joints, Hydro-Bushings & `±35 mm` Suspension Bump**: 240°-cutaway lower & outer tie-rod ball joints (chrome ball stud, blue PTFE socket, golden MoS₂ grease, translucent dust boot, castle nut & cotter pin) swiveling simultaneously across **`±28°` steering** and **`±35 mm` suspension travel**.
- **The Drive & Clutch (`P · R · N · D` + Slip Test)**: Interactive Parking Pawl, CVT DNR Forward/Reverse wet clutches, Dry Diaphragm-Spring Manual Clutch Reference Pod (Mobilio), `i-ACTIV AWD` Rear Electromagnetic Multi-Plate Clutch (CX-5), cornering differential 4-bevel spider gears, intermediate shaft carrier bearing, plunging Tripod inner CV, and Rzeppa 6-ball outer CV.
- **13 Per-KM Maintenance Blueprints (`0 – 200,000 km`)**: High-DPI side-by-side blueprints with **`4× µm` microscope wear loupes** and factory OEM bolt torque (`Nm`) specs.
