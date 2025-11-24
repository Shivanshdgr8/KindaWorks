import { useMemo, useState } from 'react';

const buttonClasses =
  'rounded-2xl bg-slate-100 py-4 text-lg font-semibold text-slate-800 transition hover:bg-brand-100 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700';

export const StandardCalculator = () => {
  const [expression, setExpression] = useState('0');

  const handleInput = (value) => {
    setExpression((prev) => {
      if (prev === '0' && /[0-9.]/.test(value)) {
        return value;
      }
      if (value === 'C') return '0';
      if (value === '⌫') return prev.length > 1 ? prev.slice(0, -1) : '0';
      if (value === '=') {
        try {
          // eslint-disable-next-line no-new-func
          const result = Function(`"use strict";return (${prev})`)();
          return Number.isFinite(result) ? String(result) : '0';
        } catch {
          return 'Error';
        }
      }
      return `${prev}${value}`;
    });
  };

  const buttons = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '+', '='];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-slate-200 bg-slate-900 px-4 py-6 text-right text-4xl font-mono text-white dark:border-slate-700">
        {expression}
      </div>
      <div className="grid grid-cols-4 gap-3">
        <button type="button" onClick={() => handleInput('C')} className={buttonClasses}>
          C
        </button>
        <button type="button" onClick={() => handleInput('⌫')} className={buttonClasses}>
          ⌫
        </button>
        <button type="button" onClick={() => handleInput('%')} className={buttonClasses}>
          %
        </button>
        <button type="button" onClick={() => handleInput('/')} className={buttonClasses}>
          ÷
        </button>
        {buttons.map((btn) => (
          <button key={btn} type="button" onClick={() => handleInput(btn)} className={buttonClasses}>
            {btn === '*' ? '×' : btn}
          </button>
        ))}
      </div>
    </div>
  );
};

export const ScientificCalculator = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');

  const handleFunction = (fn) => {
    const value = Number(input);
    if (Number.isNaN(value)) return;
    const radians = (deg) => (deg * Math.PI) / 180;
    const functions = {
      sin: Math.sin(radians(value)),
      cos: Math.cos(radians(value)),
      tan: Math.tan(radians(value)),
      log: Math.log10(value),
      ln: Math.log(value),
      sqrt: Math.sqrt(value),
      exp: Math.exp(value),
    };
    const output = functions[fn];
    setResult(`${fn}(${value}) = ${Number.isFinite(output) ? output.toFixed(6) : 'undefined'}`);
  };

  return (
    <div className="space-y-4">
      <input
        type="number"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Enter value"
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'exp'].map((fn) => (
          <button
            key={fn}
            type="button"
            onClick={() => handleFunction(fn)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-400 dark:border-slate-700 dark:text-slate-100"
          >
            {fn.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-dashed border-slate-200 p-4 font-mono text-sm dark:border-slate-700">
        {result || 'Result will appear here.'}
      </div>
    </div>
  );
};

export const AgeCalculator = () => {
  const [date, setDate] = useState('');
  const age = useMemo(() => {
    if (!date) return null;
    const birth = new Date(date);
    const now = new Date();
    if (Number.isNaN(birth.getTime())) return null;
    const diff = now - birth;
    const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
    const months = Math.floor((diff / (1000 * 60 * 60 * 24 * 30.44)) % 12);
    const days = Math.floor((diff / (1000 * 60 * 60 * 24)) % 30.44);
    return { years, months, days };
  }, [date]);

  return (
    <div className="space-y-4">
      <input
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      {age ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.entries(age).map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <p className="text-xs uppercase tracking-widest text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">Select a date of birth to see the result.</p>
      )}
    </div>
  );
};

export const BmiCalculator = () => {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const bmi = useMemo(() => {
    const w = Number(weight);
    const h = Number(height) / 100;
    if (!w || !h) return null;
    return w / (h * h);
  }, [weight, height]);

  const status = bmi
    ? bmi < 18.5
      ? 'Underweight'
      : bmi < 25
        ? 'Normal'
        : bmi < 30
          ? 'Overweight'
          : 'Obese'
    : '';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="number"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          placeholder="Weight (kg)"
          className="rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={height}
          onChange={(event) => setHeight(event.target.value)}
          placeholder="Height (cm)"
          className="rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      {bmi ? (
        <div className="rounded-2xl border border-slate-100 bg-white/80 p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <p className="text-xs uppercase tracking-widest text-slate-500">BMI</p>
          <p className="mt-2 text-4xl font-semibold text-slate-900 dark:text-white">{bmi.toFixed(2)}</p>
          <p className="text-sm font-medium text-slate-500">{status}</p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter weight and height to calculate BMI.</p>
      )}
    </div>
  );
};

export const LoanCalculator = () => {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [months, setMonths] = useState('');

  const summary = useMemo(() => {
    const principal = Number(amount);
    const interest = Number(rate) / 12 / 100;
    const n = Number(months);
    if (!principal || !interest || !n) return null;
    const emi = (principal * interest * (1 + interest) ** n) / ((1 + interest) ** n - 1);
    const totalPayable = emi * n;
    const totalInterest = totalPayable - principal;
    return { emi, totalPayable, totalInterest };
  }, [amount, rate, months]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <input
          type="number"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Loan amount"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          placeholder="Interest rate %"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={months}
          onChange={(event) => setMonths(event.target.value)}
          placeholder="Tenure (months)"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      {summary ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Object.entries(summary).map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs uppercase tracking-widest text-slate-500">{label.toUpperCase()}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
                {label === 'emi' ? value.toFixed(2) : value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter loan details to calculate EMI.</p>
      )}
    </div>
  );
};

export const GstCalculator = () => {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState(18);
  const [mode, setMode] = useState('add');

  const result = useMemo(() => {
    const value = Number(amount);
    const percent = Number(rate);
    if (!value || !percent) return null;
    if (mode === 'add') {
      const tax = (value * percent) / 100;
      return { tax, total: value + tax };
    }
    const base = value * (100 / (100 + percent));
    return { tax: value - base, total: base };
  }, [amount, rate, mode]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="number"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Amount"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          placeholder="GST %"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" checked={mode === 'add'} onChange={() => setMode('add')} />
          Add GST
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" checked={mode === 'remove'} onChange={() => setMode('remove')} />
          Remove GST
        </label>
      </div>
      {result ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs uppercase tracking-widest text-slate-500">GST amount</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{result.tax.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs uppercase tracking-widest text-slate-500">
              {mode === 'add' ? 'Total with GST' : 'Base amount'}
            </p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{result.total.toFixed(2)}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter amount and GST percentage.</p>
      )}
    </div>
  );
};

export const DiscountCalculator = () => {
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('');

  const summary = useMemo(() => {
    const p = Number(price);
    const d = Number(discount);
    if (!p || !d) return null;
    const saved = (p * d) / 100;
    return { saved, final: p - saved };
  }, [price, discount]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="number"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          placeholder="Original price"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={discount}
          onChange={(event) => setDiscount(event.target.value)}
          placeholder="Discount %"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs uppercase tracking-widest text-slate-500">You save</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{summary.saved.toFixed(2)}</p>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs uppercase tracking-widest text-slate-500">Final price</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{summary.final.toFixed(2)}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter price and discount percentage.</p>
      )}
    </div>
  );
};

export const PercentageCalculator = () => {
  const [part, setPart] = useState('');
  const [whole, setWhole] = useState('');

  const percent = useMemo(() => {
    const p = Number(part);
    const w = Number(whole);
    if (!p || !w) return null;
    return (p / w) * 100;
  }, [part, whole]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="number"
          value={part}
          onChange={(event) => setPart(event.target.value)}
          placeholder="Part"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={whole}
          onChange={(event) => setWhole(event.target.value)}
          placeholder="Whole"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      {percent !== null ? (
        <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center text-3xl font-semibold shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          {percent.toFixed(2)}%
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter both values to calculate percentage.</p>
      )}
    </div>
  );
};

