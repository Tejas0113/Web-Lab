/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { EngineStats, SimulationSettings } from '../types';

interface StatsOverlayProps {
  stats: EngineStats;
  settings: SimulationSettings;
}

export const StatsOverlay: React.FC<StatsOverlayProps> = ({ stats, settings }) => {
  if (!settings.showStats) return null;

  return (
    <div
      id="stats-overlay-hud"
      className="fixed bottom-4 left-4 z-30 editorial-panel px-4 py-3 text-[11px] font-mono pointer-events-none text-[#111111] space-y-1.5 min-w-[200px]"
    >
      <div className="flex items-center justify-between border-b border-[#111111] pb-1 mb-1.5">
        <span className="font-sans font-bold uppercase tracking-[0.25em] text-[9px] text-[#555555]">Folio Index</span>
        <span className="editorial-badge !py-0 !px-1.5 text-[9px]">082</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#666666]">01 // FPS:</span>
        <span
          className={`font-bold ${
            stats.fps >= 55 ? 'text-[#111111]' : stats.fps >= 35 ? 'text-[#775500]' : 'text-[#880000]'
          }`}
        >
          {stats.fps}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#666666]">02 // PARTICLES:</span>
        <span className="font-bold text-[#111111]">{stats.particleCount.toLocaleString()}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#666666]">03 // FORCE FIELD:</span>
        <span className="font-bold uppercase text-[#111111]">{settings.mode}</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#666666]">04 // SCALE:</span>
        <span className="text-[#111111] font-semibold">{(settings.zoom * 100).toFixed(0)}%</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-[#666666]">05 // LATENCY:</span>
        <span className="text-[#111111]">{stats.physicsTime.toFixed(1)}ms</span>
      </div>
    </div>
  );
};
