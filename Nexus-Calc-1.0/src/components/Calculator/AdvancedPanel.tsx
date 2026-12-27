import React, { useState } from 'react';
import { Dices, Hash, Divide, CheckCircle2, ArrowRight } from 'lucide-react';
import { combinations, permutations } from '../../utils/expressionParser';

interface AdvancedPanelProps {
  onInsertValue: (val: string) => void;
  currentResult: number | null;
}

export const AdvancedPanel: React.FC<AdvancedPanelProps> = ({
  onInsertValue,
  currentResult,
}) => {
  // Random tool state
  const [minVal, setMinVal] = useState<number>(1);
  const [maxVal, setMaxVal] = useState<number>(100);
  const [randomResult, setRandomResult] = useState<number | null>(null);

  // Combinatorics tool state
  const [nVal, setNVal] = useState<number>(10);
  const [rVal, setRVal] = useState<number>(3);
  const [combResult, setCombResult] = useState<{ ncr: number; npr: number } | null>(null);

  // Prime tool state
  const [primeInput, setPrimeInput] = useState<number>(97);
  const [primeResult, setPrimeResult] = useState<{ isPrime: boolean; factors: number[] } | null>(null);

  // Generate Random Int
  const handleGenerateRandom = () => {
    const min = Math.min(minVal, maxVal);
    const max = Math.max(minVal, maxVal);
    const rand = Math.floor(Math.random() * (max - min + 1)) + min;
    setRandomResult(rand);
  };

  // Generate Random Float (0 to 1)
  const handleGenerateRandomFloat = () => {
    const rand = Math.random();
    const rounded = parseFloat(rand.toFixed(6));
    setRandomResult(rounded);
  };

  // Calculate Combinatorics
  const handleCalcCombinatorics = () => {
    try {
      const ncr = combinations(nVal, rVal);
      const npr = permutations(nVal, rVal);
      setCombResult({ ncr, npr });
    } catch {
      setCombResult(null);
    }
  };

  // Check Prime
  const handleCheckPrime = () => {
    const num = Math.floor(primeInput);
    if (num <= 1) {
      setPrimeResult({ isPrime: false, factors: [num] });
      return;
    }
    const factors: number[] = [];
    let d = 2;
    let temp = num;
    while (d * d <= temp) {
      if (temp % d === 0) {
        factors.push(d);
        temp = Math.floor(temp / d);
      } else {
        d++;
      }
    }
    if (temp > 1) {
      factors.push(temp);
    }
    setPrimeResult({ isPrime: factors.length === 1 && factors[0] === num, factors });
  };

  // Decimal to Fraction
  const getFraction = (val: number | null): string => {
    if (val === null || isNaN(val) || !isFinite(val)) return '—';
    if (Number.isInteger(val)) return `${val}/1`;

    const precision = 1e-6;
    let x = val;
    let a = Math.floor(x);
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    let b = x - a;
    let h = a, k = 1;

    while (b > precision * k * k && k < 10000) {
      x = 1 / b;
      a = Math.floor(x);
      b = x - a;
      const hTemp = a * h1 + h2;
      const kTemp = a * k1 + k2;
      h2 = h1; h1 = hTemp;
      k2 = k1; k1 = kTemp;
      h = h1; k = k1;
    }

    return `${h}/${k}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-1 sm:p-2">
      {/* Tool 1: Random Number Generator */}
      <div className="p-4 rounded-2xl bg-white dark:bg-black/50 border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              <Dices className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Random Number Generator</h4>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Pure uniform pseudo-random engine</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 block mb-1">Min Value</label>
              <input
                type="number"
                value={minVal}
                onChange={(e) => setMinVal(parseInt(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 block mb-1">Max Value</label>
              <input
                type="number"
                value={maxVal}
                onChange={(e) => setMaxVal(parseInt(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleGenerateRandom}
              className="flex-1 py-2 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-black shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              Generate Int
            </button>
            <button
              type="button"
              onClick={handleGenerateRandomFloat}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 active:scale-95 transition-all cursor-pointer"
            >
              Float (0–1)
            </button>
          </div>
        </div>

        {randomResult !== null && (
          <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Generated:</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-bold text-cyan-600 dark:text-cyan-400">{randomResult}</span>
              <button
                type="button"
                onClick={() => onInsertValue(randomResult.toString())}
                className="px-2 py-1 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white border border-neutral-300 dark:border-neutral-700 cursor-pointer"
              >
                Insert in Calc
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tool 2: Combinatorics Evaluator */}
      <div className="p-4 rounded-2xl bg-white dark:bg-black/50 border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Hash className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Combinatorics Calculator</h4>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Compute nCr (combinations) and nPr (permutations)</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 block mb-1">Total items (n)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={nVal}
                onChange={(e) => setNVal(parseInt(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400 block mb-1">Subset size (r)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={rVal}
                onChange={(e) => setRVal(parseInt(e.target.value) || 0)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleCalcCombinatorics}
            className="w-full py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs active:scale-95 transition-all cursor-pointer"
          >
            Compute Combinatorics
          </button>
        </div>

        {combResult && (
          <div className="mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-2 gap-2">
            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex flex-col">
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400">{nVal}C{rVal} (Combinations)</span>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">{combResult.ncr}</span>
                <button
                  type="button"
                  onClick={() => onInsertValue(combResult.ncr.toString())}
                  className="text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  Insert
                </button>
              </div>
            </div>

            <div className="p-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex flex-col">
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400">{nVal}P{rVal} (Permutations)</span>
              <div className="flex items-center justify-between mt-1">
                <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">{combResult.npr}</span>
                <button
                  type="button"
                  onClick={() => onInsertValue(combResult.npr.toString())}
                  className="text-[10px] font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  Insert
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tool 3: Primality & Factorization */}
      <div className="p-4 rounded-2xl bg-white dark:bg-black/50 border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Prime & Factor Inspector</h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Decompose integers into prime factors</p>
          </div>
        </div>

        <div className="flex gap-2 mb-3">
          <input
            type="number"
            min={1}
            value={primeInput}
            onChange={(e) => setPrimeInput(parseInt(e.target.value) || 1)}
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-sm text-neutral-900 dark:text-white font-mono"
            placeholder="Enter integer..."
          />
          <button
            type="button"
            onClick={handleCheckPrime}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 transition-all cursor-pointer"
          >
            Check
          </button>
        </div>

        {primeResult && (
          <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 text-xs">
            <p className="font-medium text-neutral-900 dark:text-white flex items-center gap-1.5">
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{primeInput}</span>
              <span>{primeResult.isPrime ? 'is a PRIME number' : 'is COMPOSITE'}</span>
            </p>
            {!primeResult.isPrime && primeResult.factors.length > 0 && (
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                Prime Factors: <span className="font-mono text-emerald-700 dark:text-emerald-300 font-semibold">{primeResult.factors.join(' × ')}</span>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tool 4: Exact Fraction Representation */}
      <div className="p-4 rounded-2xl bg-white dark:bg-black/50 border border-neutral-200 dark:border-neutral-800 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Divide className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Decimal to Fraction</h4>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Convert current result to vulgar fraction</p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 block">Current Result:</span>
            <span className="font-mono text-sm font-bold text-neutral-900 dark:text-white">
              {currentResult !== null ? currentResult : '0'}
            </span>
          </div>

          <ArrowRight className="w-4 h-4 text-neutral-400" />

          <div>
            <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 block">Fraction:</span>
            <span className="font-mono text-base font-bold text-amber-600 dark:text-amber-400">
              {getFraction(currentResult)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
