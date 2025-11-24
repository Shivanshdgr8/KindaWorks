import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';

const Input = (props) => (
  <input
    {...props}
    className={`w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 ${props.className || ''}`}
  />
);

export const QrCodeGenerator = () => {
  const [text, setText] = useState('https://allinone.tools');
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, text || ' ', {
      width: 240,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
  }, [text]);

  return (
    <div className="space-y-4 text-center">
      <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Enter text or URL" />
      <canvas ref={canvasRef} className="mx-auto rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900" />
      <button
        type="button"
        onClick={() => {
          const link = document.createElement('a');
          link.download = 'qr-code.png';
          link.href = canvasRef.current.toDataURL('image/png');
          link.click();
        }}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Download PNG
      </button>
    </div>
  );
};

export const BarcodeGenerator = () => {
  const [value, setValue] = useState('0123456789');
  const svgRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || !value) return;
    JsBarcode(svgRef.current, value, {
      format: 'CODE128',
      lineColor: '#0f172a',
      width: 2,
      height: 120,
      displayValue: true,
    });
  }, [value]);

  return (
    <div className="space-y-4 text-center">
      <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="Enter value" />
      <svg ref={svgRef} className="mx-auto" />
    </div>
  );
};

export const Base64Tool = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState('');
  const [mode, setMode] = useState('encode');

  const handleConvert = () => {
    try {
      setResult(mode === 'encode' ? btoa(text) : atob(text));
    } catch {
      setResult('Invalid input for conversion.');
    }
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const base64String = btoa(String.fromCharCode(...new Uint8Array(buffer)));
    setResult(base64String);
  };

  return (
    <div className="space-y-4">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={mode === 'encode' ? 'Enter text to encode…' : 'Paste Base64 to decode…'}
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value)}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="encode">Encode</option>
          <option value="decode">Decode</option>
        </select>
        <button
          type="button"
          onClick={handleConvert}
          className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
        >
          Convert
        </button>
        <label className="cursor-pointer text-sm font-semibold text-slate-600 dark:text-slate-300">
          Upload file
          <input type="file" onChange={handleFile} className="sr-only" />
        </label>
      </div>
      <textarea
        readOnly
        value={result}
        className="h-48 w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

export const UuidGenerator = () => {
  const [uuids, setUuids] = useState([]);

  const generate = (count = 5) => {
    const list = Array.from({ length: count }, () => crypto.randomUUID());
    setUuids(list);
  };

  useEffect(() => {
    generate();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {[1, 5, 10].map((count) => (
          <button
            key={count}
            type="button"
            onClick={() => generate(count)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:text-slate-100"
          >
            Generate {count}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {uuids.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => navigator.clipboard.writeText(id)}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-left font-mono text-sm hover:border-brand-400 dark:border-slate-700 dark:text-slate-100"
          >
            {id}
          </button>
        ))}
      </div>
    </div>
  );
};

export const JsonFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (err) {
      setError(err.message);
      setOutput('');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste JSON…"
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <button
        type="button"
        onClick={handleFormat}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Format JSON
      </button>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <textarea
        readOnly
        value={output}
        className="h-48 w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

const minifyJs = (code) =>
  code
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .trim();

const minifyCss = (code) =>
  code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const minifyHtml = (code) => code.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();

export const CodeMinifier = () => {
  const [language, setLanguage] = useState('html');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');

  const handleMinify = () => {
    if (!input.trim()) return;
    const strategies = {
      html: minifyHtml,
      css: minifyCss,
      js: minifyJs,
    };
    setOutput(strategies[language](input));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-slate-500">Language</label>
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="js">JS</option>
        </select>
      </div>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste your code…"
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <button
        type="button"
        onClick={handleMinify}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Minify
      </button>
      <textarea
        readOnly
        value={output}
        className="h-48 w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

const randomColor = () =>
  `#${Array.from({ length: 6 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

export const ColorPaletteGenerator = () => {
  const [colors, setColors] = useState(() => Array.from({ length: 5 }, randomColor));

  const regenerate = () => setColors(Array.from({ length: 5 }, randomColor));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-5">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => navigator.clipboard.writeText(color)}
            className="flex flex-col items-center gap-2 rounded-3xl border border-slate-100 p-4 shadow-sm transition hover:-translate-y-1 dark:border-slate-800"
          >
            <span className="h-24 w-full rounded-2xl" style={{ backgroundColor: color }} />
            <span className="font-mono text-sm text-slate-700 dark:text-slate-100">{color.toUpperCase()}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={regenerate}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Refresh palette
      </button>
    </div>
  );
};

export const RegexTester = () => {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');

  const matches = useMemo(() => {
    if (!pattern) return [];
    try {
      const regex = new RegExp(pattern, flags);
      return [...text.matchAll(regex)].map((match) => match[0]);
    } catch {
      return ['Invalid pattern'];
    }
  }, [pattern, flags, text]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Input value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="Pattern e.g. \\d+" />
        <Input value={flags} onChange={(event) => setFlags(event.target.value)} placeholder="Flags e.g. gim" />
      </div>
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Test text…"
        className="h-40 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm dark:border-slate-700">
        {matches.length ? (
          <ul className="list-disc space-y-1 pl-6">
            {matches.map((match, index) => (
              <li key={`${match}-${index}`}>{match}</li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-500">No matches yet.</p>
        )}
      </div>
    </div>
  );
};

