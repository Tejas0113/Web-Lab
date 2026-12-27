import React, { useState } from 'react';
import { CalculatorMode, CalculatorButtonDef } from '../../types';
import { CalculatorDisplay } from './CalculatorDisplay';
import { ScientificKeypad } from './ScientificKeypad';
import { BasicKeypad } from './BasicKeypad';
import { AdvancedPanel } from './AdvancedPanel';
import { HistoryPanel } from './HistoryPanel';
import { MemoryPanel } from './MemoryPanel';
import { StepsDrawer } from './StepsDrawer';
import { useCalculator } from '../../hooks/useCalculator';
import { Sparkles, Calculator as CalcIcon, Layers, Wrench, Bookmark, History as HistoryIcon } from 'lucide-react';

interface CalculatorProps {
  calcHook: ReturnType<typeof useCalculator>;
}

export const Calculator: React.FC<CalculatorProps> = ({ calcHook }) => {
  const {
    expression,
    result,
    formattedResult,
    errorMessage,
    livePreview,
    copied,
    isShiftActive,
    toggleShift,
    steps,
    isStepsOpen,
    setIsStepsOpen,
    toggleSteps,
    angleMode,
    toggleAngleMode,
    numberFormatMode,
    setNumberFormatMode,
    calculatorMode,
    setCalculatorMode,
    insertToken,
    backspace,
    clearAll,
    clearEntry,
    toggleNegate,
    calculate,
    copyResult,
    loadCalculation,
    handleMemoryAction,
    historyManager,
    memoryManager,
  } = calcHook;

  // Right column tab state (History vs Memory)
  const [rightTab, setRightTab] = useState<'history' | 'memory'>('history');

  const handleButtonClick = (btn: CalculatorButtonDef) => {
    switch (btn.action) {
      case 'insert':
      case 'function':
      case 'constant':
        insertToken(btn.value);
        break;
      case 'calculate':
        calculate();
        break;
      case 'clear':
        clearAll();
        break;
      case 'clear-entry':
        clearEntry();
        break;
      case 'backspace':
        backspace();
        break;
      case 'negate':
        toggleNegate();
        break;
      case 'memory':
        handleMemoryAction(btn.value);
        break;
    }
  };

  return (
    <section id="calculator" className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
              Nexus Interactive Workspace
            </h2>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Real-time evaluation engine with trigonometric, logarithmic, and algebraic solvers.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setCalculatorMode('basic')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              calculatorMode === 'basic'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <CalcIcon className="w-3.5 h-3.5" />
            <span>Basic</span>
          </button>

          <button
            type="button"
            onClick={() => setCalculatorMode('scientific')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              calculatorMode === 'scientific'
                ? 'bg-white dark:bg-neutral-800 text-cyan-600 dark:text-cyan-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Scientific</span>
          </button>

          <button
            type="button"
            onClick={() => setCalculatorMode('advanced')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              calculatorMode === 'advanced'
                ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Advanced Tools</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Desktop Two-Column Layout / Mobile Stacked Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Calculator Engine & Keypad (7-8 cols on desktop) */}
        <div className="lg:col-span-8 bg-neutral-100 dark:bg-neutral-925/90 rounded-3xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800 shadow-2xl transition-all">
          {/* Advanced Display */}
          <CalculatorDisplay
            expression={expression}
            result={result}
            formattedResult={formattedResult}
            errorMessage={errorMessage}
            livePreview={livePreview}
            angleMode={angleMode}
            onToggleAngleMode={toggleAngleMode}
            numberFormatMode={numberFormatMode}
            onSelectNumberFormat={setNumberFormatMode}
            hasMemory={memoryManager.hasMemory}
            memoryValue={memoryManager.memoryValue}
            copied={copied}
            onCopyResult={copyResult}
            hasSteps={steps.length > 0}
            isStepsOpen={isStepsOpen}
            onToggleSteps={toggleSteps}
          />

          {/* Step-by-Step Breakdown Drawer */}
          <StepsDrawer
            isOpen={isStepsOpen}
            onClose={() => setIsStepsOpen(false)}
            expression={expression}
            steps={steps}
          />

          {/* Keypad Container */}
          <div className="mt-4">
            {calculatorMode === 'basic' && (
              <BasicKeypad onButtonClick={handleButtonClick} />
            )}

            {calculatorMode === 'scientific' && (
              <ScientificKeypad
                isShiftActive={isShiftActive}
                onToggleShift={toggleShift}
                onButtonClick={handleButtonClick}
              />
            )}

            {calculatorMode === 'advanced' && (
              <AdvancedPanel
                onInsertValue={insertToken}
                currentResult={result}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: History & Memory System (4-5 cols on desktop) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Right Column Tab Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setRightTab('history')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
                rightTab === 'history'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <HistoryIcon className="w-3.5 h-3.5 text-cyan-400" />
              <span>History ({historyManager.totalHistoryCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setRightTab('memory')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
                rightTab === 'memory'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-sm'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-amber-400" />
              <span>Memory ({memoryManager.hasMemory ? 'Active' : 'Empty'})</span>
            </button>
          </div>

          {/* Active Tab Panel */}
          {rightTab === 'history' ? (
            <HistoryPanel
              history={historyManager.history}
              totalCount={historyManager.totalHistoryCount}
              searchQuery={historyManager.searchQuery}
              onSearchChange={historyManager.setSearchQuery}
              onReuseCalculation={(expr) => loadCalculation(expr, true)}
              onRemoveCalculation={historyManager.removeCalculation}
              onClearHistory={historyManager.clearHistory}
            />
          ) : (
            <MemoryPanel
              memory={memoryManager.memory}
              onMemoryAction={handleMemoryAction}
              onInsertValue={insertToken}
            />
          )}
        </div>
      </div>
    </section>
  );
};
