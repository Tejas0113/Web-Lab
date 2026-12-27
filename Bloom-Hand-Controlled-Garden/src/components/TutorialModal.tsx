import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react';
import { audioManager } from '../utils/audio';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: 'Point to Grow Flowers',
      icon: '☝️',
      badge: 'PROTOCOL 01 // POINTING GESTURE',
      description:
        'Raise one hand and extend your index finger clearly. Your fingertip acts as a botanical paintbrush across the coordinate canvas.',
      detail:
        'Keep other fingers curled into your hand. A high-precision cursor tracks your fingertip in real-time with zero latency.'
    },
    {
      title: 'Botanical Growth Stages',
      icon: '🌸',
      badge: 'PROTOCOL 02 // PROCEDURAL FLORA',
      description:
        'At your pointing coordinates, a tiny seed shoots upward, unfurls delicate leaves, and bursts into full generative bloom.',
      detail:
        'Move your finger across space to plant new flora. 8 unique procedural flower species are available in the engine.'
    },
    {
      title: 'Open Both Palms to Clear',
      icon: '🖐️ 🖐️',
      badge: 'PROTOCOL 03 // GARDEN DISSOLUTION',
      description:
        'To reset the spatial environment, raise BOTH hands with all fingers open and facing the camera optical sensor.',
      detail:
        'Hold both open palms steadily for 600 milliseconds to trigger an expanding shockwave that dissolves flowers into starry embers.'
    },
    {
      title: 'Explore & Experiment',
      icon: '✨',
      badge: 'PROTOCOL 04 // SPATIAL DYNAMICS',
      description:
        'Toggle between Morning, Day, Sunset, and Starry Night atmospheres. Nearby flora sways dynamically to your hand proximity.',
      detail:
        'Switch to Mouse Demo Mode at any time if you prefer manual cursor control.'
    }
  ];

  const step = steps[currentStep];

  const handleNext = () => {
    audioManager.playClick();
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    audioManager.playClick();
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div
      id="tutorial-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in bg-spatial-grid"
      onClick={onClose}
    >
      <div
        id="tutorial-modal-card"
        className="w-full max-w-xl bg-[#121212] border border-white/15 p-6 sm:p-8 shadow-2xl text-[#F0F0F0] select-none space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#FF3E00]"></span>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#FF3E00]">
              {step.badge}
            </span>
          </div>
          <button
            id="tutorial-close-btn"
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            className="p-1.5 text-white/40 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Big Illustration Stage */}
        <div className="relative flex flex-col items-center justify-center py-8 bg-[#181818] border border-white/10 text-center space-y-3 overflow-hidden">
          <div className="absolute inset-0 bg-spatial-grid-dense opacity-30 pointer-events-none"></div>
          <div className="text-5xl sm:text-6xl drop-shadow-md z-10">
            {step.icon}
          </div>
          <h3 className="text-lg sm:text-xl font-black uppercase tracking-wider text-white z-10 font-sans">
            {step.title}
          </h3>
        </div>

        {/* Text descriptions */}
        <div className="space-y-2 text-center font-mono">
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-sans font-medium">
            {step.description}
          </p>
          <p className="text-[11px] text-white/50 leading-relaxed">
            {step.detail}
          </p>
        </div>

        {/* Step Indicator Bars */}
        <div className="flex justify-center items-center gap-1.5 pt-2">
          {steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`h-1 transition-all ${
                idx === currentStep ? 'w-8 bg-[#FF3E00]' : 'w-4 bg-white/20 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10 font-mono">
          <button
            id="tutorial-prev-btn"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className={`flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-widest px-4 py-2.5 transition ${
              currentStep === 0
                ? 'opacity-20 cursor-not-allowed text-white/40'
                : 'text-white/70 hover:bg-white/10 hover:text-white border border-white/10'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            BACK
          </button>

          <button
            id="tutorial-next-btn"
            onClick={handleNext}
            className="flex items-center gap-2 text-[10px] uppercase font-black tracking-[0.25em] px-6 py-2.5 bg-[#FF3E00] text-black hover:bg-white transition cursor-pointer"
          >
            {currentStep === steps.length - 1 ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                ENTER GARDEN
              </>
            ) : (
              <>
                NEXT STEP
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

