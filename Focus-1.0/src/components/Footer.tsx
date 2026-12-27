import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ActiveTab } from '../types/task';

interface FooterProps {
  onSelectTab: (tab: ActiveTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  return (
    <footer id="main-footer" className="border-t border-gray-200/80 dark:border-gray-800/80 bg-white dark:bg-[#0b0f17] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo & Copyright */}
          <div className="space-y-1.5 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="w-6 h-6 rounded-full bg-[#0055ff] flex items-center justify-center text-white">
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span className="font-bold text-lg text-gray-900 dark:text-white tracking-tight">Focus</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © 2026 Focus. Designed for quiet confidence.
            </p>
          </div>

          {/* Quick Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-gray-600 dark:text-gray-400">
            <button
              onClick={() => onSelectTab('product')}
              className="hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Product
            </button>
            <button
              onClick={() => onSelectTab('features')}
              className="hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => onSelectTab('focus-mode')}
              className="hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Focus Mode
            </button>
            <button
              onClick={() => onSelectTab('progress')}
              className="hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Progress
            </button>
          </div>

          {/* Legal / Informational Links */}
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-5 text-xs text-gray-500 dark:text-gray-400">
            <span className="hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer">Terms of Service</span>
            <span className="hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer">Help Center</span>
            <span className="hover:text-gray-800 dark:hover:text-gray-200 cursor-pointer">Contact Sales</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
