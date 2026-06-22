import React, { useState, useEffect } from "react";
import { X, Sparkles, Activity, FileText, CheckCircle2, Sliders } from "lucide-react";

interface SpectrumSubject {
  id: string;
  name: string;
  category: string;
  signature: string;
  elements: { name: string; abundance: string; peakWavelength: number; color: string }[];
  baseFormula: (x: number) => number; // Custom mathematical function for SVG plot shape!
}

const SPECTRAL_SUBJECTS: SpectrumSubject[] = [
  {
    id: "primordial-threads",
    name: "Primordial Hydrogen Threads (13.1B LY)",
    category: "Deep Field",
    signature: "Lyman-Alpha Filament Cohesion",
    elements: [
      { name: "Ionized Hydrogen (H-α)", abundance: "89.2%", peakWavelength: 656, color: "#ef4444" },
      { name: "Helium Spectri (He-I)", abundance: "9.5%", peakWavelength: 587, color: "#eab308" },
      { name: "Ionized Deuterium", abundance: "1.3%", peakWavelength: 410, color: "#3b82f6" },
    ],
    baseFormula: (x) => {
      // Create jagged peaks corresponding to peakWavelengths (mapped to x coordinates 0-100)
      const peak1 = Math.exp(-Math.pow((x - 65.6), 2) / 12) * 65; // H-alpha
      const peak2 = Math.exp(-Math.pow((x - 58.7), 2) / 6) * 35;  // He-I
      const peak3 = Math.exp(-Math.pow((x - 41.0), 2) / 4) * 20;  // Deuterium
      const noise = Math.sin(x * 1.5) * 3 + Math.cos(x * 4.2) * 2;
      return 15 + peak1 + peak2 + peak3 + noise;
    }
  },
  {
    id: "astraea-4b-atmosphere",
    name: "Atmosphere of Astraea-4b (Gas Giant)",
    category: "Exoplanets",
    signature: "Infrared Absorption Matrix",
    elements: [
      { name: "Water Vapor (H₂O)", abundance: "3.71%", peakWavelength: 940, color: "#06b6d4" },
      { name: "Silicate Dust (SiO₂)", abundance: "1.24%", peakWavelength: 820, color: "#a8a29e" },
      { name: "Methane (CH₄)", abundance: "0.85%", peakWavelength: 440, color: "#10b981" },
    ],
    baseFormula: (x) => {
      const peak1 = Math.exp(-Math.pow((x - 94.0), 2) / 32) * 55; // H2O wide absorption dip
      const peak2 = Math.exp(-Math.pow((x - 82.0), 2) / 15) * 25; // SiO2 peak
      const peak3 = Math.exp(-Math.pow((x - 44.0), 2) / 8) * 40;  // CH4 peak
      const noise = Math.cos(x * 2.2) * 4 + Math.sin(x * 6.5) * 1.5;
      return 10 + peak1 + peak2 + peak3 + noise;
    }
  },
  {
    id: "europa-cryovolcano",
    name: "Europa southern Cryo-Plumes",
    category: "Tectonic",
    signature: "Brine Plume Spectrometry",
    elements: [
      { name: "Sodium Chloride (NaCl)", abundance: "4.82%", peakWavelength: 589, color: "#f97316" },
      { name: "Sulfate Brines (SO₄)", abundance: "2.11%", peakWavelength: 760, color: "#84cc16" },
      { name: "Molecular Water (H₂O Ice)", abundance: "91.3%", peakWavelength: 850, color: "#38bdf8" },
    ],
    baseFormula: (x) => {
      const peak1 = Math.exp(-Math.pow((x - 58.9), 2) / 4) * 75;  // NaCl very sharp sodium D-line peak
      const peak2 = Math.exp(-Math.pow((x - 76.0), 2) / 18) * 30; // Sulfates
      const peak3 = Math.exp(-Math.pow((x - 85.0), 2) / 25) * 50; // Ice/Water H2O wide bump
      const noise = Math.sin(x * 12.0) * 0.8 + Math.cos(x * 1.3) * 3;
      return 8 + peak1 + peak2 + peak3 + noise;
    }
  },
  {
    id: "cosmic-lens",
    name: "Cosmic Filament Gravity Lens Node",
    category: "Deep Field",
    signature: "Relativistic Redshifted Core",
    elements: [
      { name: "Redshifted Ionized Hydrogen", abundance: "74.1%", peakWavelength: 810, color: "#dc2626" },
      { name: "Dark Matter Halo Gravitational Lens", abundance: "Est: 10x Lens Factor", peakWavelength: 480, color: "#c084fc" },
    ],
    baseFormula: (x) => {
      const peak1 = Math.exp(-Math.pow((x - 81.0), 2) / 10) * 60; // Redshifted peak
      const peak2 = Math.exp(-Math.pow((x - 48.0), 2) / 40) * 45; // Dark matter dispersion curve
      const noise = Math.sin(x * 0.8) * 5 + Math.cos(x * 3.5) * 2.5;
      return 20 + peak1 + peak2 + noise;
    }
  }
];

interface SpectrumAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSubjectId?: string;
}

export default function SpectrumAnalyzerModal({ isOpen, onClose, initialSubjectId }: SpectrumAnalyzerModalProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjectId || SPECTRAL_SUBJECTS[0].id
  );
  const [wavelengthSweep, setWavelengthSweep] = useState<number>(550); // Wavelength sweep parameter in nm
  const [activeElementHighlight, setActiveElementHighlight] = useState<string | null>(null);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calibrationLog, setCalibrationLog] = useState<string[]>([]);
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const [isCalibrated, setIsCalibrated] = useState<boolean>(false);

  const activeSubject = SPECTRAL_SUBJECTS.find((sub) => sub.id === selectedSubjectId) || SPECTRAL_SUBJECTS[0];

  // Auto scroll/play log generation during spectroscopy calibration run
  useEffect(() => {
    if (!isCalibrating) return;

    setCalibrationLog(["INITIATING DEEP-SKY INTERFEROMETER ARRAY CALIBRATION...", "CONNECTING SCANNER NODE S7...", "ALIGNED COORDINATES: 12h56m / +28°14'"]);
    setCalibrationProgress(5);

    const interval = setInterval(() => {
      setCalibrationProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 15) + 5;
        if (next >= 100) {
          clearInterval(interval);
          setIsCalibrating(false);
          setIsCalibrated(true);
          setCalibrationLog((logs) => [
            ...logs,
            "COSMIC RAY BACKSCATTER SCRUBBED • COMPLETED",
            "SPECTRAL TRANSMISSIVITY RATIO INGESTED: 0.994",
            "VERIFIED CHEMICAL COMPOSITION MODEL DEPLOYED!"
          ]);
          return 100;
        }

        // Add fun simulation logs
        const mockLogs = [
          `CALIBRATING RECEIVER SENSITIVITY...`,
          `RESOLVING WAVE BAND AT ${Math.floor(400 + (next / 100) * 600)}nm...`,
          `ACQUIRING COHESIS MATRIX...`,
          `LENS GAIN FLUID ADJUSTING...`,
          `MATCHED CHEMICAL EMISSION PEAKS DECODED...`,
        ];
        
        setCalibrationLog((logs) => [
          ...logs, 
          mockLogs[Math.floor(Math.random() * mockLogs.length)]
        ]);

        return next;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [isCalibrating]);

  if (!isOpen) return null;

  // Generate SVG graph coordinates dynamically
  const svgWidth = 500;
  const svgHeight = 220;
  
  // Create coordinate layout based on formula
  const points: { x: number; y: number; wl: number }[] = [];
  for (let i = 0; i <= 100; i++) {
    const wl = 350 + (i / 100) * (1100 - 350); // Map index 0-100 to 350nm - 1100nm limits
    const amplitude = activeSubject.baseFormula(i);
    const pixelX = (i / 100) * svgWidth;
    const pixelY = svgHeight - (amplitude / 100) * (svgHeight - 40) - 20;
    points.push({ x: pixelX, y: pixelY, wl });
  }

  // Generate path string
  const pathD = points.reduce((acc, p, idx) => {
    return acc + `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }, "");

  // Find y-pixel coordinate of currently swept wavelength
  const findSweptY = () => {
    const ratio = (wavelengthSweep - 350) / (1100 - 350);
    const index = Math.min(100, Math.max(0, Math.floor(ratio * 100)));
    return points[index]?.y || svgHeight / 2;
  };

  const currentSweptX = ((wavelengthSweep - 350) / (1100 - 350)) * svgWidth;
  const currentSweptY = findSweptY();

  // Find close elements matched to currently swept wavelength within tolerance
  const matchedElement = activeSubject.elements.find(
    (el) => Math.abs(el.peakWavelength - wavelengthSweep) <= 25
  );

  const handleStartCalibration = () => {
    setIsCalibrated(false);
    setIsCalibrating(true);
  };

  return (
    <div className="fixed inset-0 bg-black/95 backdrop-blur-md z-[210] flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-5xl bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full max-h-[92vh] md:max-h-[690px] animate-fade-in relative">
        
        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 bg-black/30">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-[#e8702a]" />
            <div>
              <h3 className="text-white text-md font-medium font-mono uppercase tracking-widest">
                Deep-Space Spectrometric Laboratory
              </h3>
              <p className="text-white/40 text-[10px] uppercase font-mono tracking-wider">
                Precision wavelength telemetry decoder suite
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

        {/* Workspace Body container */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Main Controls & Catalog checklist - left panel */}
          <div className="w-full md:w-1/3 bg-black/20 p-5 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between overflow-y-auto">
            <div>
              <span className="block text-[10px] text-[#e8702a] font-mono uppercase tracking-widest mb-3 font-semibold">
                I. SPECTROSCOPIC TARGETS
              </span>
              
              <div className="space-y-2 mb-6">
                {SPECTRAL_SUBJECTS.map((sub) => {
                  const isCur = selectedSubjectId === sub.id;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => {
                        setSelectedSubjectId(sub.id);
                        setIsCalibrated(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col ${
                        isCur
                          ? "bg-[#e8702a]/10 border-[#e8702a] text-white"
                          : "bg-white/5 border-white/5 text-white/50 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-[#e8702a] uppercase tracking-wider">
                          {sub.category}
                        </span>
                        {isCur && <span className="w-1.5 h-1.5 rounded-full bg-[#cb5616] animate-pulse"></span>}
                      </div>
                      <span className="text-sm font-medium tracking-tight mt-1">{sub.name}</span>
                      <span className="text-[10px] text-white/30 font-mono mt-0.5">{sub.signature}</span>
                    </button>
                  );
                })}
              </div>

              <span className="block text-[10px] text-[#e8702a] font-mono uppercase tracking-widest mb-3 font-semibold">
                II. ELEMENT PROFILES
              </span>

              <div className="space-y-1.5">
                {activeSubject.elements.map((el) => {
                  const isHovered = activeElementHighlight === el.name;
                  return (
                    <button
                      key={el.name}
                      onMouseEnter={() => setActiveElementHighlight(el.name)}
                      onMouseLeave={() => setActiveElementHighlight(null)}
                      onClick={() => setWavelengthSweep(el.peakWavelength)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left text-xs font-mono transition-all border ${
                        isHovered 
                          ? "bg-white/10 border-white/20 text-white"
                          : "bg-white/5 border-white/5 text-white/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: el.color }}
                        />
                        <span>{el.name}</span>
                      </div>
                      <div className="text-right text-[10px] text-white/40 font-mono">
                        <span className="text-white/80 font-semibold">{el.abundance}</span>
                        <span className="ml-1.5 text-[9px] bg-white/5 px-1 py-0.5 rounded border border-white/5">{el.peakWavelength}nm</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Diagnostics triggers */}
            <div className="mt-6 pt-5 border-t border-white/10">
              <button
                onClick={handleStartCalibration}
                disabled={isCalibrating}
                className="w-full bg-[#e8702a] hover:bg-[#d2611f] disabled:bg-neutral-800 disabled:text-zinc-500 hover:scale-[1.01] text-white text-xs font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Sliders className="w-3.5 h-3.5 animate-spin-slow" />
                <span>{isCalibrating ? "ANALYZING TELEMETRY..." : "RUN ADVANCED SPECTRAL TEST"}</span>
              </button>
            </div>
          </div>

          {/* Graphical Display Spectrum and Sweep - right panel */}
          <div className="w-full md:w-2/3 p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Plot title */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h4 className="text-white font-medium text-lg leading-tight">Wavelength Transmissivity Wave-Plot</h4>
                  <p className="text-white/40 text-xs font-mono mt-0.5">SPECTROMETRY RESOLUTION FIELD ENCODED: 4K</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-white/30 font-mono block">MAPPING SPECTRA RANGE</span>
                  <span className="text-[#e8702a] text-sm font-semibold font-mono">350nm — 1100nm (UV/IR)</span>
                </div>
              </div>

              {/* Graphical Spectrometry Plot */}
              <div className="relative bg-black/40 border border-white/10 rounded-xl p-4 md:p-6 overflow-hidden">
                {/* Horizontal grid markings */}
                <div className="absolute inset-0 flex flex-col justify-between p-6 pointer-events-none opacity-20">
                  <div className="border-t border-white/20 w-full text-[9px] font-mono text-white/40 text-right pt-0.5">TRANSMISSIVITY: 100%</div>
                  <div className="border-t border-white/20 w-full text-[9px] font-mono text-white/40 text-right pt-0.5">75%</div>
                  <div className="border-t border-white/20 w-full text-[9px] font-mono text-white/40 text-right pt-0.5">50%</div>
                  <div className="border-t border-white/20 w-full text-[9px] font-mono text-white/40 text-right pt-0.5">25%</div>
                  <div className="border-t border-white/10 w-full text-[9px] font-mono text-white/40 text-right pt-0.5">0%</div>
                </div>

                {/* SVG Graph rendering dynamic wave form */}
                <svg
                  className="w-full h-[220px] overflow-visible relative z-10"
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  preserveAspectRatio="none"
                >
                  {/* Glowing peak highlight zones */}
                  {activeSubject.elements.map((el) => {
                    const ratio = (el.peakWavelength - 350) / (1100 - 350);
                    const peakX = ratio * svgWidth;
                    const isHigh = activeElementHighlight === el.name;
                    return (
                      <g key={el.name}>
                        <line
                          x1={peakX}
                          y1={0}
                          x2={peakX}
                          y2={svgHeight}
                          stroke={el.color}
                          strokeDasharray="4,4"
                          strokeWidth={isHigh ? 2 : 0.6}
                          className="opacity-40 transition-all duration-300"
                        />
                        <circle
                          cx={peakX}
                          cy={svgHeight - 15}
                          r={isHigh ? 5 : 3}
                          fill={el.color}
                          className="animate-pulse"
                        />
                      </g>
                    );
                  })}

                  {/* Base Wave Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#e8702a"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_rgba(232,112,42,0.3)] transition-all duration-500"
                  />

                  {/* Gradient Area Fill */}
                  <path
                    d={`${pathD} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`}
                    fill="url(#wave-gradient)"
                    className="opacity-15 transition-all duration-500"
                  />

                  {/* Sweep vertical scanning line coordinate indicator */}
                  <line
                    x1={currentSweptX}
                    y1={0}
                    x2={currentSweptX}
                    y2={svgHeight}
                    stroke="#38bdf8"
                    strokeWidth="2.0"
                    className="drop-shadow-[0_0_4px_rgba(56,189,248,0.5)] cursor-ew-resize"
                  />
                  
                  {/* Swept dot */}
                  <circle
                    cx={currentSweptX}
                    cy={currentSweptY}
                    r="5"
                    fill="#38bdf8"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="drop-shadow-[0_0_8px_#38bdf8] transition-all duration-75"
                  />

                  <defs>
                    <linearGradient id="wave-gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e8702a" />
                      <stop offset="100%" stopColor="#09090c" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* X-Axis labels */}
                <div className="flex justify-between items-center text-[10px] font-mono text-white/30 z-10 mt-2 border-t border-white/5 pt-2">
                  <span>350nm (UV)</span>
                  <span>537nm</span>
                  <span>725nm</span>
                  <span>912nm</span>
                  <span>1100nm (IR)</span>
                </div>
              </div>

              {/* Slider Controller and sweep feedback */}
              <div className="mt-6 flex flex-col sm:flex-row items-center gap-6 bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex-1 w-full text-left">
                  <div className="flex items-center justify-between text-xs font-semibold font-mono tracking-wide text-white/80 mb-2">
                    <span className="flex items-center gap-1.5"><Sliders className="w-3 text-sky-400" /> MANUAL TUNING SWEEP:</span>
                    <span className="text-[#38bdf8] bg-sky-500/10 px-2 py-0.5 rounded font-mono text-sm">{wavelengthSweep}nm</span>
                  </div>
                  <input
                    type="range"
                    min="350"
                    max="1100"
                    value={wavelengthSweep}
                    onChange={(e) => setWavelengthSweep(parseInt(e.target.value, 10))}
                    className="w-full accent-[#38bdf8] bg-white/10 h-1.5 rounded-lg appearance-none cursor-ew-resize outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-white/30 font-mono mt-1">
                    <span>UltraViolet Limits</span>
                    <span>Mid visible spectrum</span>
                    <span>InfraRed Limits</span>
                  </div>
                </div>

                {/* Interactive Feedback Readout */}
                <div className="w-full sm:w-[200px] bg-black/60 border border-white/15 p-3.5 rounded-lg flex flex-col justify-center shrink-0">
                  <span className="text-[9px] font-mono text-white/40 block mb-0.5 uppercase">Chemical Sweep Lock</span>
                  {matchedElement ? (
                    <div>
                      <span className="text-[#38bdf8] text-sm font-semibold font-mono leading-tight flex items-center gap-1">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400"></span>
                        </span>
                        {matchedElement.name}
                      </span>
                      <span className="block text-[11px] font-mono text-white/60 mt-1">
                        Ratio Match: <span className="text-emerald-400 font-bold">{matchedElement.abundance}</span>
                      </span>
                      <span className="block text-[10px] text-white/30 font-mono mt-0.5">
                        Tuned Peak: {matchedElement.peakWavelength}nm
                      </span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-white/40 text-xs font-mono select-none block italic mt-1">
                        No focal compounds aligned at this band. Drag slider to tune.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Diagnostics progress logs panel */}
            <div className="mt-6 border-t border-white/10 pt-5">
              {(isCalibrating || isCalibrated) && (
                <div className="bg-black/60 border border-white/15 rounded-xl p-4 font-mono text-xs text-left animate-fade-in">
                  <div className="flex items-center justify-between text-[10px] text-[#e8702a] font-bold uppercase pb-2 border-b border-white/5 mb-3">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 animate-pulse" />
                      CALIBRATION LOG FEED
                    </span>
                    <span>Progress: {calibrationProgress}%</span>
                  </div>

                  {isCalibrating && (
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mb-3">
                      <div 
                        className="bg-[#e8702a] h-full rounded-full transition-all duration-300"
                        style={{ width: `${calibrationProgress}%` }}
                      />
                    </div>
                  )}

                  <div className="max-h-[110px] overflow-y-auto space-y-1 text-white/70 select-text leading-relaxed font-mono text-[11px]">
                    {calibrationLog.map((log, index) => (
                      <div key={index} className="flex gap-2">
                        <span className="text-white/30">[{1842 + index}]</span>
                        <span className={log.includes("COMPLETED") || log.includes("VERIFIED") ? "text-emerald-400 font-semibold" : ""}>{log}</span>
                      </div>
                    ))}
                  </div>

                  {isCalibrated && (
                    <div className="mt-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 flex gap-2.5 items-start">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="text-[11px] font-sans text-zinc-300">
                        <strong className="text-emerald-400 block mb-0.5">Spectral Analysis Match Certified</strong>
                        Subject aligns 99% with reference catalog modeling specifications. Compound densities verified with standard cosmological indicators. Report archived.
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer and cancel action */}
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/5">
              <span className="text-[10px] text-white/30 font-mono">
                COOPERATIVE SCIENCE TELEMETRY DIRECTIVES • CODENAME: STRATA-SPECTRA
              </span>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-white hover:bg-zinc-200 text-gray-950 font-semibold text-xs rounded-full transition-all shadow-md cursor-pointer"
              >
                Close Diagnostic Dashboard
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
