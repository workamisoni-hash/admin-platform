"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface SubpageData {
  title: string;
  tagline: string;
  subtagline: string;
  buttonText: string;
  imageUrl: string;
  description: string;
  bullets: string[];
  subservicesTitle: string;
  subservices: { label: string; icon: string; img: string }[];
}

const SUBPAGE_DATA: Record<string, SubpageData> = {
  "pcb-design": {
    title: "PCB Design & Layout Services",
    tagline: "High reliability PCBs",
    subtagline: "because failure is not an option",
    buttonText: "Instant Quote",
    imageUrl: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?w=800&auto=format&fit=crop&q=80",
    description: "As PCB manufacturer, We are uniquely qualified to work on your design.",
    bullets: [
      "We have over 17 year of design experience.",
      "We have in-house design, manufacturing & assembly.",
      "One Vendor saves you times & eases communication.",
      "We specialize in complex PCB Design & manufacturing.",
      "Our Services includes BOM support & component procurement."
    ],
    subservicesTitle: "PCB Design Services",
    subservices: [
      { label: "PCB Layout", icon: "🔌", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300" },
      { label: "Single sided PCB", icon: "⚙️", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" },
      { label: "Double Sided PCB", icon: "⚙️", img: "https://images.unsplash.com/photo-1563770660-32ff543888ab?w=300" },
      { label: "Multi Layer PCB", icon: "🌐", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" },
      { label: "Rigid PCB", icon: "🛡️", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" },
      { label: "Flex PCB", icon: "⚡", img: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300" },
      { label: "Rigid-Flex PCB", icon: "🎛️", img: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=300" }
    ]
  },
  "electronic-manufacturing": {
    title: "Electronic Manufacturing",
    tagline: "Precision EMS Assembly",
    subtagline: "delivering perfection at scale",
    buttonText: "Request Quote",
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=80",
    description: "Complete electronic manufacturing services from surface mount technology (SMT) to box-build assembly.",
    bullets: [
      "State-of-the-art high speed SMT assembly lines.",
      "Lead-free (RoHS) and leaded soldering capability.",
      "100% Automatic Optical Inspection (AOI) and X-ray validation.",
      "Experienced in aerospace, medical, and defense electronics.",
      "Full functional testing and burn-in services."
    ],
    subservicesTitle: "Manufacturing Capabilities",
    subservices: [
      { label: "SMT Assembly", icon: "🎛️", img: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=300" },
      { label: "Through-Hole Assembly", icon: "🔌", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" },
      { label: "Testing & Inspection", icon: "🔍", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" },
      { label: "Box Build Integration", icon: "📦", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" }
    ]
  },
  "design-engineering": {
    title: "Design & Engineering",
    tagline: "Innovative Product Engineering",
    subtagline: "transforming concepts into production-ready assets",
    buttonText: "Consult Our Engineers",
    imageUrl: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80",
    description: "End-to-end design and hardware engineering services utilizing modern CAD and layout tools.",
    bullets: [
      "Schematic capture and multi-layer board layout.",
      "Thermal simulation and signal integrity analysis.",
      "Mechanical packaging and enclosure integration.",
      "Design for Manufacturing (DFM) assessment.",
      "Firmware development for embedded microcontrollers."
    ],
    subservicesTitle: "Engineering Offerings",
    subservices: [
      { label: "Schematic Capture", icon: "✏️", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300" },
      { label: "DFM & DFT Reviews", icon: "⚙️", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" },
      { label: "Firmware Design", icon: "💻", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" },
      { label: "Thermal Analysis", icon: "🔥", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" }
    ]
  },
  "rapid-prototyping": {
    title: "Rapid Prototyping",
    tagline: "Fast-Turn Prototypes",
    subtagline: "bringing ideas to life in days",
    buttonText: "Upload BOM",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    description: "Accelerating your product release cycle with our high-speed prototyping assembly and verification.",
    bullets: [
      "24-to-48 hour quick-turn PCB layout and assembly.",
      "In-house laser stencil and automated pick-and-place.",
      "Prototype debugging, verification, and component sourcing.",
      "Low minimum order quantities (MOQ).",
      "Seamless transfer to volume production lines."
    ],
    subservicesTitle: "Prototyping Flow",
    subservices: [
      { label: "Quick-Turn Assembly", icon: "⚡", img: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=300" },
      { label: "3D Printing Enclosures", icon: "🖨️", img: "https://images.unsplash.com/photo-1563770660-32ff543888ab?w=300" },
      { label: "Functional Validation", icon: "🔍", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" }
    ]
  },
  "new-product-introduction": {
    title: "New Product Introduction",
    tagline: "Flawless NPI Execution",
    subtagline: "bridging development and mass scale production",
    buttonText: "Launch Product",
    imageUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80",
    description: "We coordinate structured NPI flows to verify testing limits, stencil tolerances, and component layouts.",
    bullets: [
      "Detailed DFMEA and PFMEA assessments.",
      "Design of test fixtures (ICT / FCT) for production lines.",
      "Validation of component stencil tolerances and solder parameters.",
      "First Article Inspection (FAI) reports.",
      "Process capability index (Cpk) tracking."
    ],
    subservicesTitle: "NPI Pillars",
    subservices: [
      { label: "DFM Optimization", icon: "⚙️", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" },
      { label: "Test Fixture Design", icon: "🔌", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" },
      { label: "FAI Certification", icon: "📋", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" }
    ]
  },
  "value-engineering": {
    title: "Value Engineering",
    tagline: "Cost & Design Optimization",
    subtagline: "re-engineering hardware to improve yield and reduce BOM costs",
    buttonText: "Reduce BOM Cost",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80",
    description: "Maximize margin and performance by analyzing your current board design for component obsolescence and layout bottlenecks.",
    bullets: [
      "Alternative component mapping to avoid supply chain blocks.",
      "Board size optimization and stack-up reduction.",
      "Obsolescence analysis and substitute validation.",
      "Assembly step reduction and visual yield improvement.",
      "Component footprint resizing and package rationalization."
    ],
    subservicesTitle: "Value Strategy",
    subservices: [
      { label: "BOM Scrubbing", icon: "📝", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300" },
      { label: "Obsolescence Planning", icon: "⏳", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" },
      { label: "Yield Engineering", icon: "📈", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" }
    ]
  },
  "supply-chain-management": {
    title: "Supply Chain Management",
    tagline: "Resilient Material Sourcing",
    subtagline: "global networks ensuring seamless component flow",
    buttonText: "Partner with Us",
    imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80",
    description: "End-to-end component procurement, inventory stocking, and logistics coordination.",
    bullets: [
      "Direct sourcing from global authorized franchise distributors.",
      "Buffer stock agreements for long lead-time components.",
      "Real-time market scanning for alternate packages.",
      "Component custom packaging and tray layout mapping.",
      "Secure warehousing and logistics integration."
    ],
    subservicesTitle: "Logistics Framework",
    subservices: [
      { label: "Global Procurement", icon: "🌐", img: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=300" },
      { label: "Buffer Stock Management", icon: "📦", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" },
      { label: "Alternate Cross-Reference", icon: "🔀", img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=300" }
    ]
  },
  "industrial-automation": {
    title: "Industrial Automation",
    tagline: "Automated Control Architectures",
    subtagline: "logic programming and panel assembly for smart factories",
    buttonText: "Consult Solutions Team",
    imageUrl: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=800&auto=format&fit=crop&q=80",
    description: "We build PLC panels, custom SCADA monitoring environments, and sensor integrations.",
    bullets: [
      "Logic programming for Allen Bradley, Siemens, and Modicon PLC networks.",
      "Custom UL-508A certified industrial control panels.",
      "SCADA database design and historical alarm logging.",
      "Sensor deployment and field wiring validation.",
      "Commissioning support (FAT/SAT)."
    ],
    subservicesTitle: "Automation Pillars",
    subservices: [
      { label: "PLC Logic Design", icon: "💻", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" },
      { label: "SCADA Infrastructure", icon: "📊", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=300" },
      { label: "Panel Assemblies", icon: "⚙️", img: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300" }
    ]
  },
  "product-design": {
    title: "Product Design",
    tagline: "Turnkey Product Innovation",
    subtagline: "conceptualizing, styling, and engineering beautiful products",
    buttonText: "Start Project",
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=80",
    description: "Transforming raw ideas into finished consumer or industrial products ready for deployment.",
    bullets: [
      "Industrial design, ergonomics, and styling concepts.",
      "Mechanical engineering and custom casing layout.",
      "Electrical schematic validation and PCB alignment.",
      "Low-run rapid prototyping and packaging design.",
      "Regulatory compliance mapping (CE / FCC / RoHS)."
    ],
    subservicesTitle: "Product Engineering Stages",
    subservices: [
      { label: "Industrial Styling", icon: "🎨", img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300" },
      { label: "Mechanical CAD", icon: "📐", img: "https://images.unsplash.com/photo-1563770660-32ff543888ab?w=300" },
      { label: "Regulatory Compliance", icon: "📋", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=300" }
    ]
  }
};

function getDynamicPageData(slug: string) {
  const parts = slug.split("/");
  const type = parts[0]; // "products" or "industries"
  const lastPart = parts[parts.length - 1];

  // Map to nice Title
  let title = lastPart
    .split("-")
    .map(word => {
      if (word === "bldc") return "BLDC";
      if (word === "mppt") return "MPPT";
      if (word === "iot") return "IoT";
      if (word === "iiot") return "IIoT";
      if (word === "gsm") return "GSM";
      if (word === "gps") return "GPS";
      if (word === "wifi") return "Wi-Fi";
      if (word === "rms") return "RMS";
      if (word === "pcb") return "PCB";
      if (word === "ev") return "EV";
      if (word.startsWith("1t") || word.startsWith("1n") || word.startsWith("1r") || word === "esp8266" || word === "esp32" || word === "sim800c" || word === "sim868" || word === "gsm206c" || word === "l208c") {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");

  if (title === "Single Phase Meter") title = "Single Phase Energy Meter (1-Ø)";
  if (title === "Three Phase Meter") title = "Three Phase Energy Meter (3-Ø)";
  if (title === "New Product Introduction") title = "New Product Introduction (NPI)";
  if (title === "Panel Printer") title = "2\" Panel Mount Thermal Printer";
  if (title === "Bluetooth Printer") title = "2\" Bluetooth Thermal Printer";
  if (title === "Lync L208c") title = "Lync L208C Module";
  if (title === "Gsm Gsm206c") title = "GSM-206C Module";
  if (title === "Gsm Sim868") title = "SIM868 Module";
  if (title === "Gsm Sim800c") title = "SIM800C Module";

  const isProduct = type === "products";
  const categoryLabel = isProduct ? "Products & Solutions" : "Industries We Serve";

  // Default values
  let tagline = isProduct ? "High-performance industrial solutions" : "Empowering sector operations with smart integration";
  let description = isProduct 
    ? `Our ${title} represents the pinnacle of engineering, designed to integrate seamlessly into industrial environments. Built with rigorous quality standards and premium components, it guarantees long-term durability and efficiency.` 
    : `Leon's Group delivers custom hardware, firmware, and software layers specifically designed for the ${title} sector. We optimize throughput, reliability, and security for critical operations.`;
  
  let icon = isProduct ? "🔌" : "🏢";
  let imageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800"; // Tech default
  
  let features = isProduct ? [
    "Industrial grade components for extreme temperature tolerance",
    "Optimized energy footprint with smart power saving modes",
    "Comprehensive connectivity interfaces (UART, I2C, SPI)",
    "Rigorous EMI/EMC compliance testing and qualification",
    "Seamless hardware-level support and custom firmware options"
  ] : [
    "End-to-end integration mapping from sensors to cloud dashboards",
    "High-reliability communication networks with fallbacks",
    "Compliance with international standards and security protocols",
    "Cost optimization through value engineering and BOM reviews",
    "14+ years of industrial sector engineering expertise"
  ];

  let specs: Record<string, string> = isProduct ? {
    "Operating Temp": "-40°C to +85°C",
    "Compliance": "CE, FCC, RoHS Compliant",
    "Interfaces": "UART, I2C, GPIO",
    "Power Input": "Low Power 3.3V - 5V DC",
    "Enclosure Options": "IP67 Waterproof available",
    "Origin": "Designed & Made in India"
  } : {
    "Domain Experience": "14+ Years",
    "Design Capabilities": "PCB, EMS, Firmware, Cloud",
    "Security": "TLS 1.3, Encrypted Storage",
    "Support Models": "NPI, Rapid Prototyping, Production",
    "Standards": "ISO 9001:2015 Certified",
    "Deployments": "Global installations"
  };

  // Specific overrides
  if (lastPart === "bldc-fan-driver") {
    tagline = "Sinusoidal vector control for high-efficiency ceiling fans";
    icon = "⚡";
    imageUrl = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800";
    features = [
      "Sensorless sinusoidal Field Oriented Control (FOC) motor drive",
      "Standby power consumption under 0.5 Watts",
      "Built-in RF/IR remote control receiver and smart speed controller",
      "Protections: Over-voltage, Over-current, Motor Stall, and Over-temp",
      "Designed to fit compact fan housings and ceiling hubs"
    ];
    specs = {
      "Input Voltage": "140V - 285V AC, 50/60Hz",
      "Rated Power": "35W max continuous",
      "Control Method": "FOC Vector Drive",
      "Speed Levels": "5 pre-configured speed steps",
      "Efficiency": "Over 90% at peak load"
    };
  } else if (lastPart === "fluid-dispenser-control") {
    tagline = "Precision calibration and timing control for fluids";
    icon = "💧";
    imageUrl = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800";
    features = [
      "High precision millisecond timing control for dispensing cycles",
      "Compatible with multiple pump architectures (Solenoid, Peristaltic)",
      "Supports external volumetric sensors and feedback flow meters",
      "RS-485 / Modbus protocol for machine integration",
      "Industrial isolation protection on all digital inputs/outputs"
    ];
    specs = {
      "Operating Input": "24V DC / 2A max load",
      "Dispensing Accuracy": "±0.5% dynamic tolerance",
      "Communication": "Modbus RTU over RS-485",
      "Output Channels": "4 high-side load channels",
      "Protection": "Optocoupler isolated lines"
    };
  } else if (lastPart.startsWith("bluetooth-")) {
    tagline = `Ultra-low power wireless communication module (${lastPart.split("-")[1].toUpperCase()})`;
    icon = "📶";
    imageUrl = "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800";
    features = [
      "Bluetooth Low Energy (BLE) v5.2 compliant system-on-chip",
      "Integrated trace antenna or external IPEX connector option",
      "Extremely low power deep sleep mode (< 2uA)",
      "On-board flash memory for custom profile storage",
      "Easy AT-command set interface for quick microcontroller integration"
    ];
    specs = {
      "RF Frequency": "2.402 GHz - 2.480 GHz",
      "Tx Power": "-20 dBm to +8 dBm adjustable",
      "Rx Sensitivity": "-96 dBm BLE mode",
      "Baud Rate": "9600 to 921600 bps",
      "Form Factor": "Castellated SMT edges"
    };
  } else if (lastPart.startsWith("wifi-")) {
    tagline = "High performance IoT Wi-Fi connectivity node";
    icon = "🌐";
    imageUrl = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800";
    features = [
      "Support for 802.11 b/g/n protocols with WPA3 security",
      "Integrated TCP/IP stack with sockets and HTTP client library",
      "FCC/CE/RoHS certified design for immediate market integration",
      "Low profile PCB format ideal for smart appliances and nodes",
      "Supports over-the-air (OTA) firmware upgrade protocols"
    ];
    specs = {
      "Wireless Standard": "802.11 b/g/n (2.4 GHz)",
      "Security": "WPA/WPA2/WPA3 Personal",
      "Interface Mode": "UART SPI, GPIO control",
      "Protocols": "TCP, UDP, HTTP, MQTT, HTTPS",
      "Voltage Level": "3.3V DC power domain"
    };
  } else if (lastPart.startsWith("gsm-")) {
    tagline = "Resilient cellular communication and tracking module";
    icon = "📡";
    imageUrl = "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=800";
    features = [
      "Quad-band GSM/GPRS engine for global network coverage",
      "Integrated high-sensitivity GPS receiver for location tracking",
      "Supports SIM cards with automatic carrier detection and handoff",
      "Low power sleep mode with hardware wake pins",
      "SMS, GPRS Data, Voice call, and audio processing capability"
    ];
    specs = {
      "Bands": "GSM 850/900/1800/1900 MHz",
      "GNSS Channels": "33 tracking / 99 acquisition",
      "Voltage": "3.4V - 4.4V DC operating",
      "GPRS Class": "Multi-slot Class 12/10",
      "GPS Accuracy": "< 2.5 meters CEP"
    };
  } else if (lastPart.includes("printer")) {
    tagline = "Ultra-fast thermal printing mechanism and driver";
    icon = "🖨️";
    imageUrl = "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=800";
    features = [
      "High-speed thermal line printing mechanism with auto-cutter option",
      "Multi-font and native barcode/QR code generation capability",
      "Supports Bluetooth, RS-232, and USB interfaces",
      "Paper-out and print-head overheating protection sensors",
      "Specially designed for handheld POS, kiosks, and transit tickets"
    ];
    specs = {
      "Print Method": "Direct Thermal Line",
      "Resolution": "8 dots/mm (203 DPI)",
      "Print Speed": "Up to 90 mm/sec",
      "Paper Width": "58mm (2 inches)",
      "Interface": "BLE v4.2 + USB Type-C"
    };
  } else if (lastPart.includes("meter")) {
    tagline = "High-accuracy smart billing energy monitoring platform";
    icon = "⚡";
    imageUrl = "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800";
    features = [
      "Active, reactive, and apparent energy billing measurement",
      "Tamper detection: cover open, neutral missing, bypass, earth-fault",
      "Equipped with Optical Port, RS-485, and wireless RF mesh communication",
      "Built-in load switch relay for remote disconnection capability",
      "Exceeds class 1.0 accuracy standards under severe voltage sags"
    ];
    specs = {
      "Accuracy Class": "Class 1.0 / Class 0.5S",
      "Current Range": "5(30)A, 10(60)A, 10(100)A",
      "Communication": "RF Mesh / GPRS / DLMS-COSEM",
      "Standard": "IS 13779 / IEC 62053-21",
      "Display": "Custom LCD backlit display"
    };
  } else if (lastPart === "fuel-dispensing-petroleum") {
    tagline = "Automated control cards and safety loops for oil retailers";
    icon = "⛽";
    imageUrl = "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?w=800";
    features = [
      "Intrinsically safe circuits (ATEX/IECEx compliant design constraints)",
      "High accuracy pulser interface with double pulse fraud detection",
      "Real-time database integration with wet-stock management software",
      "Solenoid valve control with preset batching configurations",
      "Robust EMI/EMC design to withstand forecourt interference"
    ];
    specs = {
      "Intrinsically Safe": "Ex ia / Ex ib compliant",
      "Flow Accuracy": "Within ±0.1% pulses",
      "Control Lines": "Dual-stage valve driver",
      "Interface": "RS-485 Modbus forecourt controller",
      "Power Grid": "180V - 260V AC backup loop"
    };
  } else if (lastPart === "ev-charging") {
    tagline = "AC/DC EV charger control blocks with smart OCPP billing";
    icon = "🔌";
    imageUrl = "https://images.unsplash.com/photo-1563770660-32ff543888ab?w=800";
    features = [
      "Full compliance with IEC 61851-1 EV charging protocol standards",
      "OCPP 1.6J and 2.0.1 protocol integration over cellular or ethernet",
      "On-board energy meter chip with active billing accuracy",
      "Dynamic load balancing across multi-charger installations",
      "Integrated leakage current sensor interface (6mA DC protection)"
    ];
    specs = {
      "Charging Standard": "IEC 61851 / SAE J1772",
      "OCPP Protocol": "1.6 JSON client embedded",
      "Interfaces": "Ethernet, Wi-Fi, 4G, CAN Bus",
      "AC Rating": "7.4kW (1-Ø), 22kW (3-Ø)",
      "Protections": "AC 30mA, DC 6mA Leakage"
    };
  }

  return { title, category: categoryLabel, tagline, description, icon, imageUrl, features, specs };
}

interface LeonsCustomSubpageProps {
  slug: string;
}

export default function LeonsCustomSubpage({ slug }: LeonsCustomSubpageProps) {
  const isDynamic = slug.startsWith("products/") || slug.startsWith("industries/");
  if (isDynamic) {
    const data = getDynamicPageData(slug);
    return (
      <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333", fontFamily: "'Inter', sans-serif" }}>
        {/* Dynamic Banner Breadcrumb */}
        <div style={{ background: "linear-gradient(to right, #f8fafc, #f1f5f9)", borderBottom: "1px solid rgba(0,0,0,0.04)", padding: "20px 0", marginBottom: "40px" }}>
          <div className="container d-flex justify-content-between align-items-center flex-wrap gap-2 text-start">
            <div>
              <span className="badge text-uppercase px-3 py-1 mb-2" style={{ background: "rgba(26,115,232,0.1)", color: "#1a73e8", fontWeight: "800", letterSpacing: "1px", fontSize: "10px", borderRadius: "4px" }}>
                {data.category}
              </span>
              <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>{data.title}</h1>
            </div>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none" style={{ color: "#64748b" }}>Home</Link></li>
                <li className="breadcrumb-item"><span style={{ color: "#64748b" }}>{data.category.split(" ")[0]}</span></li>
                <li className="breadcrumb-item active" style={{ color: "#113e79" }}>{data.title}</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="container py-3">
          <div className="row g-5 align-items-center">
            {/* Left: Image Box */}
            <div className="col-12 col-md-5">
              <div style={{
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
                border: "5px solid #fff",
                position: "relative"
              }}>
                <img
                  src={data.imageUrl}
                  alt={data.title}
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
                <div style={{
                  position: "absolute",
                  top: "16px",
                  right: "16px",
                  width: "50px",
                  height: "50px",
                  borderRadius: "50%",
                  background: "rgba(255, 255, 255, 0.9)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
                }}>
                  {data.icon}
                </div>
              </div>
            </div>

            {/* Right: Taglines and Actions */}
            <div className="col-12 col-md-7" style={{ textAlign: "left" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", color: "#3b82f6", display: "block", marginBottom: "8px" }}>
                SYSTEM PROFILE
              </span>
              <h2 style={{ fontSize: "36px", fontWeight: "900", color: "#113e79", marginBottom: "16px", lineHeight: "1.2" }}>
                {data.tagline}
              </h2>
              <p style={{ fontSize: "16px", color: "#475569", lineHeight: "1.7", marginBottom: "32px" }}>
                {data.description}
              </p>
              
              <Link
                href={`/site/leons-integration/contact?product=${encodeURIComponent(data.title)}`}
                style={{
                  background: "#1a73e8",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "14px 36px",
                  fontWeight: "700",
                  fontSize: "15px",
                  textDecoration: "none",
                  display: "inline-block",
                  boxShadow: "0 8px 24px rgba(26,115,232,0.3)",
                  transition: "all 0.2s"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.opacity = "0.95"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.opacity = "1"; }}
              >
                Inquire & Consult Engineers
              </Link>
            </div>
          </div>

          <div style={{ margin: "50px 0", position: "relative", height: "12px", background: "repeat-x url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"12\" viewBox=\"0 0 24 12\"><path d=\"M0 10 L6 2 L12 10 L18 2 L24 10\" fill=\"none\" stroke=\"%23cbd5e1\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>')" }} />

          <div className="row g-5">
            {/* Features list */}
            <div className="col-12 col-md-6" style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#0f172a", marginBottom: "24px" }}>
                Key Features & Capabilities
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {data.features.map((bullet, i) => (
                  <li key={i} style={{ marginBottom: "16px", display: "flex", gap: "12px", alignItems: "flex-start", fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    <span style={{
                      color: "#1a73e8",
                      background: "rgba(26,115,232,0.1)",
                      borderRadius: "50%",
                      width: "22px",
                      height: "22px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      fontSize: "12px",
                      fontWeight: "bold"
                    }}>✓</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Specs table */}
            <div className="col-12 col-md-6" style={{ textAlign: "left" }}>
              <h3 style={{ fontSize: "22px", fontWeight: "800", color: "#0f172a", marginBottom: "24px" }}>
                Technical Specification Grid
              </h3>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden" }}>
                {Object.entries(data.specs).map(([key, val], idx) => (
                  <div key={key} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "14px 20px",
                    borderBottom: idx === Object.keys(data.specs).length - 1 ? "none" : "1px solid #e2e8f0",
                    background: idx % 2 === 0 ? "#ffffff" : "#f8fafc",
                    fontSize: "14px"
                  }}>
                    <span style={{ fontWeight: "600", color: "#64748b" }}>{key}</span>
                    <span style={{ fontWeight: "700", color: "#0f172a" }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ margin: "50px 0", position: "relative", height: "12px", background: "repeat-x url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"12\" viewBox=\"0 0 24 12\"><path d=\"M0 10 L6 2 L12 10 L18 2 L24 10\" fill=\"none\" stroke=\"%23cbd5e1\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>')" }} />

          {/* Call to Action banner */}
          <div className="p-5 text-center mx-auto" style={{
            maxWidth: "800px",
            background: "linear-gradient(135deg, #f0f7ff 0%, #e0f2fe 100%)",
            borderRadius: "20px",
            border: "1px solid rgba(26,115,232,0.1)"
          }}>
            <h3 style={{ fontSize: "24px", fontWeight: "900", color: "#113e79", marginBottom: "12px" }}>
              Need a Customized Configuration?
            </h3>
            <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6", marginBottom: "28px" }}>
              Our dedicated engineering unit specializes in tailoring hardware features, communications layers, and casing architectures to match unique deployment constraints. Talk to us today.
            </p>
            <div style={{ display: "flex", gap: "15px", justifyContent: "center", flexWrap: "wrap" }}>
              <Link
                href={`/site/leons-integration/contact?product=${encodeURIComponent(data.title)}`}
                style={{
                  background: "#1a73e8",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "12px 32px",
                  fontWeight: "700",
                  fontSize: "14px",
                  textDecoration: "none",
                  boxShadow: "0 4px 14px rgba(26,115,232,0.2)"
                }}
              >
                Inquire Now
              </Link>
              <Link
                href="/site/leons-integration/services"
                style={{
                  background: "#ffffff",
                  color: "#1a73e8",
                  border: "1px solid #1a73e8",
                  borderRadius: "8px",
                  padding: "12px 32px",
                  fontWeight: "700",
                  fontSize: "14px",
                  textDecoration: "none"
                }}
              >
                View Services
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === "products") {
    const catalog = [
      {
        title: "Control Cards",
        icon: "🔌",
        desc: "State-of-the-art motor control loops, fluid dynamics timing boards, and intelligent charge tracking systems.",
        products: [
          { name: "BLDC Ceiling Fan Driver Card", slug: "bldc-fan-driver" },
          { name: "Fluid Dispenser Control Card", slug: "fluid-dispenser-control" },
          { name: "MPPT Charge Controller", slug: "mppt-charge-controller" }
        ]
      },
      {
        title: "Smart Energy",
        icon: "⚡",
        desc: "High-precision single and three-phase energy billing monitors featuring tamper detection and cell communication.",
        products: [
          { name: "Single Phase Energy Meter (1-Ø)", slug: "single-phase-meter" },
          { name: "Three Phase Energy Meter (3-Ø)", slug: "three-phase-meter" }
        ]
      },
      {
        title: "IoT & IIoT Modules",
        icon: "📡",
        desc: "Industrial-grade Bluetooth trace modules, cellular GSM/GPS systems, and fast WPA3 security Wi-Fi chipsets.",
        products: [
          { name: "Bluetooth 1T01 Module", slug: "bluetooth-1t01" },
          { name: "Bluetooth 1T02 Module", slug: "bluetooth-1t02" },
          { name: "Bluetooth 1N01 Module", slug: "bluetooth-1n01" },
          { name: "GSM SIM800C Module", slug: "gsm-sim800c" },
          { name: "GSM SIM868 Module", slug: "gsm-sim868" },
          { name: "Wi-Fi SMWT-1E Module", slug: "wifi-smwt-1e" },
          { name: "Wi-Fi ESP8266 Module", slug: "wifi-esp8266" },
          { name: "Wi-Fi ESP32 Module", slug: "wifi-esp32" }
        ]
      },
      {
        title: "Renewable Energy Solutions",
        icon: "☀️",
        desc: "Comprehensive solar trackers, high-power MPPT grids, smart backup loops, and automated solar pump controls.",
        products: [
          { name: "Solar Energy Systems", slug: "solar-systems" },
          { name: "MPPT Controllers", slug: "mppt-controllers" },
          { name: "Smart Energy Monitoring", slug: "smart-monitoring" },
          { name: "Renewable Energy Automation", slug: "renewable-automation" }
        ]
      },
      {
        title: "Lighting Solutions",
        icon: "💡",
        desc: "Commercial lighting controller architectures, high-efficiency industrial lamps, and smart streetlighting platforms.",
        products: [
          { name: "Smart Lighting Controllers", slug: "smart-lighting" },
          { name: "Industrial Lighting Solutions", slug: "industrial-lighting" },
          { name: "Energy Efficient Lighting Systems", slug: "energy-efficient-lighting" }
        ]
      },
      {
        title: "Thermal Printing Solutions",
        icon: "🖨️",
        desc: "Ultra-fast thermal printing mechanisms, bluetooth transit ticketing systems, and panel-mount billing integrations.",
        products: [
          { name: "2\" Bluetooth Thermal Printer", slug: "bluetooth-printer" },
          { name: "2\" Panel Mount Thermal Printer", slug: "panel-mount-printer" }
        ]
      }
    ];

    return (
      <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333", fontFamily: "'Inter', sans-serif" }}>
        {/* Banner Breadcrumb Hero */}
        <div style={{ background: "linear-gradient(135deg, #091e3a 0%, #113e79 50%, #1a73e8 100%)", padding: "60px 0", color: "#ffffff", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px)", backgroundSize: "20px 20px", opacity: 0.8 }} />
          <div className="container position-relative z-index-2 text-start">
            <nav aria-label="breadcrumb" className="mb-3">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none text-white-50">Home</Link></li>
                <li className="breadcrumb-item active text-white" aria-current="page">Products & Solutions</li>
              </ol>
            </nav>
            <h1 className="display-4 fw-extrabold text-white mb-2" style={{ letterSpacing: "-1px", fontWeight: 900 }}>
              Products & <span style={{ background: "linear-gradient(135deg, #60a5fa 0%, #38bdf8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Solutions</span>
            </h1>
            <p className="lead text-white-50 mb-0" style={{ fontWeight: 500, fontSize: "1.1rem", maxWidth: "700px" }}>
              Explore our comprehensive industrial portfolio spanning control cards, IoT modules, smart metering, and automated power management systems.
            </p>
          </div>
        </div>

        {/* Directory Grid */}
        <div className="container py-5 mt-4">
          <div className="row g-4">
            {catalog.map((cat, idx) => (
              <div key={idx} className="col-12 col-md-6 col-lg-4 text-start">
                <div style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "20px",
                  padding: "30px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.03)",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 20px 25px -5px rgba(0,0,0,0.06)";
                  e.currentTarget.style.borderColor = "#3b82f6";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.03)";
                  e.currentTarget.style.borderColor = "#e2e8f0";
                }}>
                  <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: "rgba(59,130,246,0.1)", color: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", marginBottom: "20px" }}>
                    {cat.icon}
                  </div>
                  <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>
                    {cat.title}
                  </h3>
                  <p style={{ fontSize: "13.5px", color: "#64748b", lineHeight: "1.6", marginBottom: "24px", flexGrow: 1 }}>
                    {cat.desc}
                  </p>
                  
                  <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {cat.products.map((p, pIdx) => (
                      <Link key={pIdx} href={`/site/leons-integration/products/${p.slug}`} style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 12px",
                        background: "#f8fafc",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#475569",
                        textDecoration: "none",
                        transition: "all 0.2s"
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#eff6ff"; e.currentTarget.style.color = "#1a73e8"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#475569"; }}>
                        <span>{p.name}</span>
                        <span>→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── ABOUT US PAGE ───
  if (slug === "about") {
    return (
      <div className="leons-about-wrapper" style={{ paddingBottom: "80px" }}>
        <style dangerouslySetInnerHTML={{ __html: `
          .leons-about-wrapper {
            background-color: #ffffff;
            color: #1e293b;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            overflow-x: hidden;
          }
          .leons-gradient-bg {
            background: linear-gradient(135deg, #091e3a 0%, #113e79 50%, #1a73e8 100%);
            position: relative;
            color: #ffffff;
          }
          .leons-gradient-bg::before {
            content: "";
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
            background-size: 20px 20px;
            opacity: 0.8;
          }
          .leons-about-hero-glow {
            position: absolute;
            top: -50%;
            right: -20%;
            width: 600px;
            height: 600px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0) 70%);
            filter: blur(80px);
            pointer-events: none;
          }
          .leons-text-gradient {
            background: linear-gradient(135deg, #60a5fa 0%, #38bdf8 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .leons-section-title {
            font-size: 2.25rem;
            font-weight: 900;
            color: #0f172a;
            letter-spacing: -0.025em;
            line-height: 1.25;
          }
          .leons-section-subtitle {
            font-size: 0.85rem;
            font-weight: 800;
            color: #3b82f6;
            letter-spacing: 0.15em;
            text-transform: uppercase;
          }
          .leons-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px -1px rgba(0, 0, 0, 0.02);
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            height: 100%;
            display: flex;
            flex-direction: column;
            position: relative;
            overflow: hidden;
          }
          .leons-card:hover {
            transform: translateY(-6px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 10px -5px rgba(0, 0, 0, 0.03);
            border-color: #3b82f6;
          }
          .leons-icon-container {
            width: 50px;
            height: 50px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            margin-bottom: 20px;
            transition: all 0.3s;
          }
          .leons-card:hover .leons-icon-container {
            transform: scale(1.05) rotate(4deg);
          }
          .leons-grid-bg {
            background-image: radial-gradient(#e2e8f0 1px, transparent 1px);
            background-size: 24px 24px;
          }
          .leons-image-wrapper {
            position: relative;
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
            border: 5px solid #fff;
          }
          .leons-image-wrapper img {
            transition: transform 0.5s ease;
          }
          .leons-image-wrapper:hover img {
            transform: scale(1.03);
          }
          .leons-team-img-wrapper {
            position: relative;
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
            border: 5px solid #fff;
          }
          .leons-badge-gold {
            background: #fffbeb;
            color: #d97706;
            border: 1px solid #fef3c7;
          }
          .leons-expertise-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 18px;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 16px;
            height: 100%;
          }
          .leons-expertise-card:hover {
            border-color: #3b82f6;
            box-shadow: 0 8px 16px rgba(59, 130, 246, 0.05);
            transform: translateY(-2px);
          }
          .leons-expertise-icon {
            width: 44px;
            height: 44px;
            border-radius: 8px;
            background: #eff6ff;
            color: #3b82f6;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            flex-shrink: 0;
          }
          .leons-value-item {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 12px;
            display: flex;
            align-items: flex-start;
            gap: 16px;
            transition: all 0.3s;
          }
          .leons-value-item:hover {
            background: #ffffff;
            border-color: #10b981;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.05);
            transform: translateX(4px);
          }
          .leons-value-check {
            width: 24px;
            height: 24px;
            border-radius: 50%;
            background: #d1fae5;
            color: #059669;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 800;
            flex-shrink: 0;
            margin-top: 2px;
          }
          .leons-about-cta {
            background: linear-gradient(135deg, #091e3a 0%, #113e79 100%);
            border-radius: 24px;
            padding: 70px 30px;
            position: relative;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(17, 62, 121, 0.2);
            color: #ffffff;
          }
          .leons-about-cta::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
            background-size: 24px 24px;
            pointer-events: none;
          }
          .leons-cta-btn {
            background: #22c55e;
            color: #ffffff;
            font-weight: 700;
            padding: 14px 40px;
            border-radius: 50px;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s ease;
            box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
            border: 2px solid #22c55e;
          }
          .leons-cta-btn:hover {
            background: #16a34a;
            border-color: #16a34a;
            transform: translateY(-3px);
            box-shadow: 0 12px 24px rgba(34, 197, 94, 0.4);
            color: #ffffff;
          }
        `}} />

        {/* Banner Breadcrumb Hero */}
        <div className="leons-gradient-bg py-5 position-relative">
          <div className="leons-about-hero-glow"></div>
          <div className="container position-relative z-index-2 py-4">
            <div className="row align-items-center">
              <div className="col-12 col-md-8 text-start">
                <nav aria-label="breadcrumb" className="mb-3">
                  <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                    <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none text-white-50">Home</Link></li>
                    <li className="breadcrumb-item active text-white" aria-current="page">About Us</li>
                  </ol>
                </nav>
                <h1 className="display-4 fw-extrabold text-white mb-2" style={{ letterSpacing: "-1px", fontWeight: 900 }}>
                  About <span className="leons-text-gradient">Leons Group</span>
                </h1>
                <p className="lead text-white-50 mb-0" style={{ fontWeight: 500, fontSize: "1.1rem" }}>
                  14+ Years of Engineering Excellence, Resilience, and Technology Innovation
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Innovating Technology Intro */}
        <div className="container py-5 mt-4">
          <div className="row g-5 align-items-center">
            <div className="col-12 col-lg-5">
              <div className="leons-image-wrapper">
                <img
                  src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80"
                  alt="Leons Engineering R&D Center"
                  className="img-fluid w-100"
                  style={{ display: "block", maxHeight: "450px", objectFit: "cover" }}
                />
                <div style={{
                  position: "absolute",
                  bottom: "20px",
                  right: "20px",
                  background: "rgba(9, 30, 58, 0.95)",
                  backdropFilter: "blur(8px)",
                  padding: "12px 20px",
                  borderRadius: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#ffffff",
                  textAlign: "left"
                }}>
                  <div style={{ fontSize: "22px", fontWeight: "900", color: "#3b82f6", lineHeight: "1" }}>14+</div>
                  <div style={{ fontSize: "10px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: "#94a3b8", marginTop: "4px" }}>Years Experience</div>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-7 text-start">
              <span className="leons-section-subtitle mb-2 d-block">
                WHO WE ARE
              </span>
              <h2 className="leons-section-title mb-4">
                Innovating Technology.<br />Empowering Industries.
              </h2>
              <div style={{ height: "4px", width: "60px", background: "#3b82f6", marginBottom: "30px", borderRadius: "2px" }} />
              <p style={{ fontSize: "15.5px", lineHeight: "1.8", color: "#475569", marginBottom: "20px", fontWeight: "500" }}>
                At Leons Group, we are driven by innovation, engineering excellence, and a passion for solving real-world challenges. With over 14 years of industry experience, we have built a strong reputation for delivering advanced technology solutions across electronics manufacturing, renewable energy, IoT, automation, software development, and product engineering.
              </p>
              <p style={{ fontSize: "14.5px", lineHeight: "1.8", color: "#64748b", marginBottom: 0 }}>
                Our strength lies in combining research, design, manufacturing, and software expertise under one roof, enabling us to create reliable, scalable, and future-ready solutions for businesses worldwide.
              </p>
            </div>
          </div>
        </div>

        {/* What Defines Us */}
        <div style={{ backgroundColor: "#f8fafc", padding: "80px 0", borderTop: "1px solid #f1f5f9", borderBottom: "1px solid #f1f5f9" }} className="leons-grid-bg">
          <div className="container">
            <div className="text-center mb-5">
              <span className="leons-section-subtitle mb-2 d-block">CORE VALUES</span>
              <h3 className="leons-section-title">What Defines Us?</h3>
              <div style={{ height: "4px", width: "50px", background: "#3b82f6", margin: "16px auto", borderRadius: "2px" }} />
            </div>
            
            <div className="row g-4">
              {[
                {
                  title: "Resilience",
                  desc: "In an industry where countless startups struggle to survive, we have continuously evolved and grown for over 14 years. Through strategic partnerships, global collaborations, and an unwavering commitment to quality, we have established a strong niche in the market.",
                  icon: (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: "24px", height: "24px" }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                    </svg>
                  ),
                  iconBg: "#ecfdf5",
                  iconColor: "#10b981",
                  img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80"
                },
                {
                  title: "Passion for Technology",
                  desc: "Technology is at the heart of everything we do. As a true manufacturing-focused organization with extensive R&D capabilities, we constantly explore innovative solutions and emerging technologies to create meaningful impact.",
                  icon: (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: "24px", height: "24px" }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                    </svg>
                  ),
                  iconBg: "#eff6ff",
                  iconColor: "#3b82f6",
                  img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80"
                },
                {
                  title: "Determined Innovation",
                  desc: "Our success is built on a culture of curiosity, problem-solving, and continuous improvement. We believe every challenge presents an opportunity to innovate and deliver better outcomes for our customers.",
                  icon: (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: "24px", height: "24px" }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  ),
                  iconBg: "#fef3c7",
                  iconColor: "#d97706",
                  img: "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=600&q=80"
                },
                {
                  title: "Out-of-the-Box Thinking",
                  desc: "We embrace unconventional approaches and challenge traditional methods. Our team thrives on creativity and innovation, enabling us to develop unique solutions that others often consider impossible.",
                  icon: (
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ width: "24px", height: "24px" }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                    </svg>
                  ),
                  iconBg: "#f5f3ff",
                  iconColor: "#8b5cf6",
                  img: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80"
                }
              ].map((item, idx) => (
                <div key={idx} className="col-12 col-md-6 col-lg-3">
                  <div className="leons-card text-start">
                    <div style={{ height: "130px", overflow: "hidden", borderRadius: "12px", marginBottom: "20px" }}>
                      <img src={item.img} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                    <div className="leons-icon-container" style={{ background: item.iconBg, color: item.iconColor }}>
                      {item.icon}
                    </div>
                    <h4 style={{ fontSize: "1.05rem", fontWeight: "800", color: "#0f172a", marginBottom: "10px" }}>{item.title}</h4>
                    <p style={{ fontSize: "13px", lineHeight: "1.6", color: "#475569", margin: 0 }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pillars: Vision, Aspiration, Belief, USP */}
        <div className="container py-5 mt-4">
          <div className="row g-5">
            {/* Column 1: Vision & Aspiration */}
            <div className="col-12 col-lg-6 text-start">
              <div className="p-4 p-md-5 h-100" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.02)" }}>
                <div style={{ borderRadius: "16px", overflow: "hidden", marginBottom: "30px", height: "180px" }}>
                  <img
                    src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=800&q=80"
                    alt="Sustainable energy and banking automation"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                
                {/* Vision */}
                <div className="mb-5">
                  <span className="leons-section-subtitle mb-2 d-block">FUTURE OUTLOOK</span>
                  <h4 style={{ fontSize: "1.6rem", fontWeight: "900", color: "#0f172a", marginBottom: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ color: "#3b82f6", display: "inline-flex" }}>
                      <svg style={{ width: "24px", height: "24px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                      </svg>
                    </span>
                    Our Vision
                  </h4>
                  <p style={{ fontSize: "14.5px", lineHeight: "1.7", color: "#475569", marginBottom: "16px", fontWeight: "500" }}>
                    We aspire to become a globally recognized leader in innovation, engineering excellence, and practical technology implementation.
                  </p>
                  <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#64748b" }}>
                    By focusing on Financial Inclusion, Smart Banking Solutions, Retail Automation, Dairy Automation, Renewable Energy, and Industry 4.0 technologies, we aim to contribute to India&apos;s growth while creating sustainable solutions that benefit communities and businesses alike.
                  </p>
                </div>
                
                {/* Aspiration */}
                <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "30px" }}>
                  <h4 style={{ fontSize: "1.4rem", fontWeight: "900", color: "#0f172a", marginBottom: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ color: "#10b981", display: "inline-flex" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"></path>
                      </svg>
                    </span>
                    Our Aspiration
                  </h4>
                  <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#475569", margin: 0 }}>
                    Our goal is to transform ideas into impactful solutions that improve operational efficiency, enhance productivity, and create measurable value for our customers across industries.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Column 2: Belief & USP */}
            <div className="col-12 col-lg-6 text-start">
              <div className="p-4 p-md-5 h-100" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.02)" }}>
                <div style={{ borderRadius: "16px", overflow: "hidden", marginBottom: "30px", height: "180px" }}>
                  <img
                    src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80"
                    alt="Precision hardware quality engineering"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                
                {/* Belief */}
                <div className="mb-5">
                  <span className="leons-section-subtitle mb-2 d-block">OUR STANDARDS</span>
                  <h4 style={{ fontSize: "1.6rem", fontWeight: "900", color: "#0f172a", marginBottom: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ color: "#d97706", display: "inline-flex" }}>
                      <svg style={{ width: "24px", height: "24px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4"></path>
                      </svg>
                    </span>
                    Our Belief
                  </h4>
                  <p style={{ fontSize: "14.5px", lineHeight: "1.7", color: "#475569", marginBottom: "16px", fontWeight: "500" }}>
                    We firmly believe that exceptional products do not require aggressive marketing—they speak for themselves through quality, reliability, and performance.
                  </p>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <span className="badge leons-badge-gold px-3 py-2" style={{ fontWeight: 800, fontSize: "10px", letterSpacing: "1px", borderRadius: "6px" }}>MAKE IN INDIA</span>
                    <span className="badge leons-badge-gold px-3 py-2" style={{ fontWeight: 800, fontSize: "10px", letterSpacing: "1px", borderRadius: "6px" }}>ZERO DEFECT</span>
                    <span className="badge leons-badge-gold px-3 py-2" style={{ fontWeight: 800, fontSize: "10px", letterSpacing: "1px", borderRadius: "6px" }}>ZERO EFFECT</span>
                  </div>
                  <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#64748b" }}>
                    Inspired by the vision of &quot;Make in India&quot; and &quot;Zero Defect, Zero Effect,&quot; we continuously invest in backward integration, manufacturing excellence, and sustainable innovation to deliver world-class products and services.
                  </p>
                </div>
                
                {/* USP */}
                <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "30px" }}>
                  <h4 style={{ fontSize: "1.4rem", fontWeight: "900", color: "#0f172a", marginBottom: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ color: "#8b5cf6", display: "inline-flex" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
                      </svg>
                    </span>
                    Our USP
                  </h4>
                  <p style={{ fontSize: "14px", lineHeight: "1.7", color: "#475569", margin: 0 }}>
                    What sets us apart is our <strong>research-driven approach</strong>. Rather than being limited to a specific product category, we focus on understanding challenges, identifying opportunities, and designing customized solutions tailored to each customer&apos;s unique requirements. This flexibility enables us to create innovative solutions that deliver long-term business value.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Motto & Core Expertise */}
        <div style={{ backgroundColor: "#f8fafc", padding: "80px 0", borderTop: "1px solid #f1f5f9" }} className="leons-grid-bg">
          <div className="container">
            <div className="row g-5">
              {/* Left Column: Motto */}
              <div className="col-12 col-lg-6 text-start">
                <span className="leons-section-subtitle mb-2 d-block">GUIDING PRINCIPLE</span>
                <h3 className="leons-section-title mb-4" style={{ fontSize: "2rem" }}>
                  Our Motto
                </h3>
                <div className="p-4 p-md-5 mb-4" style={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.01)" }}>
                  <h4 style={{ fontSize: "1.3rem", fontWeight: "900", color: "#113e79", marginBottom: "16px" }}>
                    Simplifying Industry Through Innovation
                  </h4>
                  <p style={{ fontSize: "14.5px", lineHeight: "1.75", color: "#475569", marginBottom: "16px" }}>
                    We design and develop customized hardware and software solutions that simplify operations, improve efficiency, and accelerate growth.
                  </p>
                  <p style={{ fontSize: "14.5px", lineHeight: "1.75", color: "#64748b", marginBottom: 0 }}>
                    Our systems are designed to be intuitive, user-friendly, and reliable—ensuring that even first-time users can operate them with confidence.
                  </p>
                </div>
                <div className="leons-image-wrapper">
                  <img
                    src="https://images.unsplash.com/photo-1591453089816-0fbb971b454c?auto=format&fit=crop&w=800&q=80"
                    alt="Simplifying operations through clean design"
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
              </div>
              
              {/* Right Column: Core Expertise */}
              <div className="col-12 col-lg-6 text-start">
                <span className="leons-section-subtitle mb-2 d-block">WHAT WE DO BEST</span>
                <h3 className="leons-section-title mb-4" style={{ fontSize: "2rem" }}>
                  Our Core Expertise
                </h3>
                
                <div className="row g-3">
                  {[
                    { label: "Thermal Printing Solutions", icon: "🖨️" },
                    { label: "Metering Solutions", icon: "📊" },
                    { label: "Renewable Energy Solutions", icon: "☀️" },
                    { label: "IoT Solutions", icon: "🌐" },
                    { label: "Software Development", icon: "💻" },
                    { label: "PCB Design & Engineering", icon: "🔌" },
                    { label: "Industrial Automation", icon: "⚙️" },
                    { label: "Product Development", icon: "🛠️" }
                  ].map((item, idx) => (
                    <div key={idx} className="col-12 col-sm-6">
                      <div className="leons-expertise-card">
                        <div className="leons-expertise-icon">
                          {item.icon}
                        </div>
                        <span style={{ fontSize: "14px", fontWeight: "700", color: "#0f172a" }}>
                          {item.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How We Create Value */}
        <div className="container py-5 mt-5">
          <div className="text-center mb-5">
            <span className="leons-section-subtitle mb-2 d-block">OUR ADVANTAGE</span>
            <h3 className="leons-section-title">How We Create Value</h3>
            <div style={{ height: "4px", width: "50px", background: "#10b981", margin: "16px auto", borderRadius: "2px" }} />
            <p className="text-muted mx-auto" style={{ maxWidth: "600px", fontSize: "14.5px" }}>
              We build long-term relationships by prioritizing client requirements and engineering robust, scalable solutions.
            </p>
          </div>
          
          <div className="row justify-content-center">
            <div className="col-12 col-lg-8 text-start">
              {[
                { title: "Flexible and scalable designs", desc: "Designs that evolve as your business and technology requirements grow." },
                { title: "Deep understanding of client requirements", desc: "We listen, analyze, and build exactly what your operational environment needs." },
                { title: "Agile development methodology", desc: "Fast iterations, rapid prototyping, and continuous validation cycles." },
                { title: "Transparent communication throughout projects", desc: "Direct engineering contact, clear roadmaps, and regular status updates." },
                { title: "Reliability and continuous improvement", desc: "Continuous improvement metrics ensure our systems run without downtime." },
                { title: "Simple yet durable engineering solutions", desc: "Avoiding unnecessary complexity to focus on lifespan and reliability." },
                { title: "Cost-effective innovation", desc: "Optimal value engineering to reduce BOM costs while maintaining high quality." }
              ].map((item, idx) => (
                <div key={idx} className="leons-value-item">
                  <div className="leons-value-check">✓</div>
                  <div>
                    <h5 style={{ margin: "0 0 4px 0", fontSize: "14.5px", fontWeight: "800", color: "#0f172a" }}>{item.title}</h5>
                    <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>{item.desc}</p>
                  </div>
                </div>
              ))}
              
              <div className="p-4 mt-4 text-center" style={{ backgroundColor: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "16px" }}>
                <p style={{ fontSize: "14px", fontWeight: "600", color: "#065f46", margin: 0, fontStyle: "italic" }}>
                  &ldquo;Our solutions integrate seamlessly into existing business operations without disrupting workflows, ensuring maximum efficiency and faster adoption.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Our Team Section */}
        <div style={{ backgroundColor: "#f8fafc", padding: "80px 0", borderTop: "1px solid #f1f5f9" }} className="leons-grid-bg">
          <div className="container">
            <div className="row g-5 align-items-center">
              <div className="col-12 col-lg-6 text-start">
                <span className="leons-section-subtitle mb-2 d-block">THE PEOPLE BEHIND LEONS</span>
                <h3 className="leons-section-title mb-4">Our Team</h3>
                <p style={{ fontSize: "15.5px", lineHeight: "1.8", color: "#475569", marginBottom: "20px", fontWeight: "500" }}>
                  Our success is powered by a talented team of engineers, developers, designers, and industry specialists from diverse backgrounds.
                </p>
                <p style={{ fontSize: "14.5px", lineHeight: "1.8", color: "#64748b", marginBottom: 0 }}>
                  Together, we bring technical expertise, innovation, and practical problem-solving skills to deliver intelligent solutions that help businesses grow and succeed.
                </p>
              </div>
              
              <div className="col-12 col-lg-6">
                <div className="leons-team-img-wrapper">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                    alt="Leons Engineering Team at work"
                    style={{ width: "100%", height: "auto", display: "block" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Building the future bottom CTA */}
        <div className="container py-5 my-4">
          <div className="leons-about-cta text-center">
            <h3 style={{ fontSize: "2.25rem", fontWeight: "900", marginBottom: "16px" }}>
              Building the Future Together
            </h3>
            <p style={{ fontSize: "1.1rem", maxWidth: "700px", margin: "0 auto 36px", opacity: 0.9, lineHeight: "1.8" }}>
              As technology continues to evolve, Leons Group remains committed to driving innovation, enabling digital transformation, and creating sustainable solutions that empower industries, businesses, and communities worldwide.
            </p>
            <Link href="/site/leons-integration/contact" className="leons-cta-btn">
              Let&apos;s Build Together
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── CONTACT US PAGE ───
  if (slug === "contact") {
    // Form state variables
    const [formData, setFormData] = useState({
      name: "",
      email: "",
      phone: "",
      service: "IOT / IIOT Module",
      message: ""
    });
    const [fileName, setFileName] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const preselected = params.get("product") || params.get("industry") || params.get("service");
        if (preselected) {
          const lowerPreselected = preselected.toLowerCase();
          let matchedOption = "";
          
          if (lowerPreselected.includes("iot") || lowerPreselected.includes("bluetooth") || lowerPreselected.includes("gsm") || lowerPreselected.includes("wifi") || lowerPreselected.includes("modules") || lowerPreselected.includes("sim") || lowerPreselected.includes("esp")) {
            matchedOption = "IOT / IIOT Module";
          } else if (lowerPreselected.includes("solar") || lowerPreselected.includes("renewable") || lowerPreselected.includes("mppt")) {
            matchedOption = "Renewable Energy Solutions";
          } else if (lowerPreselected.includes("lighting")) {
            matchedOption = "Lighting Solutions";
          } else if (lowerPreselected.includes("printer") || lowerPreselected.includes("thermal")) {
            matchedOption = "Thermal Printers";
          } else if (lowerPreselected.includes("pcb")) {
            matchedOption = "PCB Design";
          } else if (lowerPreselected.includes("manufacturing") || lowerPreselected.includes("ems")) {
            matchedOption = "Electronic Manufacturing";
          } else if (lowerPreselected.includes("rapid") || lowerPreselected.includes("prototype")) {
            matchedOption = "Rapid Prototyping";
          } else if (lowerPreselected.includes("design") && lowerPreselected.includes("engineering")) {
            matchedOption = "Design & Engineering";
          } else if (lowerPreselected.includes("industrial") || lowerPreselected.includes("automation")) {
            matchedOption = "Industrial Automation Product Design";
          } else {
            matchedOption = "Other Services";
          }
          
          if (matchedOption) {
            setFormData(prev => ({ 
              ...prev, 
              service: matchedOption, 
              message: `Inquiry regarding: ${preselected}\n\n` 
            }));
          }
        }
      }
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        setFileName(e.target.files[0].name);
      }
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setTimeout(() => {
        setSubmitting(false);
        setSubmitted(true);
        setFormData({
          name: "",
          email: "",
          phone: "",
          service: "IOT / IIOT Module",
          message: ""
        });
        setFileName("");
      }, 1200);
    };

    return (
      <div className="leons-contact-wrapper" style={{ paddingBottom: "80px" }}>
        <style dangerouslySetInnerHTML={{ __html: `
          .leons-contact-wrapper {
            background-color: #ffffff;
            color: #1e293b;
            font-family: 'Inter', system-ui, -apple-system, sans-serif;
            overflow-x: hidden;
          }
          .leons-gradient-bg {
            background: linear-gradient(135deg, #091e3a 0%, #113e79 50%, #1a73e8 100%);
            position: relative;
            color: #ffffff;
          }
          .leons-gradient-bg::before {
            content: "";
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            background-image: radial-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px);
            background-size: 20px 20px;
            opacity: 0.8;
          }
          .leons-contact-hero-glow {
            position: absolute;
            top: -50%;
            right: -20%;
            width: 600px;
            height: 600px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(59, 130, 246, 0) 70%);
            filter: blur(80px);
            pointer-events: none;
          }
          .leons-text-gradient {
            background: linear-gradient(135deg, #60a5fa 0%, #38bdf8 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .leons-contact-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            padding: 24px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px -1px rgba(0, 0, 0, 0.01);
            transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            align-items: center;
            gap: 20px;
            text-decoration: none;
            color: inherit;
            height: 100%;
            text-align: left;
          }
          .leons-contact-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 20px rgba(0, 0, 0, 0.05);
            border-color: #3b82f6;
          }
          .leons-contact-icon-wrapper {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            flex-shrink: 0;
            transition: transform 0.3s ease;
          }
          .leons-contact-card:hover .leons-contact-icon-wrapper {
            transform: scale(1.1);
          }
          .leons-form-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.02);
            border-left: 5px solid #113e79;
          }
          .leons-form-group {
            margin-bottom: 20px;
            text-align: left;
          }
          .leons-form-label {
            font-size: 11px;
            font-weight: 800;
            color: #475569;
            margin-bottom: 8px;
            display: block;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .leons-form-input {
            width: 100%;
            padding: 12px 16px;
            border: 1.5px solid #cbd5e1;
            border-radius: 10px;
            font-size: 14.5px;
            color: #0f172a;
            transition: all 0.3s;
            background: #f8fafc;
          }
          .leons-form-input:focus {
            outline: none;
            border-color: #3b82f6;
            background: #ffffff;
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
          }
          .leons-file-btn {
            background: #eff6ff;
            color: #3b82f6;
            border: 1.5px dashed #3b82f6;
            padding: 12px 20px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
          }
          .leons-file-btn:hover {
            background: #dbeafe;
          }
          .leons-map-container {
            position: relative;
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 15px 35px rgba(0,0,0,0.06);
            border: 8px solid #ffffff;
            margin-top: 50px;
          }
          .leons-map-overlay {
            position: absolute;
            top: 24px;
            left: 24px;
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(8px);
            border-radius: 16px;
            padding: 24px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            max-width: 320px;
            border: 1px solid rgba(0, 0, 0, 0.05);
            text-align: left;
            z-index: 10;
          }
          @media (max-width: 768px) {
            .leons-map-overlay {
              position: static;
              margin: 20px auto;
              max-width: 100%;
            }
          }
        `}} />

        {/* Banner Breadcrumb Hero */}
        <div className="leons-gradient-bg py-5 position-relative">
          <div className="leons-contact-hero-glow"></div>
          <div className="container position-relative z-index-2 py-4 text-start">
            <nav aria-label="breadcrumb" className="mb-3">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none text-white-50">Home</Link></li>
                <li className="breadcrumb-item active text-white" aria-current="page">Contact Us</li>
              </ol>
            </nav>
            <h1 className="display-4 fw-extrabold text-white mb-2" style={{ letterSpacing: "-1px", fontWeight: 900 }}>
              Contact <span className="leons-text-gradient">Our Team</span>
            </h1>
            <p className="lead text-white-50 mb-0" style={{ fontWeight: 500, fontSize: "1.1rem" }}>
              Reach out to us for engineering inquiries, order tracking, and product consultations.
            </p>
          </div>
        </div>

        {/* Contact Info and Form Grid */}
        <div className="container py-5 mt-4">
          <div className="row g-5">
            {/* Left: Contact info channels */}
            <div className="col-12 col-lg-6 text-start">
              <span className="leons-section-subtitle mb-2 d-block">
                GET IN TOUCH
              </span>
              <h2 className="leons-section-title mb-4" style={{ fontSize: "2rem" }}>
                Contact Info
              </h2>
              <div style={{ height: "4px", width: "50px", background: "#3b82f6", marginBottom: "40px", borderRadius: "2px" }} />
              
              <div className="row g-4">
                {/* 1. Phone call */}
                <div className="col-12 col-sm-6">
                  <a href="tel:+918000118085" className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#eff6ff", color: "#3b82f6" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "15px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0" }}>(+91)-8000118085</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>Call Our Team</p>
                    </div>
                  </a>
                </div>

                {/* 2. Whatsapp */}
                <div className="col-12 col-sm-6">
                  <a href="https://wa.me/918000118085" target="_blank" rel="noopener noreferrer" className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#f0fdf4", color: "#22c55e" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.37 5.048L2 22l5.13-1.348a9.92 9.92 0 004.881 1.278h.005c5.506 0 9.99-4.478 9.99-9.986 0-2.67-1.037-5.18-2.92-7.062A9.92 9.92 0 0012.012 2zm5.836 14.199c-.32.9-1.845 1.748-2.54 1.807-.619.052-1.29.083-2.079-.17a15.86 15.86 0 01-6.196-3.876 10.158 10.158 0 01-2.62-3.956c-.365-.972.063-1.637.525-2.083.279-.27.531-.383.693-.473.18-.1.27-.14.36-.2.12-.08.2-.1.27-.17a.64.64 0 01.44-.07c.1.02.63.78.77.98.14.2.2.43.1.58-.1.14-.14.24-.24.36-.1.1-.2.24-.1.38.16.28.69 1.15 1.48 1.82a7.1 7.1 0 002.39 1.43c.22.1.35.08.48-.06.14-.15.58-.68.74-.9.16-.23.33-.2.53-.12.2.08 1.28.6 1.5.7.22.1.37.15.42.24.06.09.06.52-.14.99z"/>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "15px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0" }}>(+91)-8000118085</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>Whatsapp Us</p>
                    </div>
                  </a>
                </div>

                {/* 3. Skype */}
                <div className="col-12 col-sm-6">
                  <a href="skype:+918000118085?chat" className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#f0f9ff", color: "#00aff0" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.052 14.288a10.05 10.05 0 00.18-1.879 9.972 9.972 0 00-4.072-8.006 10.05 10.05 0 00-1.879.18 9.972 9.972 0 00-8.006-4.072 9.98 9.98 0 00-1.921.19A9.97 9.97 0 002.16 4.792c-.066.63-.099 1.266-.1 1.902a9.97 9.97 0 004.072 8.006c-.059.62-.089 1.246-.09 1.871A9.974 9.974 0 0010.114 24.5a9.98 9.98 0 001.916-.19 9.97 9.97 0 008.006-4.072 9.98 9.98 0 001.926.19 9.986 9.986 0 00.09-20.14zM16.512 17.5a4.23 4.23 0 01-3.04 1c-1.42 0-2.8-.5-3.64-1.34a2.9 2.9 0 01-.84-2.02c0-.88.64-1.52 1.52-1.52.74 0 1.2.4 1.34 1 .28.98.92 1.48 2.02 1.48.88 0 1.56-.34 1.56-.98 0-.44-.24-.76-.94-.96l-2.4-.64c-2-.54-3.18-1.52-3.18-3.34 0-2.22 1.92-3.68 4.56-3.68a4.26 4.26 0 012.78.86A2.82 2.82 0 0116.5 9a1.43 1.43 0 01-1.48 1.48c-.76 0-1.12-.42-1.28-.9a2.02 2.02 0 00-1.74-1.2c-.78 0-1.24.34-1.24.84 0 .42.22.68 1 .88l2 .52c2.24.54 3.48 1.46 3.48 3.44a3.86 3.86 0 01-2.28 3.44z"/>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "15px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0" }}>(+91)-8000118085</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>Skype (Sales BDE)</p>
                    </div>
                  </a>
                </div>

                {/* 4. Email */}
                <div className="col-12 col-sm-6">
                  <a href="mailto:inquiry@leons-group.com" className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#fff7ed", color: "#f97316" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "14px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0", wordBreak: "break-all" }}>inquiry@leons-group.com</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>Mail Us</p>
                    </div>
                  </a>
                </div>

                {/* 5. WeChat */}
                <div className="col-12 col-sm-6">
                  <div className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#f0fdf4", color: "#09b83e" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8.28 1.4a8.28 8.28 0 00-8.28 8.28c0 2.21.87 4.21 2.29 5.71l-.57 2.01 2.29-.86a8.21 8.21 0 004.27 1.14c4.57 0 8.28-3.71 8.28-8.28A8.28 8.28 0 008.28 1.4zm2.14 4.56c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zm-4.28 0c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zm12.3 5.42a6.85 6.85 0 01-6.85 6.85c-.5 0-.99-.05-1.46-.16a7.7 7.7 0 004.28-6.69c0-4.08-3.07-7.44-7.04-7.69a6.83 6.83 0 0111.07 7.69zm-1.85-.85c.34 0 .63.29.63.63 0 .34-.29.63-.63.63a.63.63 0 01-.63-.63c0-.34.29-.63.63-.63zm-3.14 0c.34 0 .63.29.63.63 0 .34-.29.63-.63.63a.63.63 0 01-.63-.63c0-.34.29-.63.63-.63z"/>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "15px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0" }}>(+91)-8000118085</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>WeChat (Sales BDE)</p>
                    </div>
                  </div>
                </div>

                {/* 6. Messenger */}
                <div className="col-12 col-sm-6">
                  <a href="https://m.me/leonsintegrations" target="_blank" rel="noopener noreferrer" className="leons-contact-card">
                    <div className="leons-contact-icon-wrapper" style={{ background: "#fdf4ff", color: "#8b5cf6" }}>
                      <svg style={{ width: "22px", height: "22px" }} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.477 2 2 6.145 2 11.26a9.056 9.056 0 003.57 7.15c.297.234.426.613.336.984l-.53 2.195a1 1 0 001.378 1.127l2.583-1.428a1.002 1.002 0 01.765-.052C10.74 21.603 11.37 21.68 12 21.68c5.523 0 10-4.145 10-9.26C22 6.145 17.523 2 12 2zm1.096 11.758l-2.024-2.158a1 1 0 00-1.46 0l-3.32 3.54a.5.5 0 01-.767-.643l2.802-4.175a1 1 0 011.436-.205l2.024 2.158a1 1 0 001.46 0l3.32-3.54a.5.5 0 01.767.643l-2.802 4.175a1 1 0 01-1.436.205z"/>
                      </svg>
                    </div>
                    <div>
                      <h5 style={{ fontSize: "15px", fontWeight: "800", color: "#0f172a", margin: "0 0 4px 0" }}>Leons&apos; Integrations</h5>
                      <p style={{ fontSize: "12.5px", color: "#64748b", margin: 0 }}>Messenger Chat</p>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Request a Call Back Form */}
            <div className="col-12 col-lg-6">
              <div className="leons-form-card">
                <span className="leons-section-subtitle mb-2 d-block">QUICK INQUIRY</span>
                <h4 style={{ fontSize: "1.75rem", fontWeight: "900", color: "#0f172a", marginBottom: "30px" }}>
                  Request A Call Back
                </h4>

                {submitted ? (
                  <div className="text-center py-4">
                    <div style={{
                      width: "64px",
                      height: "64px",
                      borderRadius: "50%",
                      background: "#d1fae5",
                      color: "#10b981",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "32px",
                      fontWeight: "bold",
                      marginBottom: "20px"
                    }}>✓</div>
                    <h5 style={{ fontWeight: "800", color: "#0f172a", marginBottom: "8px", fontSize: "18px" }}>Form Submitted Successfully!</h5>
                    <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "30px", lineHeight: "1.6" }}>
                      Thank you for your interest in Leons Group. Our engineering team will review your requirements and reach out shortly.
                    </p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="btn w-100"
                      style={{
                        background: "#113e79",
                        color: "#ffffff",
                        fontWeight: "700",
                        padding: "12px 24px",
                        borderRadius: "10px",
                        border: "none",
                        fontSize: "14px"
                      }}
                    >
                      Send Another Request
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    {/* Name */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Name</label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="leons-form-input"
                      />
                    </div>

                    {/* Email ID */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Email ID</label>
                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="Enter your email address"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="leons-form-input"
                      />
                    </div>

                    {/* Mobile No. */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Mobile No.</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="Enter your contact number"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="leons-form-input"
                      />
                    </div>

                    {/* Choose product/service */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Choose a Product or Service</label>
                      <select
                        name="service"
                        value={formData.service}
                        onChange={handleInputChange}
                        className="leons-form-input"
                        style={{ appearance: "auto" }}
                      >
                        {[
                          "IOT / IIOT Module",
                          "Renewable Energy Solutions",
                          "Lighting Solutions",
                          "Thermal Printers",
                          "PCB Design",
                          "Industrial Automation Product Design",
                          "Electronic Manufacturing",
                          "Design & Engineering",
                          "Rapid Prototyping",
                          "Other Services"
                        ].map((srv, idx) => (
                          <option key={idx} value={srv}>{srv}</option>
                        ))}
                      </select>
                    </div>

                    {/* File Upload */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Upload Files (Optional)</label>
                      <div className="d-flex align-items-center gap-3">
                        <label className="leons-file-btn mb-0">
                          <svg style={{ width: "18px", height: "18px" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
                          </svg>
                          <span>Choose File</span>
                          <input
                            type="file"
                            onChange={handleFileChange}
                            style={{ display: "none" }}
                          />
                        </label>
                        <span style={{ fontSize: "13.5px", color: fileName ? "#0f172a" : "#94a3b8", fontWeight: fileName ? "600" : "400" }}>
                          {fileName || "No file chosen"}
                        </span>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="leons-form-group">
                      <label className="leons-form-label">Additional Message</label>
                      <textarea
                        name="message"
                        rows={4}
                        placeholder="Detail your engineering or business requirements here..."
                        value={formData.message}
                        onChange={handleInputChange}
                        className="leons-form-input"
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    {/* Send Button */}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-100"
                      style={{
                        background: "#113e79",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "10px",
                        padding: "14px 28px",
                        fontWeight: "700",
                        fontSize: "15px",
                        cursor: "pointer",
                        boxShadow: "0 4px 16px rgba(17,62,121,0.2)",
                        transition: "all 0.3s",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "10px"
                      }}
                      onMouseEnter={(e) => {
                        if (!submitting) {
                          e.currentTarget.style.background = "#1a73e8";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!submitting) {
                          e.currentTarget.style.background = "#113e79";
                          e.currentTarget.style.transform = "translateY(0)";
                        }
                      }}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: "16px", height: "16px" }}></span>
                          <span>Sending Request...</span>
                        </>
                      ) : (
                        <span>SEND REQUEST</span>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="container py-4">
          <div className="leons-map-container" style={{ height: "450px" }}>
            <div className="leons-map-overlay">
              <h5 style={{ fontSize: "16px", fontWeight: "800", color: "#113e79", marginBottom: "8px" }}>
                Leons&apos; Integrations Pvt. Ltd.
              </h5>
              <p style={{ fontSize: "12.5px", color: "#64748b", margin: "0 0 12px 0", lineHeight: "1.5" }}>
                10, Desai Apartment, Gotri Rd, opp. Dev Commercial Center, Gadapura, Diwalipura, Vadodara, Gujarat 390007, India
              </p>
              <div className="d-flex align-items-center gap-1 mb-3" style={{ fontSize: "13px" }}>
                <strong style={{ color: "#d97706" }}>3.8</strong>
                <span style={{ color: "#fbbf24" }}>★ ★ ★ ★ ☆</span>
                <span className="text-muted">(13 reviews)</span>
              </div>
              <a 
                href="https://www.google.com/maps/place/Leons+Integrations/@22.3134942,73.1415363,17z/data=!3m1!4b1!4m6!3m5!1s0x395fc900598ce785:0xd11d2a0afe572349!8m2!3d22.3134942!4d73.1441112!16s%2Fg%2F11fy2q_t48" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn w-100" 
                style={{ 
                  background: "#113e79", 
                  color: "#ffffff", 
                  fontWeight: "700", 
                  fontSize: "12px",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  border: "none"
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#1a73e8"}
                onMouseLeave={(e) => e.currentTarget.style.background = "#113e79"}
              >
                Open in Google Maps
              </a>
            </div>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3691.0620156455893!2d73.14153627533588!3d22.313494242417004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395fc900598ce785%3A0xd11d2a0afe572349!2sLeons%20Integrations!5e0!3m2!1sen!2sin!4v1729593378558!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </div>
    );
  }

  // ─── NEED CUSTOMIZATION PAGE ───
  if (slug === "customization") {
    return (
      <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333", fontFamily: "'Inter', sans-serif" }}>
        {/* Banner Breadcrumb */}
        <div style={{ background: "linear-gradient(to right, #f8fafc, #f1f5f9)", borderBottom: "1px solid rgba(0,0,0,0.04)", padding: "20px 0", marginBottom: "40px" }}>
          <div className="container d-flex justify-content-between align-items-center">
            <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>Need Customization?</h1>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none" style={{ color: "#64748b" }}>Home</Link></li>
                <li className="breadcrumb-item active" style={{ color: "#113e79" }}>Customization</li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Intro */}
        <div className="container text-center mb-5" style={{ maxWidth: "800px" }}>
          <span className="badge text-uppercase px-3 py-2 mb-3" style={{ background: "rgba(26,115,232,0.1)", color: "#1a73e8", fontWeight: "800", letterSpacing: "1.5px", fontSize: "11px", borderRadius: "4px" }}>
            TAILORED ENGINEERING
          </span>
          <h2 style={{ fontSize: "36px", fontWeight: "900", color: "#113e79", marginBottom: "16px" }}>Bespoke Solutions for Unique Demands</h2>
          <p style={{ fontSize: "16px", color: "#475569", lineHeight: "1.7" }}>
            Off-the-shelf modules don&apos;t always solve specialized problems. We provide comprehensive hardware, firmware, and mechanical enclosure engineering services to meet your exact deployment requirements.
          </p>
        </div>

        {/* Customization Divisions */}
        <div className="container mb-5">
          <div className="row g-4">
            <div className="col-12 col-md-4">
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "30px", height: "100%", textAlign: "left" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "rgba(26,115,232,0.1)", color: "#1a73e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", marginBottom: "20px" }}>
                  🔌
                </div>
                <h4 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>Custom PCB & Hardware</h4>
                <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                  From component footprint resizing and stackup configuration optimizations to specialized multi-layer signal routing and low-EMI layout architectures.
                </p>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "30px", height: "100%", textAlign: "left" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "rgba(26,115,232,0.1)", color: "#1a73e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", marginBottom: "20px" }}>
                  💻
                </div>
                <h4 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>Firmware & Protocols</h4>
                <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                  Optimized bootloaders, secure payload encryption (AES/RSA), custom communication layers, and MQTT/CoAP/Modbus configuration adjustments.
                </p>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "30px", height: "100%", textAlign: "left" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "rgba(26,115,232,0.1)", color: "#1a73e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", marginBottom: "20px" }}>
                  📦
                </div>
                <h4 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>Enclosures & Ruggedization</h4>
                <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6" }}>
                  Design for injection molding, rapid 3D printing validation, custom thermal management (heatsinks, vents), and water/dust ingress protection (IP ratings).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Workflow Timeline */}
        <div className="container py-4 mb-5" style={{ background: "#f8fafc", borderRadius: "16px", padding: "40px" }}>
          <h3 style={{ fontSize: "24px", fontWeight: "900", color: "#113e79", marginBottom: "32px", textAlign: "center" }}>Our Customization Process</h3>
          <div className="row g-4">
            {[
              { step: "01", title: "Technical Scoping", desc: "Detailed analysis of target specs, pinouts, space envelopes, and components availability." },
              { step: "02", title: "Prototyping & Layout", desc: "3D CAD mechanical casing blueprints and schematic capture with multi-layer tracing." },
              { step: "03", title: "Verification Run", desc: "Small-batch sample run with AOI and logic tests to validate hardware functionality under load." },
              { step: "04", title: "Volume Production", desc: "Full assembly line optimization and automated functional testing setups for mass launch." }
            ].map((item, idx) => (
              <div key={idx} className="col-12 col-md-3 text-start">
                <div style={{ fontSize: "32px", fontWeight: "900", color: "#1a73e8", opacity: 0.3, marginBottom: "8px" }}>{item.step}</div>
                <h5 style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", marginBottom: "8px" }}>{item.title}</h5>
                <p style={{ fontSize: "13.5px", color: "#475569", lineHeight: "1.5" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="container text-center">
          <div className="p-5" style={{ background: "linear-gradient(135deg, #f0f7ff 0%, #e0f2fe 100%)", borderRadius: "16px", border: "1px solid rgba(26,115,232,0.1)" }}>
            <h3 style={{ fontSize: "24px", fontWeight: "900", color: "#113e79", marginBottom: "12px" }}>Have a Custom Project in Mind?</h3>
            <p style={{ fontSize: "15px", color: "#475569", maxWidth: "600px", margin: "0 auto 24px" }}>
              Our dedicated engineering unit is ready to assist you. Tell us about your specifications and our team will get back to you with a feasibility report.
            </p>
            <Link href="/site/leons-integration/contact?service=Other%20Services" className="btn" style={{ background: "#1a73e8", color: "#ffffff", fontWeight: "700", padding: "12px 36px", borderRadius: "8px", border: "none", boxShadow: "0 4px 14px rgba(26,115,232,0.25)" }}>
              Submit Customization Request
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── POLICY PAGES ───
  if (slug === "refund-policy" || slug === "shipping-policy") {
    const isRefund = slug === "refund-policy";
    return (
      <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333", fontFamily: "'Inter', sans-serif" }}>
        {/* Banner Breadcrumb */}
        <div style={{ background: "linear-gradient(to right, #f8fafc, #f1f5f9)", borderBottom: "1px solid rgba(0,0,0,0.04)", padding: "20px 0", marginBottom: "40px" }}>
          <div className="container d-flex justify-content-between align-items-center">
            <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>
              {isRefund ? "Refund Policy" : "Shipping Policy"}
            </h1>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none" style={{ color: "#64748b" }}>Home</Link></li>
                <li className="breadcrumb-item active" style={{ color: "#113e79" }}>{isRefund ? "Refund Policy" : "Shipping Policy"}</li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Policy Document Content */}
        <div className="container" style={{ maxWidth: "800px", textAlign: "left" }}>
          <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "40px", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.02)" }}>
            <p className="text-muted" style={{ fontSize: "13px", marginBottom: "24px" }}>
              Last updated: June 5, 2026
            </p>

            {isRefund ? (
              <>
                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>1. Custom Orders & Design Projects</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    Due to the highly specialized nature of custom hardware engineering, PCB layouts, firmware optimization, and electronic component manufacturing services, cancellations or refunds cannot be processed once engineering layouts are signed off, PCB fabrication has begun, or component procurement has commenced.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>2. Manufacturing Defects & Warranties</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    All items undergo strict visual, automated optical inspection (AOI), and manual testing checkpoints. In the rare case that a fabrication defect is found, it must be reported in writing within ten (10) business days from order receipt. Upon audit and validation by our engineering labs, Leon&apos;s Integrations will repair or replace the affected assemblies at no additional cost.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>3. Customer Design Integrity (DFM)</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    Leon&apos;s Integrations is not responsible for hardware failures caused by schematic errors, netlist mismatches, or layout trace defects within customer-supplied Gerber design files. If a board fails to operate due to original design flaws, the client remains responsible for all raw board fabrication costs, solder charges, and assembly run overhead.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>4. Catalog Hardware Returns</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    Unopened, standard catalog modules (e.g., standard Wi-Fi, Bluetooth, or GSM trace cards) in original anti-static ESD packaging may be returned within fifteen (15) calendar days from receipt. A 20% restocking fee applies to all returned catalog goods to cover recalibration and safety inspection check loops.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>5. Refund Settlement</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    All approved refund settlements are processed back to the original corporate bank routing account or issued as credit lines applicable to future volume assembly runs, inside a 14-day window.
                  </p>
                </section>
              </>
            ) : (
              <>
                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>1. Production Lead Times</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    Delivery estimates depend heavily on standard raw board fabrication, component sourcing, and assembly line scheduling. Prototype assembly runs average 5-7 business days from the moment all required Bill-of-Materials (BOM) parts are physically in our warehouse. Bulk volume production schedules are defined and executed per terms on customer Purchase Orders.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>2. B2B Delivery Logistics</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    We coordinate dispatch logistics via reliable national and international carriers (FedEx, DHL, BlueDart, Delhivery) to guarantee high tracking safety and secure handling of electrostatic-sensitive assemblies. Nominated client pick-up logistics carriers are also supported.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>3. ESD Protective Packaging</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    To ensure no environmental damage or micro-discharge in transit, every assembly is packed inside hermetic anti-static ESD shield bags, shock-insulated using heavy-grade bubbles, and placed into double-walled rigid corrugated cargo boxes.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>4. Shipping Transit Insurance</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    All high-value prototype batches and industrial assembly shipments require transit cargo insurance. Leon&apos;s Integrations packages and bills insurance fees directly under shipping costs unless the client provides proof of a corporate transit insurance policy.
                  </p>
                </section>

                <section style={{ marginBottom: "28px" }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>5. Customs & Cross-State Taxes</h3>
                  <p style={{ fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                    Leon&apos;s Integrations is not responsible for international customs delays, import clearing fees, local octroi taxes, or localized border check duties. Standard shipping costs reflect pure cargo transport overheads from Vadodara factories.
                  </p>
                </section>
              </>
            )}

            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "24px", marginTop: "40px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
              <span style={{ fontSize: "13.5px", color: "#64748b" }}>Have logistics or refund questions?</span>
              <Link href="/site/leons-integration/contact" style={{ background: "rgba(26,115,232,0.08)", color: "#1a73e8", fontWeight: "700", textDecoration: "none", fontSize: "13px", padding: "8px 16px", borderRadius: "6px" }}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── SERVICES DIRECTORY PAGE ───
  if (slug === "services") {
    return (
      <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333" }}>
        {/* Banner Breadcrumb */}
        <div style={{ background: "linear-gradient(to right, #f8fafc, #f1f5f9)", borderBottom: "1px solid rgba(0,0,0,0.04)", padding: "20px 0", marginBottom: "40px" }}>
          <div className="container d-flex justify-content-between align-items-center">
            <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>Services & Capabilities</h1>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
                <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none" style={{ color: "#64748b" }}>Home</Link></li>
                <li className="breadcrumb-item active" style={{ color: "#113e79" }}>Services</li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Intro */}
        <div className="container text-center mb-5" style={{ maxWidth: "800px" }}>
          <span className="badge text-uppercase px-3 py-2 mb-3" style={{ background: "rgba(26,115,232,0.1)", color: "#1a73e8", fontWeight: "800", letterSpacing: "1.5px", fontSize: "11px", borderRadius: "4px" }}>
            OUR DIVISIONS
          </span>
          <h2 style={{ fontSize: "36px", fontWeight: "900", color: "#113e79", marginBottom: "16px" }}>End-to-End Industrial Capabilities</h2>
          <p style={{ fontSize: "16px", color: "#475569", lineHeight: "1.7" }}>
            From precision PCB layout drawing to high-speed surface mount assemblies, regulatory validation, and industrial PLC control panels, Leon&apos;s Integrations delivers turnkey engineering at scale.
          </p>
        </div>

        {/* Services Grid */}
        <div className="container">
          <div className="row g-4 justify-content-center">
            {Object.entries(SUBPAGE_DATA).map(([key, data]) => (
              <div key={key} className="col-12 col-md-4">
                <div className="card h-100 border-0 shadow-sm p-4 text-start d-flex flex-column justify-content-between" style={{
                  background: "#f8fafc",
                  borderRadius: "12px",
                  transition: "all 0.3s ease",
                  border: "1px solid #f1f5f9"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}>
                  <div>
                    <div style={{ width: "48px", height: "48px", borderRadius: "8px", background: "rgba(26,115,232,0.1)", color: "#1a73e8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", marginBottom: "16px" }}>
                      {data.subservices[0]?.icon ?? "⚙️"}
                    </div>
                    <h4 style={{ fontSize: "18px", fontWeight: "800", color: "#113e79", marginBottom: "12px" }}>{data.title}</h4>
                    <p style={{ fontSize: "13.5px", color: "#475569", lineHeight: "1.6", marginBottom: "20px" }}>{data.description}</p>
                  </div>
                  <Link href={`/site/leons-integration/${key}`} style={{ fontWeight: "700", color: "#1a73e8", textDecoration: "none", fontSize: "13px" }}>
                    Explore Services →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─── SPECIFIC SERVICE SUBPAGE ───
  const page = SUBPAGE_DATA[slug];
  if (!page) {
    return (
      <div className="container py-5 text-center">
        <h2 className="display-5 fw-bold">Page Under Development</h2>
        <p className="text-muted">We are setting up the hardware assets for this division.</p>
        <Link href="/site/leons-integration" className="btn btn-primary mt-3">Back to Home</Link>
      </div>
    );
  }

  return (
    <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333" }}>
      {/* Dynamic Banner Breadcrumb */}
      <div style={{ background: "linear-gradient(to right, #f8fafc, #f1f5f9)", borderBottom: "1px solid rgba(0,0,0,0.04)", padding: "20px 0", marginBottom: "40px" }}>
        <div className="container d-flex justify-content-between align-items-center">
          <h1 className="h2 fw-extrabold text-dark mb-0" style={{ letterSpacing: "-0.5px", fontWeight: 800 }}>{page.title}</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0" style={{ fontSize: "13px", fontWeight: 600 }}>
              <li className="breadcrumb-item"><Link href="/site/leons-integration" className="text-decoration-none" style={{ color: "#64748b" }}>Home</Link></li>
              <li className="breadcrumb-item"><Link href="/site/leons-integration/services" className="text-decoration-none" style={{ color: "#64748b" }}>Services</Link></li>
              <li className="breadcrumb-item active" style={{ color: "#113e79" }}>{page.title}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="container py-3">
        <div className="row g-5 align-items-center">
          {/* Left: Image Box */}
          <div className="col-12 col-md-5">
            <div style={{
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
              border: "5px solid #fff"
            }}>
              <img
                src={page.imageUrl}
                alt={page.title}
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>
          </div>

          {/* Right: Taglines and Actions */}
          <div className="col-12 col-md-7" style={{ textAlign: "left" }}>
            <h2 style={{ fontSize: "36px", fontWeight: "900", color: "#113e79", marginBottom: "8px" }}>
              {page.tagline}
            </h2>
            <p style={{ fontStyle: "italic", fontSize: "18px", color: "#64748b", marginBottom: "24px" }}>
              {page.subtagline}
            </p>
            
            <button
              onClick={() => alert("Quote request system initialized")}
              style={{
                background: "#22c55e",
                color: "#ffffff",
                border: "none",
                borderRadius: "30px",
                padding: "12px 32px",
                fontWeight: "700",
                fontSize: "15px",
                cursor: "pointer",
                boxShadow: "0 4px 16px rgba(34,197,94,0.3)",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = "0.9"}
              onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
            >
              {page.buttonText}
            </button>
          </div>
        </div>

        {/* Detailed Qualification List */}
        <div className="py-5" style={{ textAlign: "left", maxWidth: "800px" }}>
          <h4 style={{ color: "#0f172a", fontWeight: "800", fontSize: "18px", marginBottom: "20px" }}>
            {page.description}
          </h4>
          <ul style={{ listStyle: "none", paddingLeft: "10px", margin: 0 }}>
            {page.bullets.map((bullet, i) => (
              <li key={i} style={{ marginBottom: "12px", display: "flex", gap: "10px", alignItems: "flex-start", fontSize: "14.5px", color: "#475569", lineHeight: "1.6" }}>
                <span style={{ color: "#1a73e8", fontWeight: "bold" }}>•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Zigzag Wavy Divider */}
        <div style={{ margin: "40px 0", position: "relative", height: "12px", background: "repeat-x url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"12\" viewBox=\"0 0 24 12\"><path d=\"M0 10 L6 2 L12 10 L18 2 L24 10\" fill=\"none\" stroke=\"%23cbd5e1\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>')" }} />

        {/* Sub-capabilities grid */}
        <div className="py-4">
          <h3 style={{ fontSize: "28px", fontWeight: "900", color: "#113e79", marginBottom: "40px", textAlign: "center" }}>
            {page.subservicesTitle}
          </h3>
          <div className="row g-4 justify-content-center">
            {page.subservices.map((sub, i) => (
              <div key={i} className="col-6 col-md-3">
                <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px 10px", textAlign: "center", boxShadow: "0 4px 12px rgba(0,0,0,0.02)" }}>
                  <div style={{ width: "90px", height: "90px", overflow: "hidden", margin: "0 auto 12px", borderRadius: "8px", border: "1px solid #f1f5f9" }}>
                    <img
                      src={sub.img}
                      alt={sub.label}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <span style={{ fontSize: "12.5px", fontWeight: "800", color: "#1b4d8c", textTransform: "uppercase", display: "block" }}>
                    {sub.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Zigzag Wavy Divider */}
        <div style={{ margin: "50px 0 40px", position: "relative", height: "12px", background: "repeat-x url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"12\" viewBox=\"0 0 24 12\"><path d=\"M0 10 L6 2 L12 10 L18 2 L24 10\" fill=\"none\" stroke=\"%23cbd5e1\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>')" }} />

        {/* Quote & CTA Request Block */}
        <div className="py-4 text-center mx-auto" style={{ maxWidth: "700px" }}>
          <h3 style={{ fontSize: "24px", fontWeight: "900", color: "#22c55e", marginBottom: "12px" }}>
            Do you need a quote for your {page.title.toLowerCase()}?
          </h3>
          <p style={{ fontSize: "14px", color: "#475569", lineHeight: "1.6", marginBottom: "24px" }}>
            Drop us a line about your project! We will contact you today or the next business day. All submitted information will be kept confidential.
          </p>
          <button
            onClick={() => alert("Quote request form opened")}
            style={{
              background: "#22c55e",
              color: "#ffffff",
              border: "none",
              borderRadius: "4px",
              padding: "12px 36px",
              fontWeight: "700",
              fontSize: "15px",
              cursor: "pointer",
              boxShadow: "0 4px 16px rgba(34,197,94,0.25)"
            }}
          >
            Get Quote
          </button>
        </div>
      </div>
    </div>
  );
}
