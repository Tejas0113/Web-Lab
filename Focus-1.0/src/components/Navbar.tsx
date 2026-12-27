import React, { useState, useEffect } from 'react';
import { CheckCircle2, Sun, Moon, Volume2, VolumeX, Menu, X, Sparkles } from 'lucide-react';
import { ActiveTab } from '../types/task';
import { soundManager } from '../utils/sound';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onStartOrganizing: () => void;
  remainingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  onStartOrganizing,
  remainingCount,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(soundManager.isEnabled());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleSound = () => {
    const next = soundManager.toggleSound();
    setSoundEnabled(next);
    if (next) soundManager.playClick();
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'product', label: 'Product' },
    { id: 'features', label: 'Features' },
    { id: 'focus-mode', label: 'Focus Mode' },
    { id: 'progress', label: 'Progress' },
  ];

  return (
    <header
      id="main-navbar"
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-white/85 dark:bg-[#0b0f17]/85 backdrop-blur-md border-b border-gray-200/80 dark:border-gray-800/80 shadow-xs py-3'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <button
          id="nav-logo-btn"
          onClick={() => onSelectTab('product')}
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white transition-transform active:scale-95 cursor-pointer focus:outline-none"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="font-semibold text-lg tracking-tight">Focus</span>
        </button>

        {/* Center Desktop Navigation */}
        <nav id="desktop-nav" className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map(item => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`relative px-4 py-2 text-sm font-medium transition-colors cursor-pointer rounded-full ${
                  isActive
                    ? 'text-gray-900 dark:text-white font-semibold'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-600 rounded-full transition-all duration-300"
                    layoutId="activeTabUnderline"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Sound Mute/Unmute */}
          <button
            id="nav-sound-toggle-btn"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            title={soundEnabled ? 'Sound effects enabled' : 'Sound effects muted'}
            className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
          </button>

          {/* Theme Toggle */}
          <button
            id="nav-theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/60 transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
          </button>

          {/* Start Organizing Button */}
          <button
            id="nav-start-organizing-btn"
            onClick={onStartOrganizing}
            className="bg-[#0055ff] hover:bg-[#0047d6] text-white px-5 py-2 rounded-full text-sm font-medium tracking-tight shadow-xs hover:shadow transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <span>Start Organizing</span>
            {remainingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 text-white rounded-full font-mono font-semibold">
                {remainingCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle Button */}
          <button
            id="nav-mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-md px-4 pt-2 pb-4 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-200"
        >
          {navItems.map(item => (
            <button
              key={item.id}
              id={`mobile-nav-tab-${item.id}`}
              onClick={() => {
                onSelectTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                activeTab === item.id
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <span>{item.label}</span>
              {activeTab === item.id && <Sparkles className="w-4 h-4 text-blue-500" />}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
