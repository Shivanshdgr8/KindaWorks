import { useState } from 'react';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import prettier from 'prettier/standalone';
import babelParser from 'prettier/parser-babel';
import htmlParser from 'prettier/parser-html';
import postcssParser from 'prettier/parser-postcss';
import xmlPlugin from '@prettier/plugin-xml';

let ffmpegInstance;
let fetchFileFn;

const loadFfmpeg = async () => {
  if (!ffmpegInstance) {
    const { createFFmpeg, fetchFile } = await import('@ffmpeg/ffmpeg');
    ffmpegInstance = createFFmpeg({ log: false });
    fetchFileFn = fetchFile;
    await ffmpegInstance.load();
  }
  return { ffmpeg: ffmpegInstance, fetchFile: fetchFileFn };
};

const downloadBlob = (buffer, filename, mime) => {
  const blob = new Blob([buffer], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const FfmpegTool = ({ label, commandBuilder, outputName }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState('');
  const [working, setWorking] = useState(false);

  const handleConvert = async () => {
    if (!selectedFile) return;
    setWorking(true);
    setStatus('Loading FFmpeg (first run may take ~10s)…');
    try {
    const { ffmpeg, fetchFile } = await loadFfmpeg();
      setStatus('Processing media…');
      ffmpeg.FS('writeFile', 'input', await fetchFile(selectedFile));
      const { args, extension, mime } = commandBuilder(selectedFile);
      await ffmpeg.run(...args);
      const data = ffmpeg.FS('readFile', `output.${extension}`);
      downloadBlob(data.buffer, `${outputName}.${extension}`, mime);
      ffmpeg.FS('unlink', 'input');
      ffmpeg.FS('unlink', `output.${extension}`);
      setStatus('Done! Download should start automatically.');
    } catch (error) {
      setStatus('Unable to convert file. Please try another input.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {selectedFile ? selectedFile.name : `Upload ${label}`}
        <input type="file" onChange={(event) => setSelectedFile(event.target.files?.[0] || null)} className="hidden" />
      </label>
      <button
        type="button"
        disabled={!selectedFile || working}
        onClick={handleConvert}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        {working ? 'Converting…' : 'Convert'}
      </button>
      {status ? <p className="text-sm text-slate-500 dark:text-slate-300">{status}</p> : null}
    </div>
  );
};

export const VideoToMp3 = () => (
  <FfmpegTool
    label="video"
    outputName="audio"
    commandBuilder={() => ({
      args: ['-i', 'input', '-q:a', '0', '-map', 'a', 'output.mp3'],
      extension: 'mp3',
      mime: 'audio/mpeg',
    })}
  />
);

export const AudioToMp3 = () => (
  <FfmpegTool
    label="audio"
    outputName="audio"
    commandBuilder={() => ({
      args: ['-i', 'input', '-codec:a', 'libmp3lame', '-qscale:a', '2', 'output.mp3'],
      extension: 'mp3',
      mime: 'audio/mpeg',
    })}
  />
);

export const Mp4ToGif = () => (
  <FfmpegTool
    label="MP4 clip"
    outputName="clip"
    commandBuilder={() => ({
      args: ['-i', 'input', '-vf', 'fps=12,scale=480:-1:flags=lanczos', '-loop', '0', 'output.gif'],
      extension: 'gif',
      mime: 'image/gif',
    })}
  />
);

export const ZipManager = () => {
  const [file, setFile] = useState(null);
  const [level, setLevel] = useState(5);
  const [status, setStatus] = useState('');

  const handleRepack = async () => {
    if (!file) return;
    setStatus('Reading ZIP contents…');
    const zip = await JSZip.loadAsync(file);
    const newZip = new JSZip();
    await Promise.all(
      Object.keys(zip.files).map(async (key) => {
        const entry = zip.files[key];
        if (entry.dir) return;
        const content = await entry.async('arraybuffer');
        newZip.file(key, content);
      }),
    );
    setStatus('Compressing…');
    const buffer = await newZip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level } });
    downloadBlob(buffer, `optimized-${file.name}`, 'application/zip');
    setStatus('Done! Downloading new ZIP.');
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload ZIP'}
        <input type="file" accept=".zip" onChange={(event) => setFile(event.target.files?.[0] || null)} className="hidden" />
      </label>
      <div>
        <label className="text-sm text-slate-500">Compression level: {level}</label>
        <input type="range" min={1} max={9} value={level} onChange={(event) => setLevel(Number(event.target.value))} className="w-full" />
      </div>
      <button
        type="button"
        onClick={handleRepack}
        disabled={!file}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        Repack ZIP
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

export const CsvToExcel = () => {
  const [csv, setCsv] = useState('');

  const handleExport = () => {
    if (!csv.trim()) return;
    const rows = csv.split('\n').map((row) => row.split(','));
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const buffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    downloadBlob(buffer, 'data.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };

  return (
    <div className="space-y-4">
      <textarea
        value={csv}
        onChange={(event) => setCsv(event.target.value)}
        placeholder="Paste CSV content…"
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <button type="button" onClick={handleExport} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Download Excel
      </button>
    </div>
  );
};

export const ExcelToCsv = () => {
  const [file, setFile] = useState(null);
  const [output, setOutput] = useState('');

  const handleConvert = async () => {
    if (!file) return;
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheetName = workbook.SheetNames[0];
    const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
    setOutput(csv);
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col gap-2 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
        {file ? file.name : 'Upload XLSX'}
        <input type="file" accept=".xlsx,.xls" onChange={(event) => setFile(event.target.files?.[0] || null)} className="hidden" />
      </label>
      <button
        type="button"
        onClick={handleConvert}
        disabled={!file}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        Convert
      </button>
      <textarea
        readOnly
        value={output}
        className="h-48 w-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

export const CodeFormatter = () => {
  const [language, setLanguage] = useState('html');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleFormat = () => {
    try {
      const config = {
        html: { parser: 'html', plugins: [htmlParser] },
        css: { parser: 'css', plugins: [postcssParser] },
        js: { parser: 'babel', plugins: [babelParser] },
        json: { parser: 'json', plugins: [babelParser] },
        xml: { parser: 'xml', plugins: [xmlPlugin] },
      }[language];
      setOutput(prettier.format(input, config));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-4">
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
      >
        {['html', 'css', 'js', 'json', 'xml'].map((lang) => (
          <option key={lang} value={lang}>
            {lang.toUpperCase()}
          </option>
        ))}
      </select>
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        placeholder="Paste your code…"
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
      <button
        type="button"
        onClick={handleFormat}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white"
      >
        Format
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

