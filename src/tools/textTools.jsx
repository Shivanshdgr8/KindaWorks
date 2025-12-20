import { useState } from 'react';

const TextArea = ({ value, onChange, placeholder = 'Start typing…' }) => (
  <textarea
    value={value}
    onChange={(event) => onChange(event.target.value)}
    placeholder={placeholder}
    className="h-52 w-full rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-base text-slate-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-50"
  />
);

const Stat = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-white/80 p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
    <p className="text-xs uppercase tracking-widest text-slate-500">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
  </div>
);

export const CaseConverter = () => {
  const [text, setText] = useState('');

  const applyCase = (mode) => {
    if (!text) return;
    switch (mode) {
      case 'upper':
        setText(text.toUpperCase());
        break;
      case 'lower':
        setText(text.toLowerCase());
        break;
      case 'title':
        setText(
          text
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' '),
        );
        break;
      case 'sentence':
        setText(
          text
            .toLowerCase()
            .replace(/(^\s*\w|[.!?]\s*\w)/g, (char) => char.toUpperCase()),
        );
        break;
      default:
        break;
    }
  };

  return (
    <div className="space-y-6">
      <TextArea value={text} onChange={setText} />
      <div className="flex flex-wrap gap-3">
        {[
          { id: 'upper', label: 'UPPERCASE' },
          { id: 'lower', label: 'lowercase' },
          { id: 'title', label: 'Title Case' },
          { id: 'sentence', label: 'Sentence case' },
        ].map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => applyCase(action.id)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-200"
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const deriveKey = async (password, salt) => {
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
};

export const EncryptDecryptText = () => {
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [result, setResult] = useState('');
  const [mode, setMode] = useState('encrypt');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAction = async () => {
    if (!text || !password) {
      setError('Provide text and password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (mode === 'encrypt') {
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(password, salt);
        const buffer = await window.crypto.subtle.encrypt(
          { name: 'AES-GCM', iv },
          key,
          textEncoder.encode(text),
        );
        const payload = new Uint8Array([...salt, ...iv, ...new Uint8Array(buffer)]);
        setResult(btoa(String.fromCharCode(...payload)));
      } else {
        const binary = atob(text);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        const salt = bytes.slice(0, 16);
        const iv = bytes.slice(16, 28);
        const data = bytes.slice(28);
        const key = await deriveKey(password, salt);
        const decrypted = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
        setResult(textDecoder.decode(decrypted));
      }
    } catch {
      setError('Unable to process text. Check your password and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <TextArea
          value={text}
          onChange={setText}
          placeholder={mode === 'encrypt' ? 'Enter text to encrypt…' : 'Paste encrypted string…'}
        />
        <textarea
          value={result}
          onChange={(event) => setResult(event.target.value)}
          placeholder="Result will appear here…"
          className="h-52 w-full rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-base text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-50"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value)}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="encrypt">Encrypt</option>
          <option value="decrypt">Decrypt</option>
        </select>
        <button
          type="button"
          disabled={loading}
          onClick={handleAction}
          className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-50"
        >
          {loading ? 'Processing…' : mode === 'encrypt' ? 'Encrypt text' : 'Decrypt text'}
        </button>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
    </div>
  );
};

export const SlugGenerator = () => {
  const [text, setText] = useState('');
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  return (
    <div className="space-y-4">
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Enter title or phrase…"
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-base outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
      />
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-900/60">
        <p className="text-xs uppercase tracking-widest text-slate-500">Slug</p>
        <p className="mt-2 font-mono text-lg text-slate-900 dark:text-white">{slug || '—'}</p>
      </div>
      <button
        type="button"
        disabled={!slug}
        onClick={() => navigator.clipboard.writeText(slug)}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:opacity-30"
      >
        Copy slug
      </button>
    </div>
  );
};
