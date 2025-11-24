import { useEffect, useMemo, useRef, useState } from 'react';

const Card = ({ children }) => (
  <div className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
    {children}
  </div>
);

export const TodoApp = () => {
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem('aiot-tasks') || '[]'));
  const [text, setText] = useState('');

  useEffect(() => {
    localStorage.setItem('aiot-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!text.trim()) return;
    setTasks([{ id: crypto.randomUUID(), text, done: false }, ...tasks]);
    setText('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  };

  const removeTask = (id) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Add a task…"
          className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={addTask}
          className="rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white"
        >
          Add
        </button>
      </div>
      <div className="space-y-3">
        {tasks.map((task) => (
          <Card key={task.id}>
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
              <span className={`flex-1 text-sm ${task.done ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                {task.text}
              </span>
              <button
                type="button"
                onClick={() => removeTask(task.id)}
                className="text-xs font-semibold text-rose-500"
              >
                Delete
              </button>
            </div>
          </Card>
        ))}
        {!tasks.length && <p className="text-sm text-slate-500">Add your first task.</p>}
      </div>
    </div>
  );
};

export const NotesApp = () => {
  const [value, setValue] = useState(() => localStorage.getItem('aiot-notes') || '');
  useEffect(() => {
    localStorage.setItem('aiot-notes', value);
  }, [value]);

  return (
    <textarea
      value={value}
      onChange={(event) => setValue(event.target.value)}
      className="min-h-[320px] w-full rounded-3xl border border-slate-200 bg-slate-50/70 p-4 text-base outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-50"
      placeholder="Start typing your notes…"
    />
  );
};

export const Stopwatch = () => {
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef();

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setTime((prev) => prev + 10), 10);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const reset = () => {
    setRunning(false);
    setTime(0);
  };

  const format = (value) => {
    const ms = value % 1000;
    const seconds = Math.floor(value / 1000) % 60;
    const minutes = Math.floor(value / 60000);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
  };

  return (
    <div className="space-y-4 text-center">
      <div className="rounded-3xl border border-slate-200 bg-slate-900 px-6 py-10 text-4xl font-mono text-white dark:border-slate-700">
        {format(time)}
      </div>
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setRunning((prev) => !prev)}
          className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white"
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-slate-200 px-6 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-100"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export const TimerTool = () => {
  const [seconds, setSeconds] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active || remaining <= 0) return undefined;
    const id = setInterval(() => setRemaining((prev) => prev - 1), 1000);
    return () => clearInterval(id);
  }, [active, remaining]);

  useEffect(() => {
    if (remaining === 0) {
      setActive(false);
      alert('Timer finished!');
    }
  }, [remaining]);

  const startTimer = () => {
    setRemaining(seconds);
    setActive(true);
  };

  return (
    <div className="space-y-4 text-center">
      <input
        type="number"
        value={seconds}
        onChange={(event) => setSeconds(Number(event.target.value))}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <div className="rounded-3xl border border-slate-200 bg-slate-900 px-6 py-10 text-4xl font-mono text-white dark:border-slate-700">
        {remaining}s
      </div>
      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={startTimer}
          className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white"
        >
          Start
        </button>
        <button
          type="button"
          onClick={() => setActive(false)}
          className="rounded-full border border-slate-200 px-6 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-100"
        >
          Pause
        </button>
      </div>
    </div>
  );
};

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
    } catch (error) {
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

export const UserAgentDetector = () => {
  const [info] = useState(() => ({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
  }));

  return (
    <div className="space-y-3">
      {Object.entries(info).map(([key, value]) => (
        <Card key={key}>
          <p className="text-xs uppercase tracking-widest text-slate-500">{key}</p>
          <p className="mt-1 font-mono text-sm text-slate-900 dark:text-white">{value}</p>
        </Card>
      ))}
    </div>
  );
};


