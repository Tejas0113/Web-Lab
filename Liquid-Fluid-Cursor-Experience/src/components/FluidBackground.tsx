import React, { useEffect, useRef, useState } from 'react';
import { ColorPreset, FluidConfig } from '../types.ts';
import { FluidSimulation } from '../fluid/FluidSimulation.ts';

interface FluidBackgroundProps {
  config: FluidConfig;
  currentPreset: ColorPreset;
  onSimulationReady?: (sim: FluidSimulation) => void;
  onFpsUpdate?: (fps: number) => void;
}

export const FluidBackground: React.FC<FluidBackgroundProps> = ({
  config,
  currentPreset,
  onSimulationReady,
  onFpsUpdate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simulationRef = useRef<FluidSimulation | null>(null);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Check prefers-reduced-motion accessibility setting
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Initialize WebGL Fluid Simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Apply reduced motion adjustments if necessary
    const effectiveConfig = prefersReducedMotion
      ? {
          ...config,
          idleMotionStrength: 0.05,
          splatForce: config.splatForce * 0.4,
          curl: config.curl * 0.3,
        }
      : config;

    const sim = new FluidSimulation(
      canvas,
      effectiveConfig,
      currentPreset,
      (fps) => onFpsUpdate?.(fps)
    );

    simulationRef.current = sim;
    if (onSimulationReady) {
      onSimulationReady(sim);
    }

    // Handle window resize
    const handleResize = () => {
      sim.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      sim.destroy();
      simulationRef.current = null;
    };
  }, [hasWebGL, prefersReducedMotion]);

  // Sync config updates without restarting simulation
  useEffect(() => {
    if (simulationRef.current) {
      simulationRef.current.updateConfig(config);
    }
  }, [config]);

  // Sync preset changes
  useEffect(() => {
    if (simulationRef.current) {
      simulationRef.current.setPreset(currentPreset);
    }
  }, [currentPreset]);

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden bg-[#08080a]">
      {hasWebGL ? (
        <canvas
          id="fluid-canvas"
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block touch-none pointer-events-auto"
          style={{ willChange: 'transform' }}
        />
      ) : (
        /* Graceful CSS Gradient Fallback if WebGL is unavailable */
        <div
          id="fluid-fallback-gradient"
          className="absolute inset-0 w-full h-full opacity-60 transition-all duration-1000 ease-out"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${currentPreset.accentHex}33 0%, #08080a 75%)`,
          }}
        />
      )}

      {/* Subtle vignette layer to frame the screen elegantly */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 65%, rgba(4, 4, 6, 0.65) 100%)',
        }}
      />
    </div>
  );
};
