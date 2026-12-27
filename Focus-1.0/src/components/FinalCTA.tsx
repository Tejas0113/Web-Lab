import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface FinalCTAProps {
  onStartOrganizing: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = ({ onStartOrganizing }) => {
  return (
    <section id="final-cta-section" className="py-20 md:py-28">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="bg-white dark:bg-[#121824] rounded-3xl p-10 sm:p-16 border border-gray-100 dark:border-gray-800/80 shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0055ff] dark:text-blue-400 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Simplicity in execution</span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
            Ready to focus?
          </h2>

          <p className="mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-md mx-auto">
            Start with one task. Build momentum from there.
          </p>

          <div className="mt-8 flex justify-center">
            <button
              id="final-cta-start-btn"
              onClick={onStartOrganizing}
              className="px-8 py-3.5 rounded-full bg-[#0055ff] hover:bg-[#0047d6] text-white font-semibold text-base shadow-sm hover:shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2"
            >
              <span>Start Organizing</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
