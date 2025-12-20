import { useState } from 'react';

import { evaluate } from 'mathjs';

export const ScientificCalculator = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Safe evaluation wrapper
  const calculate = () => {
    try {
      // Replace visual operators with mathjs friendly ones
      const expression = input
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'pi')
        .replace(/√/g, 'sqrt');

      if (!expression.trim()) return;

      const res = evaluate(expression);
      const formatted = Number(res).toLocaleString('en-US', { maximumFractionDigits: 10 });

      setResult(formatted);
      setHistory(prev => [{ expression: input, result: formatted }, ...prev].slice(0, 10));
    } catch {
      setResult('Error');
    }
  };

  const handleBtn = (val) => {
    if (val === 'AC') {
      setInput('');
      setResult('');
    } else if (val === 'DEL') {
      setInput(prev => prev.slice(0, -1));
    } else if (val === '=') {
      calculate();
    } else {
      setInput(prev => prev + val);
    }
  };

  // Button configuration
  const buttons = [
    { label: '(', type: 'func' }, { label: ')', type: 'func' }, { label: 'AC', type: 'danger' }, { label: 'DEL', type: 'danger' },
    { label: 'sin', type: 'func', val: 'sin(' }, { label: 'cos', type: 'func', val: 'cos(' }, { label: 'tan', type: 'func', val: 'tan(' }, { label: '÷', type: 'op' },
    { label: '7', type: 'num' }, { label: '8', type: 'num' }, { label: '9', type: 'num' }, { label: '×', type: 'op' },
    { label: '4', type: 'num' }, { label: '5', type: 'num' }, { label: '6', type: 'num' }, { label: '-', type: 'op' },
    { label: '1', type: 'num' }, { label: '2', type: 'num' }, { label: '3', type: 'num' }, { label: '+', type: 'op' },
    { label: '0', type: 'num' }, { label: '.', type: 'num' }, { label: 'π', type: 'func' }, { label: '=', type: 'primary' },
    { label: 'log', type: 'func', val: 'log(' }, { label: 'ln', type: 'func', val: 'log(' }, { label: '√', type: 'func', val: 'sqrt(' }, { label: '^', type: 'op' },
  ];

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-3xl bg-slate-900 shadow-2xl ring-1 ring-white/10">
      {/* Display */}
      <div className="relative p-6 text-right">
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="absolute left-4 top-4 rounded-full p-2 text-slate-400 hover:bg-white/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5" /><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8" /></svg>
        </button>
        <div className="flex h-32 flex-col justify-end gap-1">
          <div className="min-h-[1.5em] break-all text-xl text-slate-400 font-light">{input || '0'}</div>
          <div className="text-4xl font-bold text-white transition-all">{result || '0'}</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-4 gap-0.5 bg-slate-800/50 p-0.5">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => handleBtn(btn.val || btn.label)}
            className={`
              flex h-16 items-center justify-center text-lg font-medium transition active:opacity-70
              ${btn.type === 'num' ? 'bg-slate-800 text-slate-100 hover:bg-slate-700' : ''}
              ${btn.type === 'func' ? 'bg-slate-900 text-cyan-400 hover:bg-slate-800' : ''}
              ${btn.type === 'op' ? 'bg-slate-900 text-amber-400 hover:bg-slate-800 text-xl' : ''}
              ${btn.type === 'danger' ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20' : ''}
              ${btn.type === 'primary' ? 'bg-indigo-600 text-white hover:bg-indigo-500' : ''}
            `}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* History Panel Overlay */}
      {showHistory && (
        <div className="absolute inset-0 z-10 flex flex-col bg-slate-900/95 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <h3 className="font-semibold text-white">History</h3>
            <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {!history.length && <p className="text-center text-sm text-slate-500 mt-10">No history yet</p>}
            {history.map((item, i) => (
              <button
                key={i}
                className="w-full text-right hover:bg-white/5 p-2 rounded-lg transition"
                onClick={() => {
                  setInput(item.expression);
                  setResult(item.result);
                  setShowHistory(false);
                }}
              >
                <div className="text-sm text-slate-400">{item.expression}</div>
                <div className="text-lg text-white font-medium">= {item.result}</div>
              </button>
            ))}
          </div>
          <div className="p-4 border-t border-white/10">
            <button onClick={() => setHistory([])} className="w-full py-2 text-sm text-rose-400 hover:bg-rose-500/10 rounded-lg transition">Clear History</button>
          </div>
        </div>
      )}
    </div>
  );
};



