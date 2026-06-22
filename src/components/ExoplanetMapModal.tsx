import React, { useState, useEffect, useRef } from "react";
import { X, Globe, Compass, RefreshCw, ZoomIn, Eye, Layers } from "lucide-react";

interface ExoplanetMapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ScanMode = "thermal" | "magnetosphere" | "atmosphere" | "gravity";

interface Hotspot {
  id: string;
  name: string;
  lat: string;
  lon: string;
  val: string;
  desc: string;
  x: number;
  y: number;
}

const SURFACE_HOTSPOTS: Hotspot[] = [
  { id: "periastron-vent", name: "Periastron Friction Vent", lat: "12° N", lon: "45° W", val: "+1480K", desc: "Violent internal frictional heating slot caused by tidal gravity locks of the nearby twin host system.", x: 190, y: 70 },
  { id: "silicate-cyclone", name: "Silicate Gale Eye Vortex", lat: "5° S", lon: "126° E", val: "940m/s", desc: "A colossal super-rotating vortex storm driving sand, quartz droplets, and vaporized gas clouds sideways.", x: 260, y: 150 },
  { id: "terminator-front", name: "Cold Terminator Interface", lat: "80° N", lon: "180° W", val: "+520K", desc: "The cool boundary strip dividing the daylight tide-locked scorched face from the perpetual frozen backside.", x: 120, y: 110 },
  { id: "core-gravity-bulge", name: "Core Magneto Node", lat: "45° S", lon: "10° E", val: "4.8 Gauss", desc: "Intense auroral magnetic node generating massive plasma loops reaching high exospheric heights.", x: 160, y: 220 }
];

export default function ExoplanetMapModal({ isOpen, onClose }: ExoplanetMapModalProps) {
  const [activeScanMode, setActiveScanMode] = useState<ScanMode>("thermal");
  const [orbitalSpeed, setOrbitalSpeed] = useState<number>(1); // 1 = Normal orbital velocity
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>("periastron-vent");
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const orbitalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  const activeHotspot = SURFACE_HOTSPOTS.find(h => h.id === selectedHotspotId) || SURFACE_HOTSPOTS[0];

  // Orbital system simulation loop (Canvas)
  useEffect(() => {
    if (!isOpen) return;

    const canvas = orbitalCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Render configuration
    let anglePlanet = 0;
    let angleMoon1 = 0.5;
    let angleMoon2 = 1.8;

    const tick = () => {
      if (!canvas || !ctx) return;

      const width = canvas.width = canvas.clientWidth || 380;
      const height = canvas.height = canvas.clientHeight || 280;
      const cx = width / 2;
      const cy = height / 2;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw central yellow-orange twin dwarf stars
      const starGlow = ctx.createRadialGradient(cx, cy, 3, cx, cy, 38);
      starGlow.addColorStop(0, "rgba(255, 230, 180, 1.0)");
      starGlow.addColorStop(0.3, "rgba(232, 112, 42, 0.8)");
      starGlow.addColorStop(0.7, "rgba(232, 112, 42, 0.2)");
      starGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fillStyle = starGlow;
      ctx.fill();

      // Glowing core tiny yellow circles
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      // Draw orbit rings
      ctx.strokeStyle = "rgba(232, 112, 42, 0.15)";
      ctx.lineWidth = 1;
      
      // Orbit Ring 1 (Planet Astraea-4b)
      const radiusPlanet = width * 0.28;
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPlanet, 0, Math.PI * 2);
      ctx.stroke();

      // Outer moon orbiting belt rings
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPlanet + 35, 0, Math.PI * 2);
      ctx.stroke();

      // Orbit sweep line scanning radar
      if (isRotating) {
        anglePlanet += 0.008 * orbitalSpeed;
        angleMoon1 += 0.015 * orbitalSpeed;
        angleMoon2 -= 0.005 * orbitalSpeed;
      }

      // Draw planetary scanning sweep radar cone
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(
        cx, 
        cy, 
        width * 0.45, 
        anglePlanet - 0.2, 
        anglePlanet + 0.2
      );
      ctx.lineTo(cx, cy);
      const radarGlow = ctx.createRadialGradient(cx, cy, 5, cx, cy, width * 0.42);
      radarGlow.addColorStop(0, "rgba(56, 189, 248, 0.0)");
      radarGlow.addColorStop(0.8, "rgba(56, 189, 248, 0.03)");
      radarGlow.addColorStop(1, "rgba(56, 189, 248, 0.09)");
      ctx.fillStyle = radarGlow;
      ctx.fill();

      // 2. Compute Planet Astraea-4b center coordinates
      const px = cx + Math.cos(anglePlanet) * radiusPlanet;
      const py = cy + Math.sin(anglePlanet) * radiusPlanet;

      // Draw planet body
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fillStyle = "#0c4a6e"; // Sky blue base gas giant
      ctx.fill();

      // Draw atmospheric bands overlay on planet body
      const gradientBands = ctx.createLinearGradient(px - 14, py, px + 14, py);
      gradientBands.addColorStop(0, "rgba(232, 112, 42, 0.45)"); // Hot band
      gradientBands.addColorStop(0.5, "rgba(56, 189, 248, 0.5)"); // Silicate clouds band
      gradientBands.addColorStop(1, "rgba(12, 74, 110, 0.9)");
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fillStyle = gradientBands;
      ctx.fill();

      // Draw planet outline highlights
      ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.stroke();

      // Planet exomoons orbit loops
      // Moon 1
      const mx1 = px + Math.cos(angleMoon1) * 22;
      const my1 = py + Math.sin(angleMoon1) * 22;
      ctx.beginPath();
      ctx.arc(mx1, my1, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#facc15"; // Glowing sulphur exofriction moon
      ctx.fill();

      // Moon 1 Orbit line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(px, py, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Moon 2 (faint distant companion moon)
      const mx2 = px + Math.cos(angleMoon2) * 36;
      const my2 = py + Math.sin(angleMoon2) * 34;
      ctx.beginPath();
      ctx.arc(mx2, my2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#a1a1aa";
      ctx.fill();

      // Vector connectors targeting telemetry line
      ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]); // clear

      // Draw labeling text next to planet
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.font = "bold 9px monospace";
      ctx.fillText("ASTRAEA-4b [GAS GIANT]", px + 18, py + 3);

      animationRef.current = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isOpen, orbitalSpeed, isRotating]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[210] flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-5xl bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full max-h-[92vh] md:max-h-[690px] animate-fade-in">
        
        {/* Banner header Toolbar */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-black/30">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-[#e8702a] animate-spin-slow" />
            <div>
              <h3 className="text-white text-md font-medium font-mono uppercase tracking-widest">
                Exoplanetary Geodesic Mapping Console
              </h3>
              <p className="text-white/40 text-[10px] uppercase font-mono tracking-wider">
                ORBITAL MODEL SYNERGY & SURVEY TELEMETRY DECK • SYSTEM: ASTRAEA-4
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/40 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Console Workspace block */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Physical Parameters - Left panel */}
          <div className="w-full md:w-1/4 bg-black/20 p-5 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div>
                <span className="text-[10px] text-[#e8702a] font-mono uppercase tracking-wider block mb-2 font-semibold">
                  I. STELLAR COORDINATES
                </span>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-white/50"><span>RIGHT ASC:</span> <span className="text-white">RA 12h56m</span></div>
                  <div className="flex justify-between text-white/50"><span>DECLINATION:</span> <span className="text-white">DEC -08°24'</span></div>
                  <div className="flex justify-between text-white/50"><span>SOLAR DIST:</span> <span className="text-white">240.5 LY</span></div>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-[#e8702a] font-mono uppercase tracking-wider block mb-2 font-semibold">
                  II. GRAVITATIONAL PROFILE
                </span>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] text-white/40 font-mono block">PLANETARY MASS</span>
                    <span className="text-white font-semibold text-sm">1.24x Jupiter (394.1 M⊕)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/40 font-mono block">SURFACE GRAVITY</span>
                    <span className="text-white font-semibold text-sm">1.33g (13.04 m/s²)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-white/40 font-mono block">SEMI-MAJOR AXIS</span>
                    <span className="text-white font-semibold text-sm">0.048 AU (scorching orbit)</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] text-[#e8702a] font-mono uppercase tracking-wider block mb-2 font-semibold">
                  III. ACTIVE SPECTRAL REPORT
                </span>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5 text-[11px] leading-relaxed text-white/70">
                  Hydrogen back-dispersion models identify extreme chemical friction loop anomalies generated inside Astraea-4b's helium boundary core. Stellar wind erosion rate is high.
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="text-center font-mono text-[9px] text-[#e8702a] uppercase tracking-wider">
                🛰 SYSTEMS STATUS: EXCELLENT
              </div>
            </div>
          </div>

          {/* Central Orbit Map Screen - Middle panel */}
          <div className="w-full md:w-2/5 p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10 relative">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-[#38bdf8] font-mono uppercase tracking-widest font-semibold">
                  ORBITAL SWEEP RADAR
                </span>
                <button 
                  onClick={() => setIsRotating(!isRotating)}
                  className={`p-1 rounded-md text-[10px] font-mono border transition-all ${
                    isRotating ? "bg-sky-500/10 border-sky-500 text-sky-400" : "bg-white/5 border-white/10 text-white/40 hover:bg-white/10"
                  }`}
                >
                  {isRotating ? "SWEEDER: ACQUIRING" : "SWEEDER: PAUSED"}
                </button>
              </div>
              <p className="text-white/50 text-[11px] font-light leading-relaxed mb-4">
                Simulated real-time sweep tracking of the inner twin-star gravity well, orbital velocities, and tidally aligned moons.
              </p>
            </div>

            {/* Canvas for Orbit loops */}
            <div className="flex-1 w-full bg-black/40 border border-white/10 rounded-xl relative overflow-hidden flex items-center justify-center min-h-[220px]">
              <canvas 
                ref={orbitalCanvasRef} 
                className="w-full h-full"
              />
              <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 text-[9px] font-mono text-white/40 bg-black/65 px-2 py-1 rounded border border-white/5">
                <Compass className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
                <span>HELIO SPAN REF: 4AU</span>
              </div>
            </div>

            {/* Orbital speed controller sliders */}
            <div className="mt-4 bg-white/5 p-3.5 rounded-lg border border-white/5">
              <div className="flex items-center justify-between text-[11px] font-mono text-white/80 font-semibold mb-2">
                <span>ORBIT TIME COMPONENT FACTOR:</span>
                <span className="text-[#38bdf8]">{orbitalSpeed}x VEL</span>
              </div>
              <input 
                type="range"
                min="0.2"
                max="4.0"
                step="0.1"
                value={orbitalSpeed}
                onChange={(e) => setOrbitalSpeed(parseFloat(e.target.value))}
                className="w-full accent-[#38bdf8] bg-white/10 h-1 rounded appearance-none cursor-pointer outline-none"
              />
              <div className="flex justify-between text-[8px] text-white/30 font-mono mt-1 uppercase">
                <span>Standard drift</span>
                <span>Hyper accretion rate</span>
              </div>
            </div>
          </div>

          {/* Planet Surface Projection & Hotspots - Right panel */}
          <div className="w-full md:w-1/3 p-5 flex flex-col justify-between overflow-y-auto bg-black/10">
            <div>
              <span className="block text-[10px] text-[#e8702a] font-mono uppercase tracking-widest mb-3 font-semibold">
                SURFACE THERMOLOGICAL SCANNER
              </span>

              {/* Scan modes buttons tabs */}
              <div className="grid grid-cols-4 gap-1.5 mb-5 select-none">
                {(["thermal", "magnetosphere", "atmosphere", "gravity"] as ScanMode[]).map((mode) => {
                  const isCur = activeScanMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setActiveScanMode(mode)}
                      className={`text-[9px] font-mono py-1.5 rounded-md border text-center transition-all uppercase ${
                        isCur
                          ? "bg-[#e8702a]/10 border-[#e8702a] text-white font-bold"
                          : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {mode.substring(0, 5)}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Concentric Planet Visual Globe Scan Map projection */}
              <div className="relative bg-black/60 border border-white/10 rounded-xl aspect-[1.3] overflow-hidden flex items-center justify-center">
                {/* Surface background projection graphics (Simulating planet maps) */}
                <div 
                  className={`absolute inset-4 rounded-full border border-white/20 overflow-hidden bg-contain bg-center transition-all duration-500 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] ${
                    activeScanMode === "thermal" 
                      ? "bg-[radial-gradient(circle_at_center,_#ef4444_0%,_#f97316_40%,_#3b82f6_90%)]"
                      : activeScanMode === "magnetosphere"
                      ? "bg-[radial-gradient(ellipse_at_top,_#818cf8_10%,_#4f46e5_50%,_#090514_100%)] animate-pulse"
                      : activeScanMode === "atmosphere"
                      ? "bg-[radial-gradient(circle_at_25%_25%,_rgba(56,189,248,0.8)_0%,_rgba(12,74,110,_0.8)_60%,_#030712_100%)]"
                      : "bg-[linear-gradient(135deg,_#10b981_0%,_#064e3b_100%)]"
                  }`}
                >
                  {/* Visual topographical concentric scan coordinate lines overlay */}
                  <div className="absolute inset-0 border-r border-t border-b border-l border-white/10 pointer-events-none grid grid-cols-5 grid-rows-5 opacity-40" />
                  
                  {/* Glowing core orbital sweep ring */}
                  <div className="absolute inset-8 rounded-full border border-white/5 animate-spin-slow pointer-events-none" />
                  <div className="absolute inset-16 rounded-full border border-dashed border-white/10 animate-spin-slow pointer-events-none" style={{ animationDirection: "reverse" }} />

                  {/* Interactively plot Hotspots targets buttons */}
                  {SURFACE_HOTSPOTS.map((h) => {
                    const isSelected = selectedHotspotId === h.id;
                    return (
                      <button
                        key={h.id}
                        onClick={() => setSelectedHotspotId(h.id)}
                        className="absolute w-5 h-5 flex items-center justify-center -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 z-25 group"
                        style={{ left: h.x, top: h.y }}
                      >
                        <span className="absolute flex h-3 w-3">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            isSelected ? "bg-white" : "bg-[#e8702a]"
                          }`}></span>
                          <span className={`relative inline-flex rounded-full h-3 w-3 border ${
                            isSelected ? "bg-white border-sky-400 scale-110" : "bg-[#e8702a] border-white/25"
                          }`}></span>
                        </span>
                        
                        {/* Tooltip on hover */}
                        <span className="hidden group-hover:block absolute bg-black/90 border border-white/15 px-2 py-0.5 rounded text-[8px] font-mono text-white tracking-normal whitespace-nowrap -bottom-6 left-1/2 -translate-x-1/2 z-50 shadow-md">
                          {h.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="absolute bottom-2.5 left-2.5 text-[8px] font-mono text-white/30 bg-black/60 px-1.5 py-0.5 rounded">
                  LAT/LON RATIO: SCALED 1.5:1
                </div>
              </div>

              {/* Surface coordinate metrics log details block */}
              <div className="mt-5 bg-black/40 border border-white/15 rounded-xl p-4 text-left animate-fade-in">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-3.5 h-3.5 text-[#e8702a]" />
                  <span className="text-[10px] font-mono text-[#e8702a] uppercase tracking-wider font-semibold">
                    SCAN READOUT LOCK
                  </span>
                </div>
                <h4 className="text-white text-xs font-mono font-bold">{activeHotspot.name}</h4>
                <div className="grid grid-cols-3 gap-2 my-2.5 text-[10px] font-mono">
                  <div className="bg-white/5 p-1.5 rounded text-center border border-white/5">
                    <span className="text-white/40 block text-[8px] uppercase">LATITUDE</span>
                    <span className="text-white font-semibold">{activeHotspot.lat}</span>
                  </div>
                  <div className="bg-white/5 p-1.5 rounded text-center border border-white/5">
                    <span className="text-white/40 block text-[8px] uppercase">LONGITUDE</span>
                    <span className="text-white font-semibold">{activeHotspot.lon}</span>
                  </div>
                  <div className="bg-white/5 p-1.5 rounded text-center border border-white/5">
                    <span className="text-white/40 block text-[8px] uppercase">SCAN METRIC</span>
                    <span className="text-[#e8702a] font-semibold">{activeHotspot.val}</span>
                  </div>
                </div>
                <p className="text-[11px] font-sans text-white/60 leading-relaxed font-light">
                  {activeHotspot.desc}
                </p>
              </div>
            </div>

            {/* Bottom tools action footer */}
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/5">
              <span className="text-[10px] text-white/30 font-mono">
                TELEMETRY SCAN COMPLETION: 94.2%
              </span>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-white hover:bg-zinc-200 text-gray-950 font-semibold text-xs rounded-full transition-all shadow-md cursor-pointer font-sans"
              >
                Return to Atlas
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
