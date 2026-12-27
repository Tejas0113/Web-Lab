import React from 'react';
import { Camera, MousePointer, ShieldCheck, Sparkles, Hand, ArrowRight } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface LandingHeroProps {
  onStartCamera: () => void;
  onStartDemo: () => void;
  isModelLoading: boolean;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  onStartCamera,
  onStartDemo,
  isModelLoading
}) => {
  return (
    <div
      id="bloom-landing-hero"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#0A0A0A]/90 backdrop-blur-xl text-[#F0F0F0] select-none overflow-y-auto bg-spatial-grid"
    >
      {/* Structural Architectural Card */}
      <div className="w-full max-w-4xl bg-[#121212]/95 border border-white/15 p-6 sm:p-12 relative shadow-2xl animate-fade-in overflow-hidden">
        {/* Background Monolith Watermark */}
        <div className="absolute -top-12 -right-8 text-[180px] sm:text-[240px] font-black text-white/[0.03] select-none pointer-events-none leading-none font-mono">
          01
        </div>

        {/* Top Header Row with System Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8 z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#FF3E00] flex items-center justify-center font-black text-black text-lg select-none">
              V
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/90">
                BLOOM // SPATIAL BOTANY
              </span>
              <p className="text-[9px] text-[#FF3E00] font-mono tracking-widest uppercase">
                VERSION 2.4 // VISION SYNTHESIS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[9px] font-mono uppercase tracking-[0.25em] text-white/40">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#FF3E00] rounded-none"></span>
              EDITION 01/08
            </span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline">MEDIA-PIPE / WASM</span>
          </div>
        </div>

        {/* Main Body Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 relative">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#1A1A1A] border border-[#FF3E00]/40 text-[#FF3E00] text-[9px] uppercase tracking-[0.3em] font-mono font-bold">
              <span>●</span> GENERATIVE ART INSTALLATION
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter uppercase italic leading-[0.9]">
              DIGITAL <br />
              <span className="text-[#FF3E00] not-italic">FLORA</span>
            </h1>

            <p className="text-xs sm:text-sm text-white/60 font-light leading-relaxed tracking-wide max-w-md">
              A computer-vision digital ecosystem where human gesture commands botanical emergence. Point to grow procedural flora, open dual palms to trigger garden dissolution.
            </p>

            {/* Gesture Telemetry Modules */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 bg-[#181818] border border-white/10 space-y-1.5 hover:border-[#FF3E00]/40 transition group">
                <div className="flex items-center justify-between">
                  <span className="text-lg">☝️</span>
                  <span className="text-[9px] font-mono text-white/40 tracking-widest group-hover:text-[#FF3E00]">
                    [G.01]
                  </span>
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Point to Sprout
                </h3>
                <p className="text-[11px] text-white/50 leading-normal">
                  Index fingertip maps to cursor coordinates, seeding botanical life.
                </p>
              </div>

              <div className="p-3.5 bg-[#181818] border border-white/10 space-y-1.5 hover:border-[#FF3E00]/40 transition group">
                <div className="flex items-center justify-between">
                  <span className="text-lg">🖐️ 🖐️</span>
                  <span className="text-[9px] font-mono text-white/40 tracking-widest group-hover:text-[#FF3E00]">
                    [G.02]
                  </span>
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF3E00]">
                  Dual Palms Clear
                </h3>
                <p className="text-[11px] text-white/50 leading-normal">
                  Open both palms to trigger sonic shockwave and dissolve into starry embers.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
              <button
                id="start-camera-experience-btn"
                onClick={() => {
                  audioManager.init();
                  audioManager.playClick();
                  onStartCamera();
                }}
                disabled={isModelLoading}
                className="px-8 py-4 bg-[#FF3E00] text-black text-[11px] uppercase font-black tracking-[0.25em] hover:bg-white transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 shadow-lg shadow-[#FF3E00]/20"
              >
                <Camera className="w-4 h-4" />
                {isModelLoading ? 'INITIALIZING VISION...' : 'START SYSTEM // CAMERA'}
              </button>

              <button
                id="start-demo-mode-btn"
                onClick={() => {
                  audioManager.init();
                  audioManager.playClick();
                  onStartDemo();
                }}
                className="px-6 py-4 bg-[#181818] hover:bg-[#222222] border border-white/15 text-[11px] uppercase font-mono tracking-widest text-white/80 hover:text-white transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <MousePointer className="w-3.5 h-3.5 text-[#FF3E00]" />
                DEMO MODE (MOUSE)
              </button>
            </div>
          </div>

          {/* Right Column: Architectural Geometry & Telemetry */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            {/* Geometric Exhibition Emblem */}
            <div className="relative h-56 w-full bg-[#161616] border border-white/10 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[#FF3E00] opacity-5"></div>
              <div className="absolute inset-0 bg-spatial-grid-dense opacity-40"></div>

              {/* Wireframe Rotating Diamond */}
              <div className="w-28 h-28 border-2 border-[#FF3E00] rotate-45 flex items-center justify-center">
                <div className="w-20 h-20 border border-white/40 rotate-45 flex items-center justify-center">
                  <span className="text-2xl -rotate-90 select-none">🌸</span>
                </div>
              </div>

              <div className="absolute bottom-3 left-3 text-[9px] uppercase font-mono tracking-widest text-white/40">
                GEOMETRY // BOTANICAL.V02
              </div>
              <div className="absolute top-3 right-3 text-[9px] uppercase font-mono text-[#FF3E00] tracking-widest">
                FPS // 60
              </div>
            </div>

            {/* Coordinates / Specs Strip */}
            <div className="space-y-2 font-mono text-xs">
              <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                  PRECISION
                </span>
                <span className="text-white text-xs font-mono">21 HAND LANDMARKS</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                  SPECIES
                </span>
                <span className="text-white text-xs font-mono">8 BOTANICAL VARIETIES</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/10 pb-2">
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-bold">
                  PROCESSING
                </span>
                <span className="text-[#FF3E00] text-xs font-mono">100% LOCAL WEBGPU/WASM</span>
              </div>
            </div>

            {/* Privacy Badge */}
            <div className="p-3 bg-[#161616] border border-white/10 flex items-center gap-2.5 text-[10px] font-mono text-white/60">
              <ShieldCheck className="w-4 h-4 text-[#FF3E00] shrink-0" />
              <span>Camera streams process strictly in browser RAM. Zero network egress.</span>
            </div>
          </div>
        </div>

        {/* Footer Exhibition Coordinates */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap justify-between items-center text-[9px] font-mono uppercase tracking-[0.3em] text-white/40">
          <div className="flex gap-6 font-bold">
            <span className="text-white">VOL. 01</span>
            <span>VOL. 02</span>
            <span>VOL. 03</span>
          </div>
          <div>CURATED FOR INFINITE VIEWPORT</div>
        </div>
      </div>
    </div>
  );
};

