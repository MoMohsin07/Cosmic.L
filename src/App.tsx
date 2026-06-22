import { useEffect, useRef, useState } from 'react';
import { 
  Menu, 
  X, 
  Layers, 
  Compass, 
  Globe, 
  Info, 
  Sparkles, 
  BookOpen, 
  Search, 
  ArrowRight, 
  Mail, 
  Rocket, 
  Star, 
  Telescope,
  Orbit,
  Settings
} from 'lucide-react';
import RevealLayer from './components/RevealLayer';
import SpaceWarpAnimation from './components/SpaceWarpAnimation';
import SpectrumAnalyzerModal from './components/SpectrumAnalyzerModal';
import ExoplanetMapModal from './components/ExoplanetMapModal';

// Carefully selected premium copyright-free astronomical assets matching instructions
const BG_IMAGE_1 = "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=1920&q=80"; // Deep space, Star fields, Faint nebula
const BG_IMAGE_2 = "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=85"; // High-detail colorful nebula & galactic filaments

interface CosmicLayer {
  depth: string;
  name: string;
  composition: string;
  temp: string;
  fact: string;
}

const COSMIC_LAYERS: CosmicLayer[] = [
  {
    depth: "0 - 100,000 km",
    name: "Translunar Zone & Exosphere",
    composition: "Satellite debris, solar wind particles, atomic hydrogen",
    temp: "Var. (100K to 1500K)",
    fact: "The immediate orbital shroud of Earth, holding thousands of communication relays, meteorological scouts, and the threshold of planetary magnetic shield lines."
  },
  {
    depth: "100,000 km - 4.3 Light Years",
    name: "Interstellar Heliosphere Boundary",
    composition: "Interstellar dust, high-velocity baryons, micro-meteorites",
    temp: "approx. 3 Kelvin (-270°C)",
    fact: "The vast cold expanse dominated by solar wind termination shocks. Beyond this boundary lies the deep sea of other star systems, beginning with Alpha Centauri."
  },
  {
    depth: "4.3 LY - 26,000 Light Years",
    name: "Orion Spiral Arm & Stellar Incubators",
    composition: "Molecular hydrogen clouds, massive protostars, ionic nebulae",
    temp: "10K to 10^7 Kelvin",
    fact: "The Galactic filament holding our home solar system. This stratum is dense with interstellar nursery regions where new stars form inside colorful dust matrices."
  },
  {
    depth: "26,000 LY - 46.5 Billion Light Years",
    name: "The Deep Cosmic Web & CMB Surface",
    composition: "Dark matter halos, superclusters, early primordial gas",
    temp: "2.725 Kelvin",
    fact: "The boundary of the observable universe. At the extreme edge, the Cosmic Microwave Background glows in light emitted 13.8 billion years ago, encapsulating the primordial seed structures of all today's galaxies."
  }
];

export default function App() {
  const mouse = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  
  // Navigation active state
  const [activeTab, setActiveTab] = useState("Discover");
  
  // Mobile menu toggle
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Cosmic analysis modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLayerIndex, setSelectedLayerIndex] = useState(0);

  // New Interactive Modals state
  const [isSpectrumModalOpen, setIsSpectrumModalOpen] = useState(false);
  const [selectedSpectrumSubjectId, setSelectedSpectrumSubjectId] = useState<string | undefined>(undefined);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Background particle starfield effect
  const canvasStarsRef = useRef<HTMLCanvasElement | null>(null);

  // Active discovery filter for bento section
  const [discoveryFilter, setDiscoveryFilter] = useState("All");

  // Newsletter subscription state
  const [emailValue, setEmailValue] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [resendConfig, setResendConfig] = useState<{ isResendConfigured: boolean; subscribersCount: number } | null>(null);

  // Check Resend configurations at mount
  useEffect(() => {
    fetch("/api/config-status")
      .then((res) => res.json())
      .then((data) => setResendConfig(data))
      .catch((err) => console.error("Error fetching Resend status:", err));
  }, []);


  // Smooth lerped cursor spotlight
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (mouse.current.x === -999 && mouse.current.y === -999) {
        smooth.current = { x: e.clientX, y: e.clientY };
      }
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseLeave = () => {
      mouse.current = { x: -999, y: -999 };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        if (mouse.current.x === -999 && mouse.current.y === -999) {
          smooth.current = { x: touch.clientX, y: touch.clientY };
        }
        mouse.current = { x: touch.clientX, y: touch.clientY };
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const updatePosition = () => {
      if (mouse.current.x === -999 && mouse.current.y === -999) {
        if (smooth.current.x !== -999) {
          smooth.current.x += (-999 - smooth.current.x) * 0.1;
          smooth.current.y += (-999 - smooth.current.y) * 0.1;
          
          if (Math.abs(smooth.current.x - (-999)) < 1) {
            smooth.current = { x: -999, y: -999 };
          }
        }
        setCursorPos({ x: smooth.current.x, y: smooth.current.y });
      } else {
        if (smooth.current.x === -999) {
          smooth.current = { ...mouse.current };
        } else {
          smooth.current.x += (mouse.current.x - smooth.current.x) * 0.1;
          smooth.current.y += (mouse.current.y - smooth.current.y) * 0.1;
        }
        setCursorPos({ x: smooth.current.x, y: smooth.current.y });
      }
      rafRef.current = requestAnimationFrame(updatePosition);
    };

    rafRef.current = requestAnimationFrame(updatePosition);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Drifting Star Particles Effect inside spotlight & background
  useEffect(() => {
    const canvas = canvasStarsRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    const starCount = 65;
    const stars: Array<{ x: number; y: number; r: number; d: number; speed: number; opacity: number }> = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.2 + 0.4,
        d: Math.random() * starCount,
        speed: Math.random() * 0.2 + 0.05,
        opacity: Math.random() * 0.7 + 0.3
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      for (let i = 0; i < starCount; i++) {
        const s = stars[i];
        ctx.beginPath();
        // Subtle glow or particle fading
        const alpha = s.opacity * (Math.sin(Date.now() * 0.001 + s.d) * 0.3 + 0.7);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Move stars slowly down/left
        s.y += s.speed;
        s.x -= s.speed * 0.3;

        if (s.y > height) {
          s.y = 0;
          s.x = Math.random() * width;
        }
        if (s.x < 0) {
          s.x = width;
          s.y = Math.random() * height;
        }
      }
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Navigation click handlers
  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isTabActive = (tab: string) => activeTab === tab;

  return (
    <div id="cosmic-layers-root" className="min-h-screen bg-[#07070a] text-white selection:bg-[#e8702a]/40 tracking-[-0.02em] font-sans">
      
      {/* Navigation Layer */}
      <nav id="cosmic-navbar" className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between p-6 sm:p-10 transition-all duration-300 bg-gradient-to-b from-black/80 to-transparent">
        
        {/* Left Brand and Premium Logo */}
        <div 
          id="cosmic-brand-logo" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="z-[110] flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="bg-white/10 p-1.5 rounded-lg border border-white/15 backdrop-blur-md group-hover:bg-[#e8702a]/25 group-hover:border-[#e8702a]/30 transition-all duration-300 flex items-center justify-center">
            <svg 
              id="cosmic-vector-logo"
              width="28" 
              height="28" 
              viewBox="0 0 100 100" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg" 
              className="w-[28px] h-[28px] transition-transform duration-500 ease-out group-hover:scale-105"
            >
              <defs>
                <style>{`
                  @keyframes saturn-pulse {
                    0%, 100% { transform: scale(1); filter: drop-shadow(0 0 1px rgba(232, 112, 42, 0.3)); }
                    50% { transform: scale(1.06); filter: drop-shadow(0 0 6px rgba(232, 112, 42, 0.7)); }
                  }
                  .saturn-planet {
                    transform-origin: 50px 50px;
                    transition: all 0.5s ease;
                  }
                  .group:hover .saturn-planet {
                    animation: saturn-pulse 2s infinite ease-in-out;
                  }
                  .saturn-ring-system {
                    transform-origin: 50px 50px;
                    transition: transform 1s cubic-bezier(0.25, 1, 0.35, 1);
                  }
                  .group:hover .saturn-ring-system {
                    transform: rotate(155deg);
                  }
                  .saturn-moon-1 {
                    transform-origin: 50px 50px;
                    transition: transform 1.2s cubic-bezier(0.25, 1, 0.35, 1);
                  }
                  .group:hover .saturn-moon-1 {
                    transform: rotate(220deg);
                  }
                  .saturn-moon-2 {
                    transform-origin: 50px 50px;
                    transition: transform 1.6s cubic-bezier(0.25, 1, 0.35, 1);
                  }
                  .group:hover .saturn-moon-2 {
                    transform: rotate(-180deg);
                  }
                `}</style>

                <radialGradient id="saturn-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#e8702a" stopOpacity="0.5"/>
                  <stop offset="100%" stopColor="#e8702a" stopOpacity="0"/>
                </radialGradient>
                <linearGradient id="saturn-body" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff5eb" />
                  <stop offset="40%" stopColor="#f3d8bc" />
                  <stop offset="80%" stopColor="#d59952" />
                  <stop offset="100%" stopColor="#80501a" />
                </linearGradient>
                <radialGradient id="saturn-body-shadow" cx="30%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
                  <stop offset="65%" stopColor="#120c06" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.9" />
                </radialGradient>
                <linearGradient id="saturn-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffe6cc" stopOpacity="0.4" />
                  <stop offset="35%" stopColor="#e8702a" />
                  <stop offset="65%" stopColor="#ffd9b3" />
                  <stop offset="100%" stopColor="#663e14" stopOpacity="0.6" />
                </linearGradient>
              </defs>

              {/* Glowing atmosphere */}
              <circle cx="50" cy="50" r="24" fill="url(#saturn-glow)" className="opacity-40 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Background moon (orbiting visual detail) */}
              <circle cx="34" cy="22" r="1.8" fill="#ffd9b3" className="saturn-moon-1" />
              <circle cx="78" cy="74" r="2.5" fill="#ffffff" className="saturn-moon-2" />

              {/* Back side of the rings */}
              <g className="saturn-ring-system">
                <path d="M 14,50 A 40,11 -13 0,1 86,36" fill="none" stroke="url(#saturn-ring-gradient)" strokeWidth="5.5" strokeLinecap="round" opacity="0.8" />
                {/* Visual gap line inside the rings to represent Cassini Division */}
                <path d="M 17,50 A 37,9.5 -13 0,1 83,38" fill="none" stroke="#07070a" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
              </g>

              {/* Planet sphere */}
              <g className="saturn-planet">
                <circle cx="50" cy="50" r="19" fill="url(#saturn-body)" />
                <circle cx="50" cy="50" r="19" fill="url(#saturn-body-shadow)" />
              </g>

              {/* Front side of the rings to wrap realistically */}
              <g className="saturn-ring-system">
                <path d="M 86,50 A 40,11 -13 0,1 14,64" fill="none" stroke="url(#saturn-ring-gradient)" strokeWidth="5.5" strokeLinecap="round" />
                {/* Cassini Division front */}
                <path d="M 83,50 A 37,9.5 -13 0,1 17,62" fill="none" stroke="#07070a" strokeWidth="1" strokeLinecap="round" opacity="0.9" />
              </g>
            </svg>
          </div>
          <span className="text-white text-2xl font-playfair italic select-none font-medium tracking-tight">Cosmic Layers</span>
        </div>

        {/* Center Navigation Pill (Desktop and High-fidelity Desktop View) */}
        <div id="desktop-nav-pill" className="hidden md:flex absolute left-1/2 -translate-x-1/2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-2 py-1.5 items-center gap-1 shadow-2xl">
          {[
            { name: "Discover", label: "Discover", sect: "discoveries" },
            { name: "Atlas", label: "Atlas", sect: "atlas" },
            { name: "Research", label: "Research", sect: "research" },
            { name: "Missions", label: "Missions", sect: "missions" },
            { name: "Live Sky", label: "Live Sky", sect: "newsletter" }
          ].map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => {
                  setActiveTab(tab.name);
                  scrollToSection(tab.sect);
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 select-none ${
                  isActive 
                    ? "text-white bg-[#e8702a]/90 shadow-sm scale-100 font-semibold" 
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Action Trigger -> Observatory Signup */}
        <button 
          id="desktop-signup-button"
          onClick={() => scrollToSection("newsletter")}
          className="hidden md:block bg-white text-gray-950 text-sm font-semibold px-6 py-2.5 rounded-full hover:bg-gray-100 hover:scale-105 transition-all duration-200 shadow-md select-none transform active:scale-95"
        >
          Join Observatory
        </button>

        {/* Mobile Hamburger / Navigation System */}
        <button
          id="mobile-hamburger-button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden z-[110] p-2 bg-white/10 border border-white/20 rounded-full text-white backdrop-blur-md focus:outline-none hover:bg-white/20 transition-all active:scale-90"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Mobile Drawer Navigation and Social links */}
        <div 
          id="mobile-menu-drawer"
          className={`fixed inset-0 bg-black/95 backdrop-blur-xl z-[105] flex flex-col justify-between p-8 pt-28 md:hidden transition-all duration-500 ease-in-out ${
            isMobileMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"
          }`}
        >
          <div className="flex flex-col gap-6">
            <div className="border-b border-white/10 pb-4">
              <span className="text-[#e8702a] text-xs font-mono tracking-widest uppercase font-semibold">COSMOLOGY DIRECTORY</span>
            </div>
            {[
              { name: "Discover", label: "Discover", sect: "discoveries" },
              { name: "Atlas", label: "Atlas", sect: "atlas" },
              { name: "Research", label: "Research", sect: "research" },
              { name: "Missions", label: "Missions", sect: "missions" },
              { name: "Live Sky", label: "Live Sky", sect: "newsletter" }
            ].map((tab) => {
              const isActive = activeTab === tab.name;
              return (
                <button
                  key={tab.name}
                  onClick={() => {
                    setActiveTab(tab.name);
                    setIsMobileMenuOpen(false);
                    scrollToSection(tab.sect);
                  }}
                  className={`text-left text-2xl font-light py-2 px-3 rounded-xl transition-all ${
                    isActive 
                      ? "text-[#e8702a] font-normal pl-5 border-l-2 border-[#e8702a] bg-white/5" 
                      : "text-white/80 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-4">
            <button 
              onClick={() => {
                setIsMobileMenuOpen(false);
                scrollToSection("newsletter");
              }}
              className="w-full bg-[#e8702a] text-white text-center py-3.5 rounded-full font-medium shadow-lg shadow-[#e8702a]/20 hover:bg-[#d2611f] active:scale-95 transition-all text-sm"
            >
              Join Observatory Log
            </button>
            <div className="text-center text-xs text-white/30 tracking-wide font-mono mt-2">
              COSMIC LAYERS © 2026 RESEARCH NETWORK
            </div>
          </div>
        </div>

      </nav>

      {/* Hero Fullscreen Telescope Reveal Experience */}
      <section 
        id="cosmic-hero-section"
        className="relative w-full overflow-hidden h-screen bg-black" 
        style={{ height: '100dvh' }}
      >
        
        {/* Particle Overlay Starfield */}
        <canvas 
          ref={canvasStarsRef}
          id="background-starfield-canvas"
          className="absolute inset-0 z-[15] pointer-events-none opacity-80"
        />

        {/* Base Layer: Deep space, starfields, dark nebulae */}
        <div 
          id="hero-base-image"
          className="absolute inset-0 bg-center bg-cover bg-no-repeat z-10 hero-zoom select-none pointer-events-none"
          style={{ backgroundImage: `url(${BG_IMAGE_1})` }}
        />

        {/* Ambient Overlay for contrast and layout protection */}
        <div 
          id="ambient-shadow-overlay"
          className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/30 to-black/50 z-20 pointer-events-none" 
        />

        {/* Layer 2: Reveal Layer representing high-detailed colourful universe */}
        <div className="absolute inset-0 z-30 pointer-events-none brightness-[1.15] contrast-[1.08]">
          <RevealLayer 
            image={BG_IMAGE_2}
            cursorX={cursorPos.x}
            cursorY={cursorPos.y}
          />
        </div>

        {/* Fine interactive guidance ring around cursor spotlight */}
        {cursorPos.x !== -999 && cursorPos.y !== -999 && (
          <div 
            id="telescope-interactive-reticle"
            className="hidden md:block absolute w-8 h-8 rounded-full border border-[#e8702a]/40 bg-white/5 backdrop-blur-sm pointer-events-none z-40 transform -translate-x-1/2 -translate-y-1/2 transition-shadow duration-300"
            style={{ 
              left: `${cursorPos.x}px`, 
              top: `${cursorPos.y}px`,
              boxShadow: '0 0 30px rgba(232, 112, 42, 0.4)'
            }}
          />
        )}

        {/* Layer 3: Astronomical Display Typography */}
        <div 
          id="hero-heading-container" 
          className="absolute top-[18%] left-0 right-0 flex flex-col items-center text-center px-5 pointer-events-none z-50 select-none animate-pulse-slow"
        >
          <h1 className="text-white leading-[0.9]">
            <span 
              className="block font-playfair italic font-normal text-6xl sm:text-7xl md:text-9xl hero-anim hero-reveal tracking-tight text-white/95"
              style={{ letterSpacing: '-0.04em', animationDelay: '0.25s' }}
            >
              Beyond the
            </span>
            <span 
              className="block font-normal text-6xl sm:text-7xl md:text-9xl -mt-2 md:-mt-4 hero-anim hero-reveal tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/70"
              style={{ letterSpacing: '-0.06em', animationDelay: '0.42s' }}
            >
              visible universe
            </span>
          </h1>
          <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-[#e8702a]/60 to-transparent mt-8 hero-anim hero-fade hidden sm:block" style={{ animationDelay: '0.6s' }} />
        </div>

        {/* Layer 4: Bottom-Left Narrative Panel */}
        <div 
          id="hero-bottom-left-panel"
          className="hidden sm:block absolute bottom-14 left-10 md:left-14 max-w-[280px] z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.7s font-light' }}
        >
          <p className="text-sm text-white/80 leading-relaxed font-light drop-shadow-md">
            Across billions of years, galaxies collide, stars ignite, and planetary systems emerge. Each cosmic layer reveals another chapter in the story of our universe.
          </p>
          <div className="flex items-center gap-2 mt-4 text-white/50 text-xs font-mono font-medium tracking-wider uppercase select-none">
            <Orbit className="w-4 h-4 text-[#e8702a] animate-spin-slow" />
            <span>SPECTROMETRY RATIO ACTIVE</span>
          </div>
        </div>

        {/* Layer 5: Bottom-Right Exploration Action */}
        <div 
          id="hero-bottom-right-panel"
          className="absolute bottom-10 sm:bottom-14 left-5 right-5 sm:left-auto sm:right-10 md:right-14 max-w-full sm:max-w-[280px] flex flex-col items-start gap-5 sm:gap-6 z-50 hero-anim hero-fade"
          style={{ animationDelay: '0.85s' }}
        >
          <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-light drop-shadow-md">
            Explore distant exoplanets, black holes, nebulae, and the discoveries reshaping our understanding of space through interactive visual journeys.
          </p>
          <button 
            id="start-exploring-button"
            onClick={() => setIsModalOpen(true)}
            className="bg-[#e8702a] hover:bg-[#d2611f] text-white text-sm font-medium px-8 py-3.5 rounded-full transition-all hover:scale-[1.03] active:scale-95 hover:shadow-lg hover:shadow-[#e8702a]/40 cursor-pointer shadow-md select-none flex items-center gap-2.5 group pointer-events-auto"
          >
            <Telescope className="w-4 h-4 text-white transition-transform duration-300 group-hover:rotate-12" />
            <span>Start Exploring</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>

        {/* Prompt indicator */}
        {cursorPos.x === -999 && (
          <div 
            id="spotlight-prompt-tip"
            className="absolute bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-black/60 border border-white/10 backdrop-blur-md rounded-full text-[10px] text-[#e8702a] tracking-wider uppercase z-50 animate-bounce select-none pointer-events-none hidden md:flex items-center gap-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e8702a] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e8702a]"></span>
            </span>
            <span>Move cursor to activate the deep space lens</span>
          </div>
        )}

      </section>

      {/* Featured Discoveries Section (Placeholder / Implementation Below Hero) */}
      <section 
        id="discoveries" 
        className="relative bg-[#07070a] pt-24 pb-20 px-6 sm:px-10 md:px-16 border-t border-white/5 overflow-hidden"
      >
        {/* Beautiful high performance canvas stars-warp backdrop animation on filter trigger */}
        <SpaceWarpAnimation filterKey={discoveryFilter} />

        <div className="max-w-7xl mx-auto relative z-10">
          
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 text-[#e8702a] mb-3">
                <Sparkles className="w-4.5 h-4.5" />
                <span className="text-xs font-mono font-bold tracking-widest uppercase">Deep Space Scanner</span>
              </div>
              <h2 className="text-white text-4xl sm:text-5xl font-light font-sans tracking-tight">
                Featured <span className="font-playfair italic">Discoveries</span>
              </h2>
              <p className="text-white/60 text-sm mt-2 max-w-xl">
                Recent historical breakthroughs revealed by the next generation of space observatories and infrared deep space missions.
              </p>
            </div>

            {/* Scientific Filter controls */}
            <div className="flex flex-wrap gap-2 relative z-10">
              {["All", "Nebulae", "Exoplanets", "Tectonic", "Deep Field"].map((f) => (
                <button
                  key={f}
                  onClick={() => setDiscoveryFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 hover:scale-[1.03] cursor-pointer ${
                    discoveryFilter === f 
                      ? "bg-[#e8702a] text-white translate-y-[-1px] shadow-md shadow-[#e8702a]/20" 
                      : "bg-white/5 text-white/50 border border-white/5 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Bento-style Grid Arrangement */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            
            {/* Bento Block 1: Primordial Threads (Deep Field) */}
            {(discoveryFilter === "All" || discoveryFilter === "Deep Field") && (
              <div className="md:col-span-2 bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between hover:border-[#e8702a]/40 transition-all duration-300 group hover:shadow-2xl hover:shadow-[#e8702a]/5 animate-fade-in backdrop-blur-md">
                <div>
                  <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block mb-3">DEEP FIELD / 13.1B LY</span>
                  <h3 className="text-white text-2xl sm:text-3xl font-light leading-snug group-hover:text-white transition-colors">
                    The <span className="font-playfair italic font-normal text-white">Primordial Threads</span> of early cosmic webbing discovered
                  </h3>
                  <p className="text-white/60 text-sm mt-3 leading-relaxed max-w-2xl font-light">
                    Using high-precision infrared spectroscopy, deep-space astronomical surveys have captured the faint ionized hydrogen bridges connecting primordial galactic superclusters in the early epoch.
                  </p>
                </div>
                
                <div className="flex items-center justify-between mt-8 pt-5 border-t border-white/5">
                  <span className="text-xs text-white/40 font-mono">JWST INSTRUMENT: NIRSPEC</span>
                  <button 
                    onClick={() => {
                      setSelectedSpectrumSubjectId("primordial-threads");
                      setIsSpectrumModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 text-xs text-[#e8702a] font-semibold hover:text-[#d2611f] transition-all cursor-pointer bg-[#e8702a]/5 px-3 py-1.5 rounded-lg border border-[#e8702a]/10 hover:border-[#e8702a]/30"
                  >
                    <span>Analyze Spectrum</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Bento Block 2: Astraea-4b (Exoplanets) */}
            {(discoveryFilter === "All" || discoveryFilter === "Exoplanets") && (
              <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#e8702a]/40 transition-all duration-300 group hover:shadow-2xl hover:shadow-[#e8702a]/5 animate-fade-in backdrop-blur-md">
                <div>
                  <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block mb-3">EXOPLANETOLOGY</span>
                  <h3 className="text-white text-xl font-medium leading-normal">
                    Atmospheric Water detected on gas giant <span className="font-playfair italic text-white text-lg">Astraea-4b</span>
                  </h3>
                  <p className="text-white/50 text-xs mt-2.5 leading-relaxed font-light">
                    A hot-jupiter exoplanet located 240 light-years away shows high concentrations of silicate clouds and water vapor in its atmospheric absorption lines.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-[10px] uppercase tracking-wider text-white/40 font-mono">HABITABILITY MODEL SECURED</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedSpectrumSubjectId("astraea-4b-atmosphere");
                        setIsSpectrumModalOpen(true);
                      }}
                      className="text-white/60 hover:text-white hover:underline transition-all text-[11px] font-mono cursor-pointer"
                    >
                      [Analyze Spectra]
                    </button>
                    <button 
                      onClick={() => setIsMapModalOpen(true)}
                      className="text-[#e8702a] hover:text-[#cb5616] transition-all text-xs font-semibold uppercase tracking-wider bg-[#e8702a]/15 hover:bg-[#e8702a]/25 px-3 py-1.5 rounded-lg border border-[#e8702a]/30 cursor-pointer"
                    >
                      View Map
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bento Block 3: Cosmic Filament (Deep Field) */}
            {(discoveryFilter === "All" || discoveryFilter === "Deep Field") && (
              <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#e8702a]/40 transition-all duration-300 group animate-fade-in backdrop-blur-md">
                <div>
                  <span className="text-xs font-mono text-white/40 block mb-3">HIGH-REVELATION SPECTRA</span>
                  <h3 className="text-white text-xl font-medium">Cosmic Filament Gravity lens modeling</h3>
                  <p className="text-white/60 text-xs mt-2 leading-relaxed font-light">
                    A massive foreground cluster creates deep space lenses, magnifying earliest spiral structures by a factor of 12x.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-[#e8702a] font-mono">REVEAL DEPTH CODES INITIATING</span>
                    <button
                      onClick={() => {
                        setSelectedSpectrumSubjectId("cosmic-lens");
                        setIsSpectrumModalOpen(true);
                      }}
                      className="text-xs text-[#e8702a] hover:text-[#cb5616] transition-all font-mono hover:underline cursor-pointer"
                    >
                      [Analyze Spectrum]
                    </button>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-[#e8702a] h-full w-[78%] rounded-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Bento Block 4: Nebula Stellar Nursery (Nebulae) */}
            {(discoveryFilter === "All" || discoveryFilter === "Nebulae") && (
              <div className="md:col-span-2 bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 justify-between items-center hover:border-[#e8702a]/40 transition-all duration-300 animate-fade-in backdrop-blur-md">
                <div className="flex-1">
                  <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block mb-2">NEBULA STELLAR NURSERY</span>
                  <h3 className="text-white text-2xl font-light font-sans tracking-tight">
                    High-res scan of the <span className="font-playfair italic">Eagle nebula pillars</span>
                  </h3>
                  <p className="text-white/60 text-sm mt-2 leading-relaxed font-light">
                    Tracing gas dynamics is fundamental to understanding star life-cycles. Star creation filaments span 4 light-years in size across gas columns.
                  </p>
                  <div className="flex gap-4 mt-5">
                    <div className="text-left">
                      <span className="block text-[10px] text-white/40 font-mono uppercase">Total Size</span>
                      <span className="text-white text-md font-semibold">4.05 Light-years</span>
                    </div>
                    <div className="text-left border-l border-white/10 pl-4">
                      <span className="block text-[10px] text-white/40 font-mono uppercase">Incubator density</span>
                      <span className="text-[#e8702a] text-md font-semibold">1,200 Solar masses</span>
                    </div>
                  </div>
                </div>
                <div className="w-full sm:w-[150px] aspect-square rounded-xl bg-center bg-cover border border-white/10 shrink-0" style={{ backgroundImage: `url(${BG_IMAGE_2})` }} />
              </div>
            )}

            {/* Bento Block 5: Europa Cryovolcanic Tectonics (Tectonic) */}
            {(discoveryFilter === "All" || discoveryFilter === "Tectonic") && (
              <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-[#e8702a]/40 transition-all duration-300 group animate-fade-in backdrop-blur-md">
                <div>
                  <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block mb-3">TECTONIC / GEOLOGICAL PLUME</span>
                  <h3 className="text-white text-xl font-medium leading-normal">
                    Cryovolcanic Tectonic shifting on <span className="font-playfair italic text-white text-lg">Europa</span>
                  </h3>
                  <p className="text-white/50 text-xs mt-2.5 leading-relaxed font-light">
                    Subsurface ocean tidal force shifts Europa's southern ice plates. High-precision laser telemetry reveals active thermal vents along slip fractures.
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[10px] font-mono text-white/40">
                    <span>FAULT STRIDE: 850m/yr</span>
                    <span className="text-[#e8702a] font-semibold">+18°K ANOMALY</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-[10px] uppercase font-mono text-emerald-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                      ACTIVE PLUMES
                    </span>
                    <button
                      onClick={() => {
                        setSelectedSpectrumSubjectId("europa-cryovolcano");
                        setIsSpectrumModalOpen(true);
                      }}
                      className="text-[#e8702a] hover:text-[#cb5616] font-semibold px-2.5 py-1 text-xs rounded transition-all cursor-pointer font-mono bg-[#e8702a]/10 hover:bg-[#e8702a]/15 border border-[#e8702a]/20"
                    >
                      Analyze Plumes
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Cosmic Atlas Section (Interactive Atlas Playground) */}
      <section 
        id="atlas" 
        className="relative bg-gradient-to-b from-[#07070a] to-[#040407] py-24 px-6 sm:px-10 md:px-16"
      >
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[#e8702a] text-xs font-mono tracking-widest uppercase font-semibold">The Cartography of Deep Space</span>
            <h2 className="text-white text-4xl sm:text-5xl font-light mt-3">
              The <span className="font-playfair italic">Cosmic Atlas</span>
            </h2>
            <p className="text-white/60 text-sm mt-3 leading-relaxed">
              An interactive visual catalog indexing the known architecture of space—ranging from planets in orbit to distant dark nebulae.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Atlas Card 1 */}
            <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-[#e8702a]/30 transition-all duration-300 flex flex-col h-full group">
              <div className="overflow-hidden aspect-[4/3] w-full bg-neutral-950 border-b border-white/5">
                <div 
                  className="w-full h-full bg-center bg-cover bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-112 group-hover:rotate-1 group-hover:brightness-[1.12]" 
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=400&q=80')" }} 
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-white/40 text-[10px] font-mono mb-2">
                    <span>TERRESTRIAL ATLAS</span>
                    <span>SIZE: 6,371 KM</span>
                  </div>
                  <h4 className="text-white text-lg font-medium group-hover:text-[#e8702a] transition-all">Goldilocks Planets</h4>
                  <p className="text-white/50 text-xs mt-2 leading-relaxed font-light">
                    Highlighting worlds within stellar zones containing temperate chemical conditions suitable for liquid water cycles.
                  </p>
                </div>
                <button className="mt-5 w-full py-2 bg-white/5 hover:bg-[#e8702a]/10 text-white hover:text-white border border-white/5 hover:border-[#e8702a]/35 rounded-xl text-xs font-medium transition-all duration-200">
                  Load Planetary Core Grid
                </button>
              </div>
            </div>

            {/* Atlas Card 2 */}
            <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-[#e8702a]/30 transition-all duration-300 flex flex-col h-full group">
              <div className="overflow-hidden aspect-[4/3] w-full bg-neutral-950 border-b border-white/5">
                <div 
                  className="w-full h-full bg-center bg-cover bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-112 group-hover:-rotate-1 group-hover:brightness-[1.12]" 
                  style={{ backgroundImage: `url(${BG_IMAGE_2})` }} 
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-white/40 text-[10px] font-mono mb-2">
                    <span>NEBULAR ATLAS</span>
                    <span>SPAN: ~24 LY</span>
                  </div>
                  <h4 className="text-white text-lg font-medium group-hover:text-[#e8702a] transition-all">Gaseous Incubator Systems</h4>
                  <p className="text-white/50 text-xs mt-2 leading-relaxed font-light">
                    Mapping colossal dust structures holding active star creation sites to observe the dynamics of gravitational collapses.
                  </p>
                </div>
                <button className="mt-5 w-full py-2 bg-white/5 hover:bg-[#e8702a]/10 text-white hover:text-white border border-white/5 hover:border-[#e8702a]/35 rounded-xl text-xs font-medium transition-all duration-200">
                  Analyze Gas Compositions
                </button>
              </div>
            </div>

            {/* Atlas Card 3 */}
            <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-[#e8702a]/30 transition-all duration-300 flex flex-col h-full group">
              <div className="overflow-hidden aspect-[4/3] w-full bg-neutral-950 border-b border-white/5">
                <div 
                  className="w-full h-full bg-center bg-cover bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-112 group-hover:rotate-1 group-hover:brightness-[1.12]" 
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1543722530-d2c3201371e7?auto=format&fit=crop&w=400&q=80')" }} 
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-white/40 text-[10px] font-mono mb-2">
                    <span>GALACTIC FILAMENTS</span>
                    <span>SIZE: 100K LY</span>
                  </div>
                  <h4 className="text-white text-lg font-medium group-hover:text-[#e8702a] transition-all">Barred Spiral Galaxies</h4>
                  <p className="text-white/50 text-xs mt-2 leading-relaxed font-light">
                    Studying galaxy cores, superdense dark matter halos, and orbital velocity vectors of stellar clusters rotating around gravity nodes.
                  </p>
                </div>
                <button className="mt-5 w-full py-2 bg-white/5 hover:bg-[#e8702a]/10 text-white hover:text-white border border-white/5 hover:border-[#e8702a]/35 rounded-xl text-xs font-medium transition-all duration-200">
                  Scan Spiral Velocities
                </button>
              </div>
            </div>

            {/* Atlas Card 4 */}
            <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden hover:border-[#e8702a]/30 transition-all duration-300 flex flex-col h-full group">
              <div className="overflow-hidden aspect-[4/3] w-full bg-neutral-950 border-b border-white/5">
                <div 
                  className="w-full h-full bg-center bg-cover bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-112 group-hover:-rotate-1 group-hover:brightness-[1.12]" 
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?auto=format&fit=crop&w=400&q=80')" }} 
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-white/40 text-[10px] font-mono mb-2">
                    <span>COSMOLOGICAL WEB</span>
                    <span>DEEP SURVEY</span>
                  </div>
                  <h4 className="text-white text-lg font-medium group-hover:text-[#e8702a] transition-all">Cosmic Background Web</h4>
                  <p className="text-white/50 text-xs mt-2 leading-relaxed font-light">
                    Charting the grandest known structures in the universe: vast galaxy supercluster walls spanning billions of empty voids.
                  </p>
                </div>
                <button className="mt-5 w-full py-2 bg-white/5 hover:bg-[#e8702a]/10 text-white hover:text-white border border-white/5 hover:border-[#e8702a]/35 rounded-xl text-xs font-medium transition-all duration-200">
                  Overlay Dark Matter Nodes
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Research Library Section (Placeholders/Educational lists) */}
      <section 
        id="research" 
        className="relative bg-[#040407] py-24 px-6 sm:px-10 md:px-16 border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Left intro text */}
            <div>
              <div className="flex items-center gap-2 text-[#e8702a] mb-3 font-mono text-xs font-semibold uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>OBSERVATORY DIVISION RECORDS</span>
              </div>
              <h2 className="text-white text-4xl font-sans font-light tracking-tight leading-none">
                Educational <br className="hidden lg:block" />
                <span className="font-playfair italic">Research Library</span>
              </h2>
              <p className="text-white/60 text-sm mt-4 leading-relaxed font-light max-w-md">
                Unveil peer-reviewed publications, spectral charts, celestial calculations, and detailed observational guidelines curated by astronomers global team in active expeditions.
              </p>
              
              <div className="mt-8 p-5 bg-white/5 rounded-2xl border border-white/10 hidden lg:block">
                <span className="text-xs font-semibold block text-[#e8702a] mb-2 uppercase tracking-wide">LIBRARIAN FACTOID</span>
                <p className="text-white/80 text-xs leading-relaxed font-light">
                  "Light captured from the Hubble Ultra Deep field travels continuously for over 13 billion years, revealing structural formations that ceased to exist epochs ago."
                </p>
              </div>
            </div>

            {/* Center + Right lists of papers and educational guides */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Paper Item 1 */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all duration-300 group flex items-start sm:items-center justify-between gap-4 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-[#e8702a]/20 group-hover:text-[#e8702a] text-white/80 transition-all flex-shrink-0">
                    <Orbit className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#e8702a] font-mono tracking-widest uppercase block mb-1">PUBLISHED JUNE 2026</span>
                    <h4 className="text-white text-base font-medium group-hover:text-white transition-colors">Infrared Modeling of Gas Column Dynamics in Nebulae</h4>
                    <p className="text-white/50 text-xs mt-1 font-light">Detailed calculations verifying micro-turbulences in molecular hydrogen stellar incubators.</p>
                  </div>
                </div>
                <ChevronRightArrow isSelected={false} />
              </div>

              {/* Paper Item 2 */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all duration-300 group flex items-start sm:items-center justify-between gap-4 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-[#e8702a]/20 group-hover:text-[#e8702a] text-white/80 transition-all flex-shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/40 font-mono tracking-widest uppercase block mb-1">FIELD GUIDE SYSTEM</span>
                    <h4 className="text-white text-base font-medium group-hover:text-white transition-colors">Exoplanet Spectrogram Reading: An Amateur's Manual</h4>
                    <p className="text-white/50 text-xs mt-1 font-light">A structured baseline tutorial allowing sky-observers to trace transiting light chemical signatures.</p>
                  </div>
                </div>
                <ChevronRightArrow isSelected={false} />
              </div>

              {/* Paper Item 3 */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/15 transition-all duration-300 group flex items-start sm:items-center justify-between gap-4 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-[#e8702a]/20 group-hover:text-[#e8702a] text-white/80 transition-all flex-shrink-0">
                    <Telescope className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#e8702a] font-mono tracking-widest uppercase block mb-1">BREAKTHROUGH PAPERS</span>
                    <h4 className="text-white text-base font-medium group-hover:text-white transition-colors">Supermassive Black Hole Coronal Accretion Fluctuations</h4>
                    <p className="text-white/50 text-xs mt-1 font-light">Deep space gravity modeling tracking high-energy particle bursts adjacent to event horizons.</p>
                  </div>
                </div>
                <ChevronRightArrow isSelected={false} />
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Mission Timeline Section (Horizontal/Vertical hybrid timelines) */}
      <section 
        id="missions" 
        className="relative bg-gradient-to-b from-[#040407] to-[#07070a] py-24 px-6 sm:px-10 md:px-16"
      >
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[#e8702a] text-xs font-mono tracking-widest uppercase font-semibold">Stellar Voyages Through Decades</span>
            <h2 className="text-white text-4xl sm:text-5xl font-light">
              Astronomical <span className="font-playfair italic">Mission Timeline</span>
            </h2>
            <p className="text-white/60 text-sm mt-3">
              Tracing humans' efforts to peer deep into outer space, tracking historical achievements and upcoming multi-billion dollar launches.
            </p>
          </div>

          <div className="relative border-l border-white/10 ml-4 sm:ml-6 md:ml-10 pl-6 sm:pl-8 md:pl-12 flex flex-col gap-12 max-w-4xl mx-auto">
            
            {/* Timeline Segment 1 */}
            <div className="relative group">
              <div className="absolute top-1.5 -left-[45px] sm:-left-[53px] md:-left-[69px] w-6 h-6 rounded-full bg-[#e8702a] border-4 border-black z-30 shadow-md group-hover:scale-110 transition-transform"></div>
              <div className="p-6 bg-white/[0.02] border border-white/5 hover:border-[#e8702a]/25 rounded-2xl transition-all">
                <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block">1990 — HUBBLE LAUNCH EDITION</span>
                <h4 className="text-white text-xl font-medium mt-1">Peering through the cosmic atmosphere</h4>
                <p className="text-white/60 text-sm mt-2 leading-relaxed font-light">
                  A new milestone in space science: placing a giant mirror in low-Earth orbit, bypassing atmospheric blurring, and delivering high-fidelity optical and UV visions.
                </p>
              </div>
            </div>

            {/* Timeline Segment 2 */}
            <div className="relative group">
              <div className="absolute top-1.5 -left-[45px] sm:-left-[53px] md:-left-[69px] w-6 h-6 rounded-full bg-white/40 border-4 border-black z-30 shadow-md group-hover:scale-110 transition-transform"></div>
              <div className="p-6 bg-white/[0.02] border border-white/5 hover:border-[#e8702a]/25 rounded-2xl transition-all">
                <span className="text-xs font-mono text-white/50 tracking-wider block">2021 — JAMES WEBB SPECTRES</span>
                <h4 className="text-white text-xl font-medium mt-1">Capturing the first infrared deep field lights</h4>
                <p className="text-white/60 text-sm mt-2 leading-relaxed font-light">
                  Armed with a giant golden segmented light gathering mirror, JWST pierces interstellar gas blocks allowing direct views of primordial galaxy formation epochs.
                </p>
              </div>
            </div>

            {/* Timeline Segment 3 */}
            <div className="relative group">
              <div className="absolute top-1.5 -left-[45px] sm:-left-[53px] md:-left-[69px] w-6 h-6 rounded-full bg-[#e8702a] border-4 border-black z-30 shadow-md group-hover:scale-110 transition-transform"></div>
              <div className="p-6 bg-white/[0.02] border border-white/5 hover:border-[#e8702a]/25 rounded-2xl transition-all">
                <span className="text-xs font-mono text-[#e8702a] font-semibold tracking-wider block">2027 (UPCOMING) — NANCY GRACE TELESCOPE</span>
                <h4 className="text-white text-xl font-medium mt-1">Wide Field Infrared cosmology scanner</h4>
                <p className="text-white/60 text-sm mt-2 leading-relaxed font-light">
                  Nancy Grace Roman of NASA will provide a field of view 100 times larger than Hubble, allowing high-speed charting of colossal cosmic web layers and solving dark matter equations.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Observatory Newsletter (Interactive Newsletter Join Section) */}
      <section 
        id="newsletter" 
        className="relative bg-black py-24 px-6 sm:px-10 md:px-16 overflow-hidden border-t border-white/5"
      >
        {/* Visual Background grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-30 text-center">
          
          <div className="bg-[#e8702a]/10 border border-[#e8702a]/30 inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 max-w-xs justify-center mx-auto tracking-wide mb-6">
            <Mail className="w-4 h-4 text-[#e8702a]" />
            <span className="text-xs font-mono font-semibold text-[#e8702a] uppercase">Astronomy Briefs</span>
          </div>

          <h2 className="text-white text-4.5xl sm:text-5.5.x1 font-light tracking-tight">
            Join the <span className="font-playfair italic">Observatory Registry</span>
          </h2>
          
          <p className="text-white/60 text-sm max-w-xl mx-auto mt-4 leading-relaxed font-light">
            Receive automated spectroscopic updates, planetary alignments, and educational guides detailing newly calculated discoveries. Zero spam, purely deep space data.
          </p>

          <form 
            onSubmit={async (e) => {
              e.preventDefault();
              if (emailValue.trim() === "" || isEmailSending) return;
              
              setIsEmailSending(true);
              setEmailError(null);
              
              try {
                const response = await fetch("/api/subscribe", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ email: emailValue }),
                });
                
                const data = await response.json();
                
                if (!response.ok) {
                  throw new Error(data.error || "Failed to complete subscription registry.");
                }
                
                setIsSubscribed(true);
              } catch (err) {
                console.error(err);
                setEmailError(err instanceof Error ? err.message : "Failure executing transmit loop.");
              } finally {
                setIsEmailSending(false);
              }
            }}
            className="mt-8 max-w-md mx-auto flex flex-col sm:flex-row gap-3 items-center bg-white/5 p-2 rounded-full border border-white/10 focus-within:border-[#e8702a]/50 transition-all backdrop-blur-md"
          >
            <input 
              type="email" 
              required
              value={emailValue}
              onChange={(e) => setEmailValue(e.target.value)}
              placeholder="Enter researcher email address..."
              className="w-full bg-transparent text-white placeholder-white/30 text-sm py-2 px-4 focus:outline-none focus:ring-0"
              disabled={isSubscribed || isEmailSending}
            />
            <button
              type="submit"
              disabled={isSubscribed || isEmailSending}
              className="w-full sm:w-auto bg-[#e8702a] hover:bg-[#d2611f] disabled:bg-neutral-800 disabled:text-zinc-500 disabled:pointer-events-none text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 rounded-full hover:scale-105 active:scale-95 transition-all flex-shrink-0 cursor-pointer flex items-center gap-2 justify-center"
            >
              {isEmailSending ? "TRANSMITTING..." : isSubscribed ? "ACCESSION CONFIGURED ✓" : "SIGN UP"}
            </button>
          </form>

          {emailError && (
            <div className="bg-[#ef4444]/15 border border-[#ef4444]/20 rounded-2xl p-5 mt-4 text-left text-xs text-red-400 font-mono animate-fade-in max-w-lg mx-auto">
              <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-wider text-[#ef4444]">
                <span>🚨 Transmission Failure</span>
              </div>
              <p className="leading-relaxed">
                {emailError}
              </p>
            </div>
          )}

          {isSubscribed && (
            <div className="flex flex-col items-center justify-center gap-3 mt-4">
              <div className="text-emerald-400 text-xs font-mono animate-fade-in uppercase tracking-wider">
                SUCCESS: Welcome email dispatched to {emailValue}. Please check your inbox or spam folder.
              </div>
            </div>
          )}

          {resendConfig && !resendConfig.isResendConfigured && !isSubscribed && !emailError && (
            <div className="mt-8 max-w-lg mx-auto bg-[#e8702a]/5 border border-[#e8702a]/15 rounded-2xl p-5 text-left text-xs font-light text-white/70 backdrop-blur-sm animate-fade-in">
              <div className="flex items-center gap-2 mb-3 text-[#e8702a]">
                <Settings className="w-4 h-4" />
                <span className="font-mono font-semibold uppercase tracking-wider">Standard Simulation Mode Active</span>
              </div>
              <p className="mb-3 leading-relaxed">
                A simulated successful subscription was registered. To connect this applet with the real-world <strong>Resend Network</strong> and send actual emails to your active Gmail account:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 font-mono text-white/50 text-[11px]">
                <li>Open <span className="text-white font-semibold">Settings</span> (top-right of your AI Studio browser panel).</li>
                <li>Add a new secret called <span className="text-[#e8702a]">RESEND_API_KEY</span>.</li>
                <li>Set the value of the secret to your Resend API token.</li>
              </ol>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-white/40">
                <span>In-Memory Subscribers Registered</span>
                <span className="text-white font-bold">{resendConfig.subscribersCount}</span>
              </div>
            </div>
          )}

          {resendConfig && resendConfig.isResendConfigured && (
            <div className="mt-4 text-center text-[11px] font-mono text-white/40">
              ⚡ LIVE RESEND CLIENT INTEGRATION • <span className="text-[#e8702a]">{resendConfig.subscribersCount} REGISTERED OBSERVERS</span>
            </div>
          )}

          {/* Observatory coordinates credit footer section */}
          <div className="mt-20 flex flex-wrap justify-center items-center gap-x-8 gap-y-4 text-white/30 text-xs font-mono">
            <span>COORDINATES: DEEP SKY SYSTEM</span>
            <span>•</span>
            <span>CMB CALIBRATION COMPLIANT</span>
            <span>•</span>
            <span>VER. 2026.06.22</span>
          </div>

        </div>
      </section>

      {/* Interactive Astronomy Modal - Deep Telescope Spectrometry Scanner */}
      {isModalOpen && (
        <div 
          id="space-telescope-spectral-modal"
          className="fixed inset-0 bg-black/95 backdrop-blur-md z-[200] flex items-center justify-center p-4 sm:p-6 md:p-10 transition-all duration-300 pointer-events-auto"
        >
          <div 
            id="modal-card"
            className="w-full max-w-4xl bg-[#09090c] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-full max-h-[90vh] md:max-h-[640px] pointer-events-auto animate-fade-in"
          >
            {/* Modal Left Side: Stratum Levels Selective Matrix */}
            <div className="w-full md:w-2/5 bg-black/40 p-5 sm:p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/15">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-[#e8702a]">
                  <Layers className="w-5 h-5" />
                  <span className="text-xs font-mono font-semibold tracking-wider uppercase">COSMO STRATA SCANNER</span>
                </div>
                <h3 className="text-white text-2xl font-semibold mt-2 font-playfair italic">Deep Space Strata</h3>
                <p className="text-white/60 text-xs leading-relaxed mt-1">
                  Click on an astronomical spectrum tier to scan chemical compositions, average ambient radiation temp, and galactic records.
                </p>
              </div>

              {/* Stratum Tier Level items */}
              <div className="flex flex-col gap-2 my-5">
                {COSMIC_LAYERS.map((layer, index) => {
                  const isCurSelected = selectedLayerIndex === index;
                  return (
                    <button
                      key={layer.name}
                      onClick={() => setSelectedLayerIndex(index)}
                      className={`w-full text-left p-3 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-between ${
                        isCurSelected 
                          ? "bg-[#e8702a]/15 border-[#e8702a] text-white shadow-md scale-102" 
                          : "bg-white/5 border-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-[9px] font-mono uppercase text-[#e8702a]">{layer.depth}</span>
                        <span className="text-xs font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{layer.name}</span>
                      </div>
                      <ChevronRightArrow isSelected={isCurSelected} />
                    </button>
                  );
                })}
              </div>

              <div className="hidden md:flex items-center gap-2.5 text-[10px] text-white/40 font-mono">
                <Globe className="w-4 h-4 text-emerald-500 animate-spin-slow" />
                <span>SOLAR HELIOSPHERE ANGLE: 45.02°</span>
              </div>
            </div>

            {/* Modal Right Side: Universe Stratum detailed profile data card */}
            <div className="w-full md:w-3/5 p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-y-auto pointer-events-auto">
              <div>
                {/* Header elements inside card */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-[#e8702a]" />
                    <span className="text-xs font-mono text-[#e8702a] uppercase tracking-widest font-semibold">STRATUM RADIOSCAN FILE</span>
                  </div>
                  <button 
                    id="close-space-modal"
                    onClick={() => setIsModalOpen(false)}
                    className="p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Strata Details */}
                <div id="modal-content-details" className="flex flex-col gap-4">
                  <div>
                    <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest block mb-0.5">CURRENT EXPLORATION SPAN</span>
                    <span className="text-white text-2.5xl sm:text-3xl font-light font-sans tracking-tight block">
                      {COSMIC_LAYERS[selectedLayerIndex].depth}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-[#e8702a] text-xl font-playfair italic mb-1">
                      {COSMIC_LAYERS[selectedLayerIndex].name}
                    </h4>
                  </div>

                  {/* Two detailed parameters for stratum tier */}
                  <div className="grid grid-cols-2 gap-4 my-1">
                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                      <span className="block text-[9px] text-white/40 font-mono uppercase tracking-widest mb-1">CHEMICAL MATRIX</span>
                      <span className="block text-white text-xs leading-normal font-medium">
                        {COSMIC_LAYERS[selectedLayerIndex].composition}
                      </span>
                    </div>

                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                      <span className="block text-[9px] text-white/40 font-mono uppercase tracking-widest mb-1">RADIATION TEMP</span>
                      <span className="block text-white text-xs leading-normal font-medium">
                        {COSMIC_LAYERS[selectedLayerIndex].temp}
                      </span>
                    </div>
                  </div>

                  {/* Strata Historical details */}
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5 mt-1">
                    <div className="flex items-center gap-2 text-white/80 mb-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold uppercase tracking-wider">STRATUM ARCHIVAL DATA</span>
                    </div>
                    <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-light">
                      {COSMIC_LAYERS[selectedLayerIndex].fact}
                    </p>
                  </div>
                </div>
              </div>

              {/* Lower footer with deep exploration controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-white/10 mt-8 gap-4">
                <span className="text-[11px] font-mono text-white/40 text-center sm:text-left leading-relaxed">
                  Join Observatory online expeditions to study cosmic microwave backgrounds.
                </span>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-6 py-2 bg-white text-gray-900 font-semibold text-xs rounded-full hover:bg-gray-200 transition-all select-none shadow-md cursor-pointer"
                >
                  Return to Exploration
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Spectrum Analyzer Modal */}
      <SpectrumAnalyzerModal 
        isOpen={isSpectrumModalOpen}
        onClose={() => setIsSpectrumModalOpen(false)}
        initialSubjectId={selectedSpectrumSubjectId}
      />

      {/* Exoplanet Orbital/Surface Mapping Modal */}
      <ExoplanetMapModal 
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
      />

    </div>
  );
}

// Compact Chevron SVG Arrow indicator with rotate transform
function ChevronRightArrow({ isSelected }: { isSelected: boolean }) {
  return (
    <svg 
      width="16" 
      height="16" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={`w-4 h-4 transition-transform duration-300 ${
        isSelected ? "text-[#e8702a] rotate-90" : "text-white/40"
      }`}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
