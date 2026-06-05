"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function LeonsCustomHomepage() {
  const [activeHeroSlide, setActiveHeroSlide] = useState(1);
  const [activePrinterSlide, setActivePrinterSlide] = useState(2);
  const [activeIotSlide, setActiveIotSlide] = useState(3);

  // Auto-rotate the hero slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroSlide((prev) => (prev % 3) + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ background: "#ffffff", paddingBottom: "80px", color: "#333333" }}>
      {/* Upper Row: Modules + Essence */}
      <div className="container py-5 mt-4">
        <div className="row g-5 align-items-stretch">
          
          {/* Left Column: IOT-IIOT Modules slider image box */}
          <div className="col-12 col-lg-6 d-flex justify-content-center align-items-center reveal-on-scroll">
            <div className="w-100 d-flex flex-column justify-content-between" style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              minHeight: "360px",
              position: "relative",
              boxShadow: "0 10px 30px rgba(0,0,0,0.03)",
              overflow: "hidden",
              padding: "16px"
            }}>
              
              {/* Slides */}
              <div style={{ flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: "280px" }}>
                {activeHeroSlide === 1 && (
                  <img
                    src="/essence-iot.png"
                    alt="IoT-IIoT Modules"
                    style={{ width: "100%", height: "auto", maxHeight: "280px", objectFit: "contain", display: "block", animation: "fadeIn 0.5s ease" }}
                  />
                )}
                {activeHeroSlide === 2 && (
                  <img
                    src="/essence-bldc.png"
                    alt="BLDC Fan Driver Card"
                    style={{ width: "100%", height: "auto", maxHeight: "280px", objectFit: "contain", display: "block", animation: "fadeIn 0.5s ease" }}
                  />
                )}
                {activeHeroSlide === 3 && (
                  <img
                    src="/essence-light.png"
                    alt="Smart Street Light"
                    style={{ width: "100%", height: "auto", maxHeight: "280px", objectFit: "contain", display: "block", animation: "fadeIn 0.5s ease" }}
                  />
                )}
              </div>

              {/* Slider Dots */}
              <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginTop: "16px" }}>
                {[1, 2, 3].map((i) => (
                  <button
                    key={i}
                    onClick={() => setActiveHeroSlide(i)}
                    style={{
                      width: i === activeHeroSlide ? "24px" : "8px",
                      height: "8px",
                      borderRadius: "4px",
                      background: i === activeHeroSlide ? "#1a73e8" : "#cbd5e1",
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      transition: "all 0.3s ease"
                    }}
                    aria-label={`Slide ${i}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Leons' Integration - The Essence */}
          <div className="col-12 col-lg-6 d-flex flex-column justify-content-center reveal-on-scroll delay-100" style={{ textAlign: "left" }}>
            <h2 style={{ fontSize: "32px", fontWeight: "900", color: "#113e79", marginBottom: "8px", fontFamily: "var(--sf)" }}>
              Leons&apos; Integration - The Essence
            </h2>
            <h5 style={{ fontSize: "16px", fontWeight: "700", color: "#111111", marginBottom: "20px", fontFamily: "var(--sf)", letterSpacing: "0.5px" }}>
              Civilization means growth and development.
            </h5>
            
            <div style={{ borderLeft: "4px solid #1a73e8", background: "#f8fafc", padding: "16px 20px", borderRadius: "0 8px 8px 0", marginBottom: "24px" }}>
              <p style={{ fontStyle: "italic", fontSize: "15px", color: "#475569", margin: 0, textDecoration: "underline", lineHeight: "1.5" }}>
                We aspire to provide a vision allowing each to re-live the dream of civilization.
              </p>
            </div>

            <p style={{ fontSize: "14.5px", lineHeight: "1.75", color: "#475569", marginBottom: 0 }}>
              Leon&apos;s Group, is a complete automation developer unit founded in Baroda with a large Research and development profile, and expanding towards a global clientele and centers. Established in 2004, Leons&apos; Integrations specializes in design and manufacturing of <strong style={{ color: "#0f172a" }}>Electronic / Mechanical / Software Solutions</strong> for sectors varying from Banking, Retails, Sales Force Automation, Fuel Dispensing to Automotive.
            </p>
          </div>
        </div>
      </div>

      {/* Lower Row: Alliances + Solutions Sliders */}
      <div className="container py-4">
        <div className="row g-5 align-items-center">
          
          {/* Left Column: Alliances description */}
          <div className="col-12 col-lg-6 d-flex flex-column justify-content-center reveal-on-scroll" style={{ textAlign: "left" }}>
            <p style={{ fontSize: "14.5px", lineHeight: "1.8", color: "#475569", marginBottom: "20px" }}>
              Our Strategic Alliances and partnerships with Industry leaders and their belief in us, provides us with a strong and solid global sourcing of technology and raw materials, keeping us ahead of the general Market trend.
            </p>
            <p style={{ fontSize: "14.5px", lineHeight: "1.8", color: "#475569", marginBottom: "20px" }}>
              Within just few years of existence, we&apos;ve been successful in generating a reputation in the industry as a Design House, Solutions Provider, Manufacturer and Inventor.
            </p>
            <p style={{ fontSize: "14.5px", lineHeight: "1.8", color: "#475569", marginBottom: 0 }}>
              Our vast and varied clientele within a very short span is an indicative of our technological depths and our capabilities to use convert those technologies into deliverables.
            </p>
          </div>

          {/* Right Column: Sliders */}
          <div className="col-12 col-lg-6 reveal-on-scroll delay-100">
            <div className="row g-4">
              
              {/* Thermal Printing Solutions Card */}
              <div className="col-12 col-sm-6">
                <div className="p-4 bg-white" style={{ border: "1px solid #e2e8f0", borderRadius: "12px", position: "relative", textAlign: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.02)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "16px" }}>
                    <i className="fas fa-print" style={{ color: "#113e79", fontSize: "20px" }} />
                    <span style={{ fontSize: "13px", fontWeight: "800", color: "#113e79", textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: "var(--sf)" }}>
                      Thermal Printing
                    </span>
                  </div>
                  
                  {/* Image Slider */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 0" }}>
                    <button onClick={() => setActivePrinterSlide((c) => c === 1 ? 3 : c - 1)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "24px", cursor: "pointer", padding: "4px" }} aria-label="Previous">
                      ‹
                    </button>
                    <div style={{ width: "110px", height: "110px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img
                        src="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=300&auto=format&fit=crop&q=80"
                        alt="Thermal Printer Solution"
                        style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }}
                      />
                    </div>
                    <button onClick={() => setActivePrinterSlide((c) => c === 3 ? 1 : c + 1)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "24px", cursor: "pointer", padding: "4px" }} aria-label="Next">
                      ›
                    </button>
                  </div>

                  {/* Dots */}
                  <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "16px" }}>
                    {[1, 2, 3].map((i) => (
                      <button
                        key={i}
                        onClick={() => setActivePrinterSlide(i)}
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "3px",
                          background: i === activePrinterSlide ? "#113e79" : "#cbd5e1",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          transition: "background 0.2s"
                        }}
                        aria-label={`Printer Slide ${i}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* IOT Solutions Card */}
              <div className="col-12 col-sm-6">
                <div className="p-4 bg-white" style={{ border: "1px solid #e2e8f0", borderRadius: "12px", position: "relative", textAlign: "center", boxShadow: "0 4px 20px rgba(0,0,0,0.02)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "16px" }}>
                    <i className="fas fa-satellite-dish" style={{ color: "#113e79", fontSize: "20px" }} />
                    <span style={{ fontSize: "13px", fontWeight: "800", color: "#113e79", textTransform: "uppercase", letterSpacing: "0.5px", fontFamily: "var(--sf)" }}>
                      IOT Solutions
                    </span>
                  </div>

                  {/* Image Slider */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 0" }}>
                    <button onClick={() => setActiveIotSlide((c) => c === 1 ? 5 : c - 1)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "24px", cursor: "pointer", padding: "4px" }} aria-label="Previous">
                      ‹
                    </button>
                    <div style={{ width: "110px", height: "110px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img
                        src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&auto=format&fit=crop&q=80"
                        alt="IoT Solution Modules"
                        style={{ width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" }}
                      />
                    </div>
                    <button onClick={() => setActiveIotSlide((c) => c === 5 ? 1 : c + 1)} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: "24px", cursor: "pointer", padding: "4px" }} aria-label="Next">
                      ›
                    </button>
                  </div>

                  {/* Dots */}
                  <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "16px" }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        onClick={() => setActiveIotSlide(i)}
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "3px",
                          background: i === activeIotSlide ? "#113e79" : "#cbd5e1",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          transition: "background 0.2s"
                        }}
                        aria-label={`IoT Slide ${i}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
