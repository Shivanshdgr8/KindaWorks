import { useEffect, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const canvasToBlobUrl = (canvas, type = 'image/png', quality = 0.9) =>
  new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(URL.createObjectURL(blob));
    }, type, quality);
  });

export const ImageToPdf = () => {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState('');

  const handleExport = async () => {
    if (!files.length) return;
    setStatus('Rendering PDF…');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    for (let i = 0; i < files.length; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      const img = await loadImage(files[i]);
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / img.width, pageHeight / img.height);
      const width = img.width * ratio;
      const height = img.height * ratio;
      const x = (pageWidth - width) / 2;
      const y = (pageHeight - height) / 2;
      if (i > 0) doc.addPage();
      const format = files[i].type.includes('png') ? 'PNG' : 'JPEG';
      doc.addImage(img, format, x, y, width, height);
    }
    doc.save('images.pdf');
    setStatus('All pages exported!');
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(event) => setFiles(Array.from(event.target.files || []))}
        className="w-full rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700"
      />
      <button
        type="button"
        onClick={handleExport}
        disabled={!files.length}
        className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        Export PDF
      </button>
      {status ? <p className="text-sm text-slate-500">{status}</p> : null}
    </div>
  );
};

export const ImageCompressor = () => {
  const [file, setFile] = useState(null);
  const [quality, setQuality] = useState(0.7);
  const [preview, setPreview] = useState('');

  const handleCompress = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const url = await canvasToBlobUrl(canvas, 'image/jpeg', quality);
    setPreview(url);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <label className="text-sm text-slate-500">Quality: {(quality * 100).toFixed(0)}%</label>
      <input type="range" min={0.2} max={0.95} step={0.05} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
      <button type="button" onClick={handleCompress} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Compress
      </button>
      {preview ? (
        <div className="space-y-2 text-center">
          <img src={preview} alt="Compressed preview" className="mx-auto rounded-3xl border border-slate-200 dark:border-slate-700" />
          <a href={preview} download="compressed.jpg" className="text-sm font-semibold text-brand-600">
            Download JPG
          </a>
        </div>
      ) : null}
    </div>
  );
};

export const ImageResizer = () => {
  const [file, setFile] = useState(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [preview, setPreview] = useState('');

  const handleResize = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(img, 0, 0, width, height);
    const url = await canvasToBlobUrl(canvas);
    setPreview(url);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <input type="number" value={width} onChange={(event) => setWidth(Number(event.target.value))} className="rounded-2xl border border-slate-200 px-3 py-2" />
        <input type="number" value={height} onChange={(event) => setHeight(Number(event.target.value))} className="rounded-2xl border border-slate-200 px-3 py-2" />
      </div>
      <button type="button" onClick={handleResize} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Resize
      </button>
      {preview ? (
        <div className="space-y-2 text-center">
          <img src={preview} alt="Resized preview" className="mx-auto rounded-3xl border border-slate-200 dark:border-slate-700" />
          <a href={preview} download="resized.png" className="text-sm font-semibold text-brand-600">
            Download PNG
          </a>
        </div>
      ) : null}
    </div>
  );
};

export const ImageCropper = () => {
  const [file, setFile] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 400, height: 300 });
  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!file) return;
    let active = true;
    loadImage(file).then((img) => {
      if (!active) return;
      setCrop({ x: 0, y: 0, width: img.width, height: img.height });
    });
    return () => {
      active = false;
    };
  }, [file]);

  const handleCrop = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
    const url = await canvasToBlobUrl(canvas);
    setPreview(url);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <div className="grid gap-3 sm:grid-cols-4">
        {['x', 'y', 'width', 'height'].map((key) => (
          <input
            key={key}
            type="number"
            value={crop[key]}
            onChange={(event) => setCrop({ ...crop, [key]: Number(event.target.value) })}
            className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"
            placeholder={key}
          />
        ))}
      </div>
      <button type="button" onClick={handleCrop} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Crop
      </button>
      {preview ? (
        <div className="text-center space-y-2">
          <img src={preview} alt="Cropped" className="mx-auto rounded-3xl border" />
          <a href={preview} download="cropped.png" className="text-sm font-semibold text-brand-600">
            Download crop
          </a>
        </div>
      ) : null}
    </div>
  );
};

export const ImageFormatConverter = () => {
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState('image/png');
  const [result, setResult] = useState('');

  const handleConvert = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext('2d').drawImage(img, 0, 0);
    const url = await canvasToBlobUrl(canvas, format, 0.9);
    setResult(url);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <select value={format} onChange={(event) => setFormat(event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-2">
        <option value="image/png">PNG</option>
        <option value="image/jpeg">JPG</option>
        <option value="image/webp">WEBP</option>
      </select>
      <button type="button" onClick={handleConvert} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Convert
      </button>
      {result ? (
        <a href={result} download={`converted.${format.split('/')[1]}`} className="text-sm font-semibold text-brand-600">
          Download converted image
        </a>
      ) : null}
    </div>
  );
};

export const ImageOcr = () => {
  const [file, setFile] = useState(null);
  const [text, setText] = useState('');
  const [working, setWorking] = useState(false);

  const handleOcr = async () => {
    if (!file) return;
    setWorking(true);
    const { createWorker } = await import('tesseract.js');
    const worker = await createWorker();
    await worker.load();
    await worker.loadLanguage('eng');
    await worker.initialize('eng');
    const { data } = await worker.recognize(file);
    setText(data.text);
    await worker.terminate();
    setWorking(false);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <button type="button" onClick={handleOcr} disabled={!file || working} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        {working ? 'Reading…' : 'Extract text'}
      </button>
      <textarea
        value={text}
        readOnly
        className="h-48 w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/60"
      />
    </div>
  );
};

export const GrayscaleConverter = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  const handleConvert = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
      const avg = (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2]) / 3;
      imageData.data[i] = avg;
      imageData.data[i + 1] = avg;
      imageData.data[i + 2] = avg;
    }
    ctx.putImageData(imageData, 0, 0);
    setPreview(canvas.toDataURL('image/png'));
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <button type="button" onClick={handleConvert} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Convert to grayscale
      </button>
      {preview ? <img src={preview} alt="Grayscale" className="rounded-3xl border" /> : null}
    </div>
  );
};

export const BackgroundRemover = () => {
  const [file, setFile] = useState(null);
  const [threshold, setThreshold] = useState(240);
  const [preview, setPreview] = useState('');

  const handleRemove = async () => {
    if (!file) return;
    const img = await loadImage(file);
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
      const [r, g, b] = [imageData.data[i], imageData.data[i + 1], imageData.data[i + 2]];
      if (r > threshold && g > threshold && b > threshold) {
        imageData.data[i + 3] = 0;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    setPreview(canvas.toDataURL('image/png'));
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} />
      <label className="text-sm text-slate-500">Threshold</label>
      <input type="range" min={180} max={255} value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
      <button type="button" onClick={handleRemove} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white">
        Remove background
      </button>
      {preview ? <img src={preview} alt="Transparent" className="rounded-3xl border" /> : null}
    </div>
  );
};

export const ColorPicker = () => {
  const [color, setColor] = useState('#3366ff');
  const [history, setHistory] = useState([color]);

  const handlePick = async () => {
    if (!window.EyeDropper) {
      alert('EyeDropper API is not supported in this browser.');
      return;
    }
    const eyeDropper = new window.EyeDropper();
    const result = await eyeDropper.open();
    setColor(result.sRGBHex);
    setHistory((prev) => [result.sRGBHex, ...prev.filter((hex) => hex !== result.sRGBHex)].slice(0, 6));
  };

  useEffect(() => {
    setHistory((prev) => [color, ...prev.filter((item) => item !== color)].slice(0, 6));
  }, [color]);

  return (
    <div className="space-y-4">
      <input type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-20 w-full rounded-3xl border border-slate-200" />
      <button type="button" onClick={handlePick} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
        Use screen eyedropper
      </button>
      <div className="grid grid-cols-3 gap-3">
        {history.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => navigator.clipboard.writeText(hex)}
            className="rounded-2xl border border-slate-200 p-3 text-center font-mono text-sm dark:border-slate-700"
          >
            <span className="mb-2 block h-8 w-full rounded-xl" style={{ backgroundColor: hex }} />
            {hex.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
};

