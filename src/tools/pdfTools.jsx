import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';
import workerSrc from 'pdfjs-dist/build/pdf.worker?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

const downloadFile = (bytes, name, type = 'application/pdf') => {
  const blob = new Blob([bytes], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
};

export const PdfViewer = () => {
  const [url, setUrl] = useState('');

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {url ? 'Change PDF' : 'Upload PDF'}
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const blobUrl = URL.createObjectURL(file);
            setUrl(blobUrl);
          }}
        />
      </label>
      {url ? (
        <object data={url} type="application/pdf" className="h-[600px] w-full rounded-3xl border border-slate-200 dark:border-slate-700">
          <p className="p-4 text-center text-sm text-slate-500">Your browser can’t display PDFs inline.</p>
        </object>
      ) : (
        <p className="text-sm text-slate-500">Upload a PDF to preview it securely.</p>
      )}
    </div>
  );
};

export const PdfCompressor = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleCompress = async () => {
    if (!file) return;
    setStatus('Optimizing PDF…');
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
    const compressed = await pdf.save({ useObjectStreams: true });
    downloadFile(compressed, `compressed-${file.name}`);
    setStatus('Done! Downloading optimized file.');
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload PDF'}
        <input type="file" accept="application/pdf" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <button type="button" onClick={handleCompress} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Compress
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

export const PdfEditor = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('Approved ✅');
  const [status, setStatus] = useState('');

  const handleApply = async () => {
    if (!file) return;
    setStatus('Adding text…');
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const page = pdf.getPages()[0];
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);
    page.drawText(text, { x: 50, y: page.getHeight() - 80, size: 24, font, color: rgb(0.9, 0.1, 0.1) });
    const updated = await pdf.save();
    downloadFile(updated, `edited-${file.name}`);
    setStatus('Text added to first page.');
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload PDF'}
        <input type="file" accept="application/pdf" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Annotation text"
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <button type="button" onClick={handleApply} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Add text to first page
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

export const PdfMerger = () => {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');

  const handleMerge = async () => {
    if (!files.length) return;
    setStatus('Merging PDFs…');
    const merged = await PDFDocument.create();
    for (const file of files) {
      // eslint-disable-next-line no-await-in-loop
      const bytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const copied = await merged.copyPages(pdf, pdf.getPageIndices());
      copied.forEach((page) => merged.addPage(page));
    }
    const result = await merged.save();
    downloadFile(result, 'merged.pdf');
    setStatus('Combined PDF ready!');
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept="application/pdf"
        multiple
        onChange={(event) => setFiles(Array.from(event.target.files || []))}
        className="w-full rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700"
      />
      <button type="button" onClick={handleMerge} disabled={!files.length} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Merge PDFs
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

export const PdfSplitter = () => {
  const [file, setFile] = useState(null);
  const [range, setRange] = useState('1-1');
  const [status, setStatus] = useState('');

  const handleSplit = async () => {
    if (!file) return;
    const [start, end] = range.split('-').map((num) => Number(num));
    setStatus('Splitting pages…');
    const bytes = await file.arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const output = await PDFDocument.create();
    const pages = await output.copyPages(pdf, pdf.getPageIndices().slice(start - 1, end));
    pages.forEach((page) => output.addPage(page));
    const result = await output.save();
    downloadFile(result, `split-${start}-${end}.pdf`);
    setStatus('Split complete!');
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload PDF'}
        <input type="file" accept="application/pdf" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <input
        value={range}
        onChange={(event) => setRange(event.target.value)}
        placeholder="Page range e.g. 1-3"
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <button type="button" onClick={handleSplit} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Split range
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

const renderPdfToCanvas = async (file) => {
  const bytes = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 1.5 });
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.height = viewport.height;
  canvas.width = viewport.width;
  await page.render({ canvasContext: context, viewport }).promise;
  return canvas;
};

export const PdfToImage = () => {
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');

  const handleConvert = async () => {
    if (!file) return;
    const canvas = await renderPdfToCanvas(file);
    setImageUrl(canvas.toDataURL('image/png'));
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload PDF'}
        <input type="file" accept="application/pdf" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <button type="button" onClick={handleConvert} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Convert first page
      </button>
      {imageUrl ? (
        <div className="space-y-2 text-center">
          <img src={imageUrl} alt="PDF preview" className="mx-auto rounded-3xl border border-slate-200 dark:border-slate-700" />
          <a href={imageUrl} download="page-1.png" className="text-sm font-semibold text-brand-600">
            Download PNG
          </a>
        </div>
      ) : null}
    </div>
  );
};

export const PdfToText = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');

  const handleExtract = async () => {
    if (!file) return;
    const bytes = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const page = await pdf.getPage(1);
    const content = await page.getTextContent();
    const output = content.items.map((item) => item.str).join(' ');
    setText(output);
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload PDF'}
        <input type="file" accept="application/pdf" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <button type="button" onClick={handleExtract} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Extract text (page 1)
      </button>
      <textarea
        value={text}
        readOnly
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

const deriveKey = async (password, salt) => {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 120000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
};

export const PdfPasswordManager = () => {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('lock');
  const [status, setStatus] = useState('');

  const handleProcess = async () => {
    if (!file || !password) return;
    setStatus('Processing…');
    const data = new Uint8Array(await file.arrayBuffer());
    if (mode === 'lock') {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password, salt);
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
      const payload = new Uint8Array([...salt, ...iv, ...new Uint8Array(encrypted)]);
      downloadFile(payload, `${file.name}.secure`, 'application/octet-stream');
      setStatus('Encrypted file downloaded (.secure).');
    } else {
      const salt = data.slice(0, 16);
      const iv = data.slice(16, 28);
      const content = data.slice(28);
      try {
        const key = await deriveKey(password, salt);
        const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, content);
        downloadFile(decrypted, file.name.replace('.secure', ''), 'application/pdf');
        setStatus('Password removed.');
      } catch (error) {
        setStatus('Invalid password or file.');
      }
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : mode === 'lock' ? 'Upload PDF' : 'Upload encrypted file'}
        <input type="file" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      </label>
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
      />
      <select
        value={mode}
        onChange={(event) => setMode(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
      >
        <option value="lock">Add password</option>
        <option value="unlock">Remove password</option>
      </select>
      <button type="button" onClick={handleProcess} disabled={!file || !password} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        {mode === 'lock' ? 'Encrypt PDF' : 'Decrypt PDF'}
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

