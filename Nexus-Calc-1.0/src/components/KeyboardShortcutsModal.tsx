import React from 'react';
import { Keyboard, X, Sparkles } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const shortcutGroups = [
    {
      category: 'Basic Arithmetic',
      items: [
        { key: '0 – 9', desc: 'Type numeric digits' },
        { key: '.', desc: 'Decimal point' },
        { key: '+  −  *  /', desc: 'Basic operators (Addition, Subtraction, Multiplication, Division)' },
        { key: '(', desc: 'Open parenthesis' },
        { key: ')', desc: 'Close parenthesis' },
        { key: '%', desc: 'Percentage or Modulo' },
      ],
    },
    {
      category: 'Calculations & Actions',
      items: [
        { key: 'Enter / =', desc: 'Evaluate / Calculate expression' },
        { key: 'Backspace', desc: 'Delete previous character / function token' },
        { key: 'Escape', desc: 'All Clear (AC) – resets display' },
        { key: '^', desc: 'Power / Exponentiation' },
        { key: '!', desc: 'Factorial (n!)' },
      ],
    },
    {
      category: 'Scientific Functions (Typing Supported)',
      items: [
        { key: 'sin(x)', desc: 'Sine' },
        { key: 'cos(x)', desc: 'Cosine' },
        { key: 'tan(x)', desc: 'Tangent' },
        { key: 'sqrt(x)', desc: 'Square root (or √ symbol)' },
        { key: 'log(x)', desc: 'Base-10 logarithm' },
        { key: 'ln(x)', desc: 'Natural logarithm' },
        { key: 'pi / e', desc: 'Archimedes π (3.14159...) / Euler e (2.71828...)' },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-neutral-900 border border-neutral-800 w-full max-w-2xl rounded-3xl p-6 shadow-2xl text-white max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Keyboard Shortcuts & Commands</h3>
              <p className="text-xs text-neutral-400">Calculate seamlessly using physical keyboard input</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-6">
          {shortcutGroups.map((grp, i) => (
            <div key={i}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-3">
                {grp.category}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {grp.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-neutral-800/60 border border-neutral-700/60 flex items-center justify-between gap-3"
                  >
                    <span className="text-xs text-neutral-300">{item.desc}</span>
                    <kbd className="px-2 py-1 rounded-md bg-neutral-900 border border-neutral-700 font-mono text-xs font-bold text-cyan-300 shrink-0 shadow-xs">
                      {item.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Shortcuts work automatically on the calculator page</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold active:scale-95 transition-all"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
