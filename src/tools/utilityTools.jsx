import { useEffect, useMemo, useState } from 'react';

const Card = ({ children }) => (
  <div className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
    {children}
  </div>
);



const unitMap = {
  length: [
    { label: 'Meters', value: 1 },
    { label: 'Kilometers', value: 1000 },
    { label: 'Miles', value: 1609.34 },
    { label: 'Feet', value: 0.3048 },
  ],
  weight: [
    { label: 'Kilograms', value: 1 },
    { label: 'Grams', value: 0.001 },
    { label: 'Pounds', value: 0.453592 },
    { label: 'Ounces', value: 0.0283495 },
  ],
  temperature: [
    { label: 'Celsius', value: 'c' },
    { label: 'Fahrenheit', value: 'f' },
    { label: 'Kelvin', value: 'k' },
  ],
};

const convertTemperature = (value, from, to) => {
  let tempC = value;
  if (from === 'f') tempC = ((value - 32) * 5) / 9;
  if (from === 'k') tempC = value - 273.15;
  if (to === 'c') return tempC;
  if (to === 'f') return (tempC * 9) / 5 + 32;
  if (to === 'k') return tempC + 273.15;
  return tempC;
};

export const UnitConverter = () => {
  const [category, setCategory] = useState('length');
  const [fromIndex, setFromIndex] = useState(0);
  const [toIndex, setToIndex] = useState(1);
  const [value, setValue] = useState(1);

  const result = useMemo(() => {
    const units = unitMap[category];
    const fromUnit = units[fromIndex];
    const toUnit = units[toIndex];
    const amount = Number(value);
    if (!Number.isFinite(amount)) return '';
    if (category === 'temperature') {
      return convertTemperature(amount, fromUnit.value, toUnit.value).toFixed(2);
    }
    const meters = amount * fromUnit.value;
    return (meters / toUnit.value).toFixed(4);
  }, [category, fromIndex, toIndex, value]);

  return (
    <div className="space-y-4">
      <select
        value={category}
        onChange={(event) => {
          setCategory(event.target.value);
          setFromIndex(0);
          setToIndex(1);
        }}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {Object.keys(unitMap).map((cat) => (
          <option key={cat} value={cat}>
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </option>
        ))}
      </select>
      <input
        type="number"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {[fromIndex, toIndex].map((index, idx) => (
          <select
            key={idx}
            value={index}
            onChange={(event) => (idx === 0 ? setFromIndex(Number(event.target.value)) : setToIndex(Number(event.target.value)))}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {unitMap[category].map((unit, unitIndex) => (
              <option key={unit.label} value={unitIndex}>
                {unit.label}
              </option>
            ))}
          </select>
        ))}
      </div>
      <Card>
        <p className="text-xs uppercase tracking-widest text-slate-500">Result</p>
        <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{result}</p>
      </Card>
    </div>
  );
};

export const PasswordGenerator = () => {
  const [length, setLength] = useState(12);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [password, setPassword] = useState('');

  const generate = () => {
    const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=';
    let charset = letters;
    if (includeNumbers) charset += numbers;
    if (includeSymbols) charset += symbols;
    let pass = '';
    for (let i = 0; i < length; i += 1) {
      pass += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPassword(pass);
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <input
        type="range"
        min={6}
        max={32}
        value={length}
        onChange={(event) => setLength(Number(event.target.value))}
        className="w-full"
      />
      <p className="text-sm text-slate-500">Length: {length} characters</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={includeNumbers} onChange={(event) => setIncludeNumbers(event.target.checked)} />
        Include numbers
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={includeSymbols} onChange={(event) => setIncludeSymbols(event.target.checked)} />
        Include symbols
      </label>
      <Card>
        <p className="font-mono text-lg">{password}</p>
      </Card>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={generate}
          className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white"
        >
          Generate
        </button>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(password)}
          className="rounded-full border border-slate-200 px-6 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-100"
        >
          Copy
        </button>
      </div>
    </div>
  );
};

export const RandomNumberGenerator = () => {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [result, setResult] = useState(null);

  const generate = () => {
    const minNum = Number(min);
    const maxNum = Number(max);
    if (minNum > maxNum) return;
    setResult(Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="number"
          value={min}
          onChange={(event) => setMin(event.target.value)}
          placeholder="Min"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="number"
          value={max}
          onChange={(event) => setMax(event.target.value)}
          placeholder="Max"
          className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      <Card>
        <p className="text-xs uppercase tracking-widest text-slate-500">Result</p>
        <p className="mt-2 text-4xl font-semibold text-slate-900 dark:text-white">{result ?? '—'}</p>
      </Card>
      <button
        type="button"
        onClick={generate}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white"
      >
        Generate
      </button>
    </div>
  );
};

export const IpFinder = () => {
  const [ip, setIp] = useState('');
  const [loading, setLoading] = useState(false);
  const fetchIp = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      setIp(data.ip);
    } catch {
      setIp('Error fetching IP');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIp();
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <p className="text-xs uppercase tracking-widest text-slate-500">Your IP</p>
        <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{ip || '—'}</p>
      </Card>
      <button
        type="button"
        onClick={fetchIp}
        disabled={loading}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? 'Refreshing…' : 'Refresh'}
      </button>
    </div>
  );
};




