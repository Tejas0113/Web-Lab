/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Sparkles, MousePointer, Hand } from 'lucide-react';

interface FirstTimeHintProps {
  hasInteracted: boolean;
}

export const FirstTimeHint: React.FC<FirstTimeHintProps> = ({ hasInteracted }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (hasInteracted) {
      const timer = setTimeout(() => {
        setVisible(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [hasInteracted]);

  if (!visible) return null;

  return (
    <div
      id="first-time-hint-banner"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-all duration-700 ${
        hasInteracted ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div className="editorial-panel px-5 py-2 flex items-center gap-3">
        <span className="w-2 h-2 bg-[#111111]" />
        <span className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-[#111111]">
          Drag Cursor to Shape • Click for Shockwave Pulse • Press H for Clean Plate
        </span>
      </div>
    </div>
  );
};
