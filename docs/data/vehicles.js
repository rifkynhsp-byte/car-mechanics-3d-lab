/* Verified Mechanical Specifications, Transmission Kinematics & Per-KM Maintenance Schedules
 * Sample Vehicles:
 * 1) 2015 Honda Mobilio 1.5L (DD4) — L15Z1 i-VTEC + Earth Dreams CVT (HCF-2)
 * 2) 2014 Mazda CX-5 (KE) — SKYACTIV-G 2.0L/2.5L + SKYACTIV-Drive FW6A-EL 6-Speed AT (ATF-FZ)
 * 3) MG ZS 1.5 Lux CVT (first generation, facelift) — from MG's specification sheet and 2023 owner's manual
 * feat = what the 3D model must build for that car; hud = short texts for the live display.
 */
window.VEHICLE_DATA = {
  mobilio_2015: {
    id: "mobilio_2015",
    short: "Mobilio",
    tireCircM: 1.93, // 185/65R15
    feat: { cvt: true, vtec: true, gdi: false, header421: false, rearDrum: true, awd: false, coolant: 0x0284c7, coolantDrop: 0x38bdf8, coolantCss: "#0284C7", filter: 0x1d4ed8, filterCss: "#3B82F6", frame: 0x3b82f6, glass: 0x60a5fa, caliper: 0x2563eb, transFluid: 0xe07a5f, transSolenoid: [0xf59e0b, 0xb45309], transDrop: 0xe07a5f, transPulse: 0xfdba74,
      pins: { block: "L15Z1 1.5L 16V i-VTEC Block", radiator: "27-Fin Radiator (Type 2 Blue)", tc: "32-Vane TC + Sprag Stator", trans: "Steel Push-Belt & Variators (HCF-2)", drive: "Tripod/Rzeppa CVs & Diaphragm Clutch Pod", brakes: "14-Ball Hub, Calipers & Rear Drum" } },
    hud: { engine: "L15Z1 1.5L i-VTEC", engineHigh: "L15Z1 · i-VTEC HIGH CAM ✓", ratioTitle: "Shift & CVT Ratio", fluid: "Honda HCF-2 Fluid", badge: "Earth Dreams CVT", reverse: "DNR Reverse Wet Brake Clamped", transBtn: "⚙️ CVT HCF-2 Drain & Fill" },
    name: "2015 Honda Mobilio 1.5 (DD4)",
    badge: "CVT · Pulley & Steel Push-Belt",
    bodyType: "mpv",
    accent: "#2563EB",
    fluidColorHex: "#E07A5F", // Honda HCF-2 amber-pink tint
    coolantColorHex: "#0284C7", // Honda Type 2 Blue
    summary: "Compact 7-seat MPV powered by Honda's 1.5L SOHC i-VTEC (L15Z1) paired with an Earth Dreams Continuously Variable Transmission (CVT) using a torque converter and variable-diameter conical pulleys.",
    specs: {
      engineCode: "L15Z1 · 1.5L SOHC 16-Valve i-VTEC Inline-4",
      displacement: "1,497 cc (Bore 73.0 × Stroke 89.4 mm)",
      compression: "10.3 : 1 (Port Fuel Injection, PGM-FI)",
      power: "118 PS (88 kW) @ 6,600 rpm",
      torque: "145 Nm @ 4,600 rpm",
      redlineRpm: 6800,
      idleRpm: 750,
      transType: "CVT",
      transCode: "Honda Earth Dreams G-Design Shift CVT",
      ratiosLabel: "Infinite continuous range: 2.526 – 0.408 : 1 (Reverse 2.706–1.382)",
      minRatio: 0.408,
      maxRatio: 2.526,
      finalDrive: 5.436,
      lockupSpeedKmh: 22,
      drivetrain: "Front-Wheel Drive (FWD)",
      brakes: "Front Ventilated Disc · Rear Leading-Trailing Drum",
      timingSystem: "Roller Timing Chain (lifetime, bathed in engine oil)",
      engineOilSpec: "SAE 0W-20 or 5W-30 (API SN/SP, ILSAC GF-5/GF-6)",
      engineOilCap: "3.6 L (with oil filter) / 3.4 L (drain only)",
      transFluidSpec: "Honda Genuine HCF-2 ONLY (Warning: NEVER use ATF DW-1!)",
      transFluidCap: "3.4–3.5 L (drain & refill) / ~5.8 L (dry overhaul)",
      coolantSpec: "Honda Long Life Antifreeze/Coolant Type 2 (Blue, premixed)",
      coolantCap: "4.65 L total system",
      sparkPlugSpec: "NGK DIFR6D13 / DensoDK20PR-D13 Iridium (4 pcs)",
      brakeFluidSpec: "Honda DOT 3 or DOT 4 (~1.0 L complete flush)"
    },
    howTransWorks: [
      {
        title: "1. Torque Converter Launch",
        detail: "Unlike older start-clutch Honda CVTs, the 2015 Mobilio uses a hydraulic torque converter for smooth creep in Jakarta/city traffic, engaging a lock-up clutch above ~20–25 km/h."
      },
      {
        title: "2. Primary (Drive) Conical Pulley",
        detail: "Connected to engine input via the forward/reverse planetary DNR switch. Hydraulic pressure squeezes or widens its two V-shaped steel sheaves."
      },
      {
        title: "3. Steel Push-Belt ( hundreds of steel elements )",
        detail: "Around 400 precision stamped steel elements held by multi-layer maraging steel bands PUSH power from the drive pulley to the driven pulley bathed in HCF-2 traction oil."
      },
      {
        title: "4. Infinite Stepless Ratio Morphing",
        detail: "Low speed: Drive pulley is WIDE (small radius) & Driven pulley is TIGHT (large radius = 2.53:1 high torque). Highway: Drive squeezes TIGHT (large radius) & Driven opens WIDE (0.41:1 low-RPM cruise) with zero shift shocks!"
      }
    ],
    maintenance: [
      {
        id: "engine_oil",
        name: "Engine Oil (0W-20 / 5W-30)",
        part3d: "oil_pan",
        intervalKm: 10000,
        severeKm: 5000,
        intervalMonths: 6,
        qty: "3.6 L",
        spec: "SAE 0W-20 / 5W-30 API SP",
        visualType: "oil",
        whatHappens: "Thermal shear, blow-by fuel dilution, and soot oxidize golden oil into thick black sludge, starving i-VTEC rocker pins and timing chain tensioners.",
        diyDifficulty: "Easy (14–17 mm drain bolt + new crush washer)"
      },
      {
        id: "oil_filter",
        name: "Spin-On Engine Oil Filter",
        part3d: "oil_filter",
        intervalKm: 10000,
        severeKm: 10000,
        intervalMonths: 6,
        qty: "1 pc (15400-RK9-F01)",
        spec: "Honda Genuine Spin-On",
        visualType: "oil_filter",
        whatHappens: "Pleated media traps metallic wear & carbon. Once saturated, differential pressure pops open the internal bypass valve, circulating dirty unfiltered oil!",
        diyDifficulty: "Easy (hand-tighten 3/4 turn after gasket contact)"
      },
      {
        id: "cabin_filter",
        name: "Cabin AC Dust & Pollen Filter",
        part3d: "air_box",
        intervalKm: 20000,
        severeKm: 15000,
        intervalMonths: 12,
        qty: "1 pc",
        spec: "Pleated / Carbon Element",
        visualType: "air_filter",
        whatHappens: "Clogs with urban soot, pollen, and dampness, cutting Mobilio blower airflow and straining the AC evaporator.",
        diyDifficulty: "Very Easy (behind glovebox, 3 mins)"
      },
      {
        id: "cvt_fluid",
        name: "CVT Transmission Fluid (HCF-2)",
        part3d: "transmission",
        intervalKm: 40000,
        severeKm: 30000,
        intervalMonths: 24,
        qty: "3.5 L drain & fill",
        spec: "Honda HCF-2 Strictly",
        visualType: "cvt_fluid",
        whatHappens: "HCF-2 provides special metal-on-metal friction for the steel push-belt while cooling pulleys. Degraded fluid loses shear grip, causing takeoff judder & pulley scoring.",
        diyDifficulty: "Moderate (level check plug must be set at proper temp)"
      },
      {
        id: "air_filter",
        name: "Engine Air Cleaner Element",
        part3d: "air_box",
        intervalKm: 30000,
        severeKm: 20000,
        intervalMonths: 24,
        qty: "1 pc",
        spec: "Dry Viscous Paper Element",
        visualType: "air_filter",
        whatHappens: "Restricted intake airflow forces richer throttle opening and reduces high-RPM i-VTEC breathing.",
        diyDifficulty: "Very Easy (4 clips on intake airbox)"
      },
      {
        id: "brake_fluid",
        name: "Brake Fluid & Pad/Shoe Check",
        part3d: "brakes",
        intervalKm: 40000,
        severeKm: 30000,
        intervalMonths: 36,
        qty: "~1.0 L",
        spec: "DOT 3 / DOT 4",
        visualType: "brake",
        whatHappens: "Glycol brake fluid absorbs humid air moisture (>3% water turns fluid dark tea-brown), corroding calipers/wheel cylinders and risking vapor-lock fade on downhills.",
        diyDifficulty: "Moderate (bleed RR → LF → LR → RF)"
      },
      {
        id: "drive_belt",
        name: "Serpentine Accessory Belt & Valve Clearance",
        part3d: "belt_drive",
        intervalKm: 40000,
        severeKm: 40000,
        intervalMonths: 24,
        qty: "1 multi-rib belt",
        spec: "EPDM 5PK Ribbed Belt",
        visualType: "belt",
        whatHappens: "Drives alternator, AC compressor & water pump. Heat hardens rubber ribs causing squeals or sudden charging/cooling loss; L15Z1 screw-type valve lash checked at 40k km.",
        diyDifficulty: "Moderate–Pro"
      },
      {
        id: "steering_rack_eps",
        name: "Steering Rack, Boots & EPS Guide Yoke",
        part3d: "steering_sys",
        intervalKm: 60000,
        severeKm: 40000,
        intervalMonths: 36,
        qty: "Rack Boots + Preload Yoke",
        spec: "Column Brushless EPS (No PS Fluid!)",
        visualType: "steering_eps",
        whatHappens: "2015 Mobilio uses Electric Power Steering (no hydraulic fluid!). Over uneven roads, the plastic rack-guide yoke wears (causing front steering rattle) and torn rack bellows let grit score the rack teeth.",
        diyDifficulty: "Moderate–Pro (re-grease rack teeth & set yoke preload + toe alignment)"
      },
      {
        id: "ball_joints_arms",
        name: "Lower Ball Joints, Tie-Rod Ends & Arm Bushings",
        part3d: "ball_joints",
        intervalKm: 80000,
        severeKm: 55000,
        intervalMonths: 48,
        qty: "2 Lower BJ + 2 Tie-Rod + 2 Link Stabil",
        spec: "51220-TE7 / MoS₂ Sealed Socket",
        visualType: "ball_joint",
        whatHappens: "Split neoprene dust boots let water wash out grease, corroding the chrome ball stud & PTFE socket (>1.5 mm play causes 'gluduk-gluduk' clunks over speed bumps & inner tire wear).",
        diyDifficulty: "Moderate–Pro (ball-joint separator + 4-wheel toe alignment)"
      },
      {
        id: "engine_mounts",
        name: "Hydraulic Engine Mount, Trans Mount & Torque Rod",
        part3d: "engine_mounts",
        intervalKm: 80000,
        severeKm: 60000,
        intervalMonths: 60,
        qty: "3 Mounts (RH Hyd + LH CVT + Rear Rod)",
        spec: "50820-TE7 RH Hydraulic + 50890 Torque Rod",
        visualType: "engine_mount",
        whatHappens: "Classic Mobilio 60–85k km wear item: the RH hydraulic mount's rubber dome collapses/leaks fluid and the lower torque-rod cracks, sending harsh vibration into the steering wheel at idle in D + AC ON!",
        diyDifficulty: "Moderate (support sump on wood block with floor jack)"
      },
      {
        id: "cv_axles_clutch",
        name: "CV Axle Boots & CVT DNR Start/Forward Clutch",
        part3d: "drivetrain_clutch",
        intervalKm: 80000,
        severeKm: 60000,
        intervalMonths: 48,
        qty: "4 CV Boots (Inner Tripod + Outer Rzeppa)",
        spec: "MoS₂ CV Grease + HCF-2 Wet Multi-Plate",
        visualType: "cv_clutch",
        whatHappens: "Cracked outer Rzeppa CV boots fling black grease onto the wheel well — dry 6-ball races click loudly on full-lock U-turns! Clean HCF-2 protects the internal DNR wet forward/reverse clutch plates.",
        diyDifficulty: "Moderate–Pro (32 mm axle nut torque 181 Nm)"
      },
      {
        id: "spark_plugs",
        name: "Iridium Spark Plugs",
        part3d: "spark_plugs",
        intervalKm: 100000,
        severeKm: 80000,
        intervalMonths: 60,
        qty: "4 pcs",
        spec: "NGK DIFR6D13 Iridium",
        visualType: "spark_plug",
        whatHappens: "Each plug fires ~120+ million times over 100,000 km! Eroded electrode gap (>1.35 mm) stresses ignition coils, causes idle stumble, and hurts fuel economy.",
        diyDifficulty: "Moderate (remove 4 coil-on-plug packs)"
      },
      {
        id: "coolant",
        name: "Radiator Long-Life Coolant",
        part3d: "radiator",
        intervalKm: 100000,
        severeKm: 80000,
        intervalMonths: 60,
        qty: "~4.6 L",
        spec: "Honda Type 2 Blue Premix",
        visualType: "coolant",
        whatHappens: "Factory fill rated up to 200k km/10 yr (then every 100k km/5 yr), though tropical workshops often refresh at 80–100k km as corrosion inhibitors deplete.",
        diyDifficulty: "Easy–Moderate (bleed air pockets thoroughly)"
      }
    ]
  },

  cx5_2014: {
    id: "cx5_2014",
    short: "CX-5",
    tireCircM: 2.26, // 225/65R17
    feat: { cvt: false, vtec: false, gdi: true, header421: true, rearDrum: false, awd: true, coolant: 0x16a34a, coolantDrop: 0x4ade80, coolantCss: "#16A34A", filter: 0x1e293b, filterCss: "#94A3B8", frame: 0xef4444, glass: 0xf87171, caliper: 0xdc2626, transFluid: 0x0ea5e9, transSolenoid: [0x38bdf8, 0x0284c7], transDrop: 0x0ea5e9, transPulse: 0x38bdf8,
      pins: { block: "SKYACTIV-G 13:1 DOHC Block", radiator: "27-Fin Radiator (FL22 Green)", tc: "SKYACTIV Multi-Plate Lock-Up TC", trans: "", drive: "Tripod/Rzeppa CVs & i-ACTIV AWD Clutch", brakes: "14-Ball Hub & 4-Wheel Discs" } },
    hud: { engine: "SKYACTIV-G 13:1 DOHC GDI", ratioTitle: "Shift & 6AT Gear", fluid: "Mazda Blue ATF-FZ", badge: "SKYACTIV-Drive 6AT", reverse: "Reverse: C3 + B2 Clamped", transBtn: "⚙️ Blue ATF-FZ Drain & Fill" },
    name: "2014 Mazda CX-5 (KE SKYACTIV)",
    badge: "6-Speed AT · Planetary & Wide Lock-Up",
    bodyType: "suv",
    accent: "#DC2626",
    fluidColorHex: "#0EA5E9", // Distinctive Blue Mazda ATF-FZ!
    coolantColorHex: "#16A34A", // Mazda FL22 Green
    summary: "Crossover SUV combining Mazda's high-compression 13:1 direct-injection SKYACTIV-G DOHC engine (with 4-2-1 exhaust header) and the FW6A-EL 6-speed SKYACTIV-Drive stepped planetary automatic.",
    specs: {
      engineCode: "PE-VPS 2.0L (or PY-VPS 2.5L) DOHC 16V SKYACTIV-G",
      displacement: "1,998 cc (155 hp / 200 Nm) · [2.5L: 2,488 cc, 184 hp / 250 Nm]",
      compression: "13.0 : 1 (Direct Fuel Injection + Cavity Pistons + 4-2-1 Header)",
      power: "155 hp (115 kW) @ 6,000 rpm [2.5L: 184 hp]",
      torque: "200 Nm @ 4,000 rpm [2.5L: 250 Nm]",
      redlineRpm: 6500,
      idleRpm: 650,
      transType: "AT6",
      transCode: "Mazda SKYACTIV-Drive FW6A-EL 6-Speed Automatic",
      ratiosLabel: "6 discrete planetary gears: 1st 3.552 · 2nd 2.022 · 3rd 1.452 · 4th 1.000 · 5th 0.708 · 6th 0.599",
      gearRatios: [3.552, 2.022, 1.452, 1.000, 0.708, 0.599],
      reverseRatio: 3.893,
      finalDrive: 4.325,
      lockupSpeedKmh: 10,
      drivetrain: "FWD (FW6A-EL) / i-ACTIV AWD option (FW6AX-EL)",
      brakes: "4-Wheel Discs (Front Ventilated Disc · Rear Solid Disc)",
      timingSystem: "Dual-Overhead-Cam Roller Timing Chain (oil-lubricated)",
      engineOilSpec: "Mazda Moly SAE 0W-20 (or 5W-30 API SN/SP, ILSAC GF-5/6)",
      engineOilCap: "4.2 L with filter (2.0L PE-VPS) / 4.5 L (2.5L PY-VPS). Mazda USA sheet says 4.0 / 4.3 L: fill by dipstick",
      transFluidSpec: "Mazda Genuine ATF-FZ ONLY (Distinctive Blue low-viscosity!)",
      transFluidCap: "3.5–4.0 L (drain & fill) / 7.8 L (total dry fill)",
      coolantSpec: "Mazda FL22 Long-Life Coolant (Dark Green, premixed)",
      coolantCap: "6.7–6.9 L total system",
      sparkPlugSpec: "Mazda PE5S-18-110 / NGK ILKAR7L11 Laser Iridium (4 pcs)",
      brakeFluidSpec: "DOT 3 or DOT 4 (~1.0 L complete flush)"
    },
    howTransWorks: [
      {
        title: "1. Compact Torque Converter + Ultra-Wide Lock-Up",
        detail: "Traditional automatics slush power through fluid most of the time. Mazda's FW6A-EL uses hydraulic fluid ONLY for initial launch (<10–12 km/h), then clamps a multi-plate wet lock-up clutch with torsional damper Springs for >80% of driving!"
      },
      {
        title: "2. Planetary Gearsets (Sun, Planets & Ring)",
        detail: "Instead of sliding gears like a manual or pulleys like a CVT, gears are always meshed in concentric orbits: a central Sun Gear, orbiting Planet Gears on a Carrier, and an outer Ring Gear."
      },
      {
        title: "3. Mechatronic Solenoids & Multi-Plate Clutches/Brakes",
        detail: "An internal electro-hydraulic valve body pressurizes specific wet clutch packs (C1–C3) and brake packs (B1–B2) to hold or lock different planetary members, creating 6 exact mechanical gear ratios."
      },
      {
        title: "4. Crisp Stepped Shifts & Engine Braking",
        detail: "Each upshift (1→2→3→4→5→6) drops engine RPM in a crisp step, delivering direct mechanical throttle response like a dual-clutch without low-speed jerkiness."
      }
    ],
    maintenance: [
      {
        id: "engine_oil",
        name: "SKYACTIV-G Engine Oil (0W-20)",
        part3d: "oil_pan",
        intervalKm: 10000,
        severeKm: 7500,
        intervalMonths: 12,
        qty: "4.2 L (2.0L) / 4.5 L (2.5L)",
        spec: "SAE 0W-20 Supra-X / API SP",
        visualType: "oil",
        whatHappens: "High-compression direct injection can introduce cold-start fuel dilution on short trips. Fresh 0W-20 protects dual VVT actuators and timing chain guides from stretch.",
        diyDifficulty: "Easy (undertray service flap + 8 mm hex / 17 mm drain plug)"
      },
      {
        id: "oil_filter",
        name: "SKYACTIV Spin-On Oil Filter",
        part3d: "oil_filter",
        intervalKm: 10000,
        severeKm: 7500,
        intervalMonths: 12,
        qty: "1 pc (PE01-14-302B)",
        spec: "Mazda SKYACTIV High-Flow",
        visualType: "oil_filter",
        whatHappens: "Important: SKYACTIV filters have a specific bypass pressure rating (no anti-drainback needed since vertical mount) — clogged filters trigger premature bypass flow.",
        diyDifficulty: "Easy (mounted vertically right next to oil pan!)"
      },
      {
        id: "cabin_filter",
        name: "Cabin Air Filter",
        part3d: "air_box",
        intervalKm: 25000,
        severeKm: 15000,
        intervalMonths: 24,
        qty: "1 pc (KD45-61-J6X)",
        spec: "Pleated Cabin Element",
        visualType: "air_filter",
        whatHappens: "Traps fine road PM2.5 and humidity spores before the HVAC evaporator core.",
        diyDifficulty: "Very Easy (drop glovebox tabs, slide straight out — 2 mins)"
      },
      {
        id: "brake_fluid",
        name: "Brake Fluid & 4-Wheel Disc Pads",
        part3d: "brakes",
        intervalKm: 40000,
        severeKm: 30000,
        intervalMonths: 24,
        qty: "~1.0 L",
        spec: "DOT 3 / DOT 4",
        visualType: "brake",
        whatHappens: "CX-5 runs 4-wheel disc brakes. Moisture-laden dark brake fluid corrodes ABS modulator valves and rear caliper pistons; inspect pad thickness (>3 mm).",
        diyDifficulty: "Moderate"
      },
      {
        id: "air_filter",
        name: "Engine Air Cleaner Filter",
        part3d: "air_box",
        intervalKm: 50000,
        severeKm: 30000,
        intervalMonths: 36,
        qty: "1 pc (PE07-13-3A0A)",
        spec: "High-Dust Panel Filter",
        visualType: "air_filter",
        whatHappens: "Keeps abrasive silica dust out of high-compression 13:1 cylinders and MAF sensor.",
        diyDifficulty: "Very Easy (2 clips on airbox lid)"
      },
      {
        id: "drive_belt",
        name: "Drive Belts & Hydraulic Tensioner",
        part3d: "belt_drive",
        intervalKm: 50000,
        severeKm: 40000,
        intervalMonths: 36,
        qty: "2 belts (Alt/AC + Stretch Water Pump)",
        spec: "6PK965 + 3PK798 Stretch",
        visualType: "belt",
        whatHappens: "Known KE CX-5 check: inspect the automatic belt tensioner damper for oil seepage and belts for cracking/fraying around 50–70k km!",
        diyDifficulty: "Moderate"
      },
      {
        id: "atf_fluid",
        name: "SKYACTIV-Drive Blue ATF-FZ",
        part3d: "transmission",
        intervalKm: 60000,
        severeKm: 50000,
        intervalMonths: 48,
        qty: "3.8 L drain & fill (+ pan strainer @ 100k)",
        spec: "Mazda Blue ATF-FZ Strictly",
        visualType: "atf_fz",
        whatHappens: "Brochures call ATF-FZ 'lifetime', but wide-range lock-up clutch friction sheds fine particles into the fluid. Changing every 60,000 km keeps shifts silky and protects valve-body solenoids!",
        diyDifficulty: "Moderate (dipstick under airbox bolted down; check at 50°C ATF temp)"
      },
      {
        id: "steering_rack_eps",
        name: "Rack-and-Pinion Boots, Inner Tie-Rods & EPS Column",
        part3d: "steering_sys",
        intervalKm: 60000,
        severeKm: 45000,
        intervalMonths: 48,
        qty: "2 Rack Bellows + Yoke Preload Check",
        spec: "SKYACTIV Column Brushless EPS (15.5:1)",
        visualType: "steering_eps",
        whatHappens: "2014 CX-5 KE uses high-ratio 15.5:1 Brushless Column EPS (no PS fluid!). Torn rack bellows let water corrode the polished rack bar; also check intermediate shaft U-joint splines for dry clunking.",
        diyDifficulty: "Moderate (grease intermediate slip-spline & inspect rack boots)"
      },
      {
        id: "ball_joints_arms",
        name: "Lower Control Arm Hydro-Bushings & Ball Joints",
        part3d: "ball_joints",
        intervalKm: 80000,
        severeKm: 60000,
        intervalMonths: 60,
        qty: "2 Lower Arms (KD35-34-300/350) + Sway Links",
        spec: "Sealed Lower Ball Joint + Rear Hydro-Bush",
        visualType: "ball_joint",
        whatHappens: "Known KE CX-5 wear point around 70–90k km: the large rear rubber control-arm compliance bushing tears and lower ball joint boots split, causing braking shimmy & pothole clunks.",
        diyDifficulty: "Moderate–Pro (torque control arm bolts at normal ride height!)"
      },
      {
        id: "engine_mounts",
        name: "RH Silicone-Fluid Engine Mount, LH AT Mount & Torque Rod",
        part3d: "engine_mounts",
        intervalKm: 90000,
        severeKm: 70000,
        intervalMonths: 60,
        qty: "3 Mounts (KF59-39-060 RH Hyd + LH + Rear)",
        spec: "Fluid-Filled RH Mount + Rear Torque Strut",
        visualType: "engine_mount",
        whatHappens: "High 13:1 compression idle pulses work the RH fluid-filled mount hard; when the rubber dome cracks and leaks dark silicone/glycol fluid, cabin vibration spikes in Drive at stoplights.",
        diyDifficulty: "Easy–Moderate (RH mount accessible beside coolant tank)"
      },
      {
        id: "cv_axles_clutch",
        name: "CV Joint Boots, PTU & i-ACTIV AWD Multi-Plate Clutch Oil",
        part3d: "drivetrain_clutch",
        intervalKm: 80000,
        severeKm: 60000,
        intervalMonths: 48,
        qty: "4 CV Boots (+ 0.45L PTU / 0.45L Rear Diff on AWD)",
        spec: "MoS₂ CV Grease · Hypoid 80W-90 GL-5 (AWD)",
        visualType: "cv_clutch",
        whatHappens: "Inspect inner Tripod & outer Rzeppa 6-ball CV boots for grease sling; on i-ACTIV AWD CX-5 trims, refresh PTU transfer & rear electromagnetic clutch-diff oil at 60–80k km to prevent bearing whine.",
        diyDifficulty: "Moderate"
      },
      {
        id: "spark_plugs",
        name: "Laser Iridium Spark Plugs",
        part3d: "spark_plugs",
        intervalKm: 120000,
        severeKm: 100000,
        intervalMonths: 72,
        qty: "4 pcs (PE5S-18-110)",
        spec: "NGK Laser Iridium 14 mm",
        visualType: "spark_plug",
        whatHappens: "13:1 high-compression direct injection demands strong, crisp ignition energy; worn gaps cause rough cold idle and reduced high-load efficiency.",
        diyDifficulty: "Easy–Moderate (14 mm thin-wall spark plug socket, torque 15–20 Nm)"
      },
      {
        id: "coolant",
        name: "FL22 Long-Life Engine Coolant",
        part3d: "radiator",
        intervalKm: 190000,
        severeKm: 120000,
        intervalMonths: 120,
        qty: "6.8 L",
        spec: "Mazda FL22 Green Premix",
        visualType: "coolant",
        whatHappens: "Factory FL22 lasts 10 years / 192,000 km first fill (then every 5 yrs / 96,000 km). Note: a 2014 CX-5 is now >10 years old, so its first FL22 coolant change is DUE by age even at low km!",
        diyDifficulty: "Easy–Moderate"
      }
    ]
  },

  mg_zs_lux: {
    id: "mg_zs_lux",
    short: "MG ZS",
    name: "MG ZS 1.5 Lux CVT (facelift)",
    tireCircM: 2.10, // 215/55R17
    badge: "CVT · Pulley & Steel Belt",
    bodyType: "suv",
    accent: "#EA580C",
    fluidColorHex: "#D9A441",
    coolantColorHex: "#EC4899",
    feat: { cvt: true, vtec: false, gdi: false, header421: false, rearDrum: false, awd: false, coolant: 0xec4899, coolantDrop: 0xf9a8d4, coolantCss: "#EC4899", filter: 0x334155, filterCss: "#FB923C", frame: 0xfb923c, glass: 0xfdba74, caliper: 0x64748b, transFluid: 0xd9a441, transSolenoid: [0xf59e0b, 0xb45309], transDrop: 0xd9a441, transPulse: 0xfcd34d,
      pins: { block: "1.5L DOHC 16V DVVT Block", radiator: "Radiator (OAT Coolant)", tc: "Torque Converter", trans: "Steel Belt & Pulleys (CVT)", drive: "CV Joints & Clutch Teaching Pod", brakes: "Hub & 4-Wheel Discs" } },
    hud: { engine: "1.5L DOHC DVVT", ratioTitle: "CVT Ratio (typical value)", fluid: "CVT Fluid", badge: "MG CVT", reverse: "Reverse Clutch Clamped", transBtn: "⚙️ CVT Fluid Drain & Fill" },
    summary: "Small front-wheel-drive SUV. A simple 1.5 litre engine without turbo works with a CVT: two pulleys and a steel belt instead of gears. The 3D model shows how this type of CVT works; it is not a drawing of MG's own gearbox. MG does not publish the CVT ratios, so the live ratio uses typical values.",
    specs: {
      engineCode: "1.5L DOHC 16V DVVT, port injection, inline-4",
      displacement: "1,498 cc (75.0 × 84.8 mm)",
      compression: "11.5 : 1 (multi-point port injection)",
      power: "114 PS (84 kW) @ 6,000 rpm",
      torque: "150 Nm @ 4,500 rpm",
      redlineRpm: 6400,
      idleRpm: 750,
      transType: "CVT",
      transCode: "CVT with manual (Tiptronic) mode",
      ratiosLabel: "Not published by MG. The simulator uses typical CVT values.",
      minRatio: 0.41,
      maxRatio: 2.53,
      finalDrive: 5.4,
      lockupSpeedKmh: 22,
      drivetrain: "Front-Wheel Drive (FWD)",
      brakes: "Front Ventilated Disc · Rear Solid Disc",
      timingSystem: "Not stated in the MG documents used here. Ask the dealer.",
      engineOilSpec: "ACEA C5 0W-20 (UK manual)",
      engineOilCap: "4.1 L",
      transFluidSpec: "CVT fluid. MG manuals name Shell SL-2100",
      transFluidCap: "amount not confirmed for this model",
      coolantSpec: "Glycol OAT",
      coolantCap: "5.4 L",
      sparkPlugSpec: "Match by VIN (type not in the owner's manual)",
      brakeFluidSpec: "DOT 4 (0.75 L)"
    },
    howTransWorks: [
      { title: "1. Smooth start", detail: "A fluid coupling between engine and gearbox lets the car creep and pull away without a clutch pedal. At speed it locks, so nothing slips." },
      { title: "2. Two pulleys, one steel belt", detail: "Each pulley is two cones. Squeeze the cones together and the belt rides high. Open them and it rides low. That changes the gearing." },
      { title: "3. No steps", detail: "Low speed: small front pulley, large rear pulley, strong pull. Highway: the other way round, low engine speed. In manual mode the computer holds fixed steps so it feels like gears." },
      { title: "4. What keeps it alive", detail: "Clean fluid of the right type, no hard starts when cold, and a full stop before changing between R and D." }
    ],
    maintenance: [
      {"id": "engine_oil", "name": "Engine Oil", "part3d": "oil_pan", "intervalKm": 10000, "severeKm": 5000, "intervalMonths": 12, "qty": "4.1 L", "spec": "ACEA C5 0W-20 (UK manual). Hot-climate markets may list another grade", "visualType": "oil", "whatHappens": "Old oil turns dark and thick. It stops protecting the bearings, timing chain and the variable valve timing.", "diyDifficulty": "Easy (once you can lift the car safely)", "guide": false},
      {"id": "oil_filter", "name": "Engine Oil Filter", "part3d": "oil_filter", "intervalKm": 10000, "severeKm": 5000, "intervalMonths": 12, "qty": "1 pc", "spec": "Filter for the 1.5 (match by VIN)", "visualType": "oil_filter", "whatHappens": "A full filter opens its bypass valve, and dirty oil goes round the engine.", "diyDifficulty": "Easy (change it with every oil change)", "guide": true},
      {"id": "cabin_filter", "name": "Cabin Air Filter", "part3d": "air_box", "intervalKm": 20000, "severeKm": 10000, "intervalMonths": 12, "qty": "1 pc", "spec": "Pleated or carbon", "visualType": "air_filter", "whatHappens": "Weak air flow, a wet smell and misted windows usually start here.", "diyDifficulty": "Very easy", "guide": true},
      {"id": "cvt_fluid", "name": "CVT Fluid", "part3d": "transmission", "intervalKm": 60000, "severeKm": 40000, "intervalMonths": 48, "qty": "Measure what drains, refill the same", "spec": "Shell SL-2100 is the CVT fluid MG manuals name. Confirm for your VIN", "visualType": "cvt_fluid", "whatHappens": "The fluid carries the grip between the steel belt and the pulleys. Worn or wrong fluid causes shudder and belt damage.", "diyDifficulty": "Workshop (level is set at a fixed fluid temperature)", "guide": true},
      {"id": "air_filter", "name": "Engine Air Filter", "part3d": "air_box", "intervalKm": 30000, "severeKm": 15000, "intervalMonths": 24, "qty": "1 pc", "spec": "Dry paper element", "visualType": "air_filter", "whatHappens": "A blocked filter costs power and fuel.", "diyDifficulty": "Very easy (box on top of the engine)", "guide": true},
      {"id": "brake_fluid", "name": "Brake Fluid, Pads & Discs", "part3d": "brakes", "intervalKm": 40000, "severeKm": 30000, "intervalMonths": 24, "qty": "0.75 L", "spec": "DOT 4", "visualType": "brake", "whatHappens": "Brake fluid takes up water from the air. Then it can boil on a long downhill and the pedal goes soft.", "diyDifficulty": "Moderate (two people, or a pressure bleeder)", "guide": true},
      {"id": "drive_belt", "name": "Accessory Belt", "part3d": "belt_drive", "intervalKm": 60000, "severeKm": 40000, "intervalMonths": 48, "qty": "1 belt", "spec": "Ribbed belt (match by VIN)", "visualType": "belt", "whatHappens": "It drives the alternator and the AC. If it breaks, the battery stops charging.", "diyDifficulty": "Moderate", "guide": true},
      {"id": "steering_rack_eps", "name": "Steering Rack, Boots & EPS", "part3d": "steering_sys", "intervalKm": 60000, "severeKm": 40000, "intervalMonths": 36, "qty": "Inspect", "spec": "Electric power steering, no fluid", "visualType": "steering_eps", "whatHappens": "A torn rack boot lets in water and grit. Knocks over small bumps are the first sign.", "diyDifficulty": "Inspect yourself, repair at a workshop", "guide": true},
      {"id": "ball_joints_arms", "name": "Ball Joints, Tie Rods & Arm Bushes", "part3d": "ball_joints", "intervalKm": 80000, "severeKm": 50000, "intervalMonths": 48, "qty": "Inspect", "spec": "MacPherson strut front, torsion beam rear", "visualType": "ball_joint", "whatHappens": "A torn boot lets the grease out. Play, clunks and uneven tyre wear follow.", "diyDifficulty": "Workshop (wheel alignment afterwards)", "guide": true},
      {"id": "engine_mounts", "name": "Engine & Gearbox Mounts", "part3d": "engine_mounts", "intervalKm": 80000, "severeKm": 60000, "intervalMonths": 60, "qty": "Inspect", "spec": "Rubber and hydraulic mounts", "visualType": "engine_mount", "whatHappens": "Vibration at idle in D with the AC on usually means a tired mount.", "diyDifficulty": "Moderate", "guide": true},
      {"id": "cv_axles_clutch", "name": "CV Joint Boots & CVT Clutch", "part3d": "drivetrain_clutch", "intervalKm": 80000, "severeKm": 50000, "intervalMonths": 48, "qty": "Inspect 4 boots", "spec": "CV joint grease", "visualType": "cv_clutch", "whatHappens": "A split boot throws grease on the wheel. A dry joint clicks on full lock.", "diyDifficulty": "Moderate to workshop", "guide": true},
      {"id": "spark_plugs", "name": "Spark Plugs", "part3d": "spark_plugs", "intervalKm": 60000, "severeKm": 40000, "intervalMonths": 48, "qty": "4 pcs", "spec": "Plug for the 1.5 (match by VIN)", "visualType": "spark_plug", "whatHappens": "A worn gap gives rough idle, weak pull and more fuel use.", "diyDifficulty": "Moderate", "guide": true},
      {"id": "coolant", "name": "Engine Coolant", "part3d": "radiator", "intervalKm": 100000, "severeKm": 80000, "intervalMonths": 60, "qty": "5.4 L", "spec": "Glycol OAT. Do not mix with other types", "visualType": "coolant", "whatHappens": "Old coolant lets the system rust and the engine run hot.", "diyDifficulty": "Easy to moderate (never open it hot)", "guide": true}
    ]
  }
};
