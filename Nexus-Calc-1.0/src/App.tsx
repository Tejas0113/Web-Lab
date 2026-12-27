import React, { useState } from 'react';
import { useTheme } from './hooks/useTheme';
import { useCalculator } from './hooks/useCalculator';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Calculator } from './components/Calculator/Calculator';
import { FunctionExplorer } from './components/FunctionExplorer';
import { FeatureSection } from './components/FeatureSection';
import { HowItWorks } from './components/HowItWorks';
import { PrivacyNotice } from './components/PrivacyNotice';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { Footer } from './components/Footer';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const calcHook = useCalculator();
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);

  const scrollTo = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTryFunctionExample = (exampleInput: string) => {
    calcHook.loadCalculation(exampleInput, true);
    scrollTo('calculator');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 transition-colors selection:bg-cyan-500 selection:text-black">
      {/* Top Sticky Navigation */}
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        calculatorMode={calcHook.calculatorMode}
        onSelectMode={calcHook.setCalculatorMode}
        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
      />

      <main>
        {/* Dynamic Hero Section with Floating Mathematical Symbols */}
        <Hero
          onOpenCalculator={() => scrollTo('calculator')}
          onExploreFeatures={() => scrollTo('features')}
        />

        {/* Main Next-Gen Calculator Workspace */}
        <Calculator calcHook={calcHook} />

        {/* Interactive Mathematical Function Explorer */}
        <FunctionExplorer onTryExample={handleTryFunctionExample} />

        {/* Features Showcase */}
        <FeatureSection />

        {/* How It Works & Precision Guide */}
        <HowItWorks />

        {/* Privacy Notice */}
        <PrivacyNotice />
      </main>

      {/* Footer */}
      <Footer />

      {/* Keyboard Shortcuts Dialog */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
      />
    </div>
  );
}
