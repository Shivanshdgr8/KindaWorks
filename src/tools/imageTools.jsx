import { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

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

const centerAspectCrop = (mediaWidth, mediaHeight, aspect) => {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
};

export const ImageToPdf = () => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState('');

  const handleFilesChange = (event) => {
    const selected = Array.from(event.target.files || []);
    setFiles(selected);
    const loadPreviews = async () => {
      const urls = [];
      for (const f of selected) {
        try {
          const img = await loadImage(f);
          urls.push(img.src);
        } catch {
          // ignore
        }
      }
      setPreviews(urls);
    };
    if (selected.length) loadPreviews();
    else setPreviews([]);
  };

  const handleExport = async () => {
    if (!files.length) return;
    setStatus('Rendering PDF…');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    for (let i = 0; i < files.length; i += 1) {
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
        onChange={handleFilesChange}
        className="w-full rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700"
      />
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((src, idx) => (
            <img key={idx} src={src} alt={`Page ${idx + 1}`} className="h-20 w-20 rounded-lg object-cover border border-slate-200" />
          ))}
        </div>
      )}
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
  const [originalPreview, setOriginalPreview] = useState('');

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      loadImage(selected).then(img => setOriginalPreview(img.src));
    } else {
      setOriginalPreview('');
    }
  };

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
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {originalPreview && (
        <div className="mt-2 text-center">
          <p className="text-xs text-slate-500 mb-1">Original</p>
          <img src={originalPreview} alt="Original" className="mx-auto h-32 rounded-lg object-contain border border-slate-200" />
        </div>
      )}
      <label className="text-sm text-slate-500">Quality: {(quality * 100).toFixed(0)}%</label>
      <input type="range" min={0.2} max={0.95} step={0.05} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
      <button type="button" onClick={handleCompress} disabled={!file} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-40">
        Compress
      </button>
      {preview ? (
        <div className="space-y-2 text-center">
          <p className="text-xs text-slate-500 mb-1">Compressed Result</p>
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
  const [originalPreview, setOriginalPreview] = useState('');

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      loadImage(selected).then(img => {
        setOriginalPreview(img.src);
        setWidth(img.width);
        setHeight(img.height);
      });
    } else {
      setOriginalPreview('');
    }
  };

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
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {originalPreview && (
        <img src={originalPreview} alt="Original" className="h-32 rounded-lg object-contain border border-slate-200 border-dashed" />
      )}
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
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState();
  const [preview, setPreview] = useState('');
  const imgRef = useRef(null);

  const onSelectFile = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, 16 / 9));
  };

  const handleCrop = async () => {
    if (!completedCrop || !imgRef.current) return;

    const image = imgRef.current;
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
    );

    const blobUrl = await canvasToBlobUrl(canvas);
    setPreview(blobUrl);
  };

  return (
    <div className="space-y-4">
      <input type="file" accept="image/*" onChange={onSelectFile} />

      {Boolean(imgSrc) && (
        <div className="border border-dashed border-slate-200 p-4 rounded-3xl bg-slate-50 dark:bg-slate-900/50 dark:border-slate-700">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            className="max-h-[60vh] object-contain"
          >
            <img
              ref={imgRef}
              alt="Crop me"
              src={imgSrc}
              onLoad={onImageLoad}
              className="max-w-full rounded-lg"
            />
          </ReactCrop>
        </div>
      )}

      <button type="button" onClick={handleCrop} disabled={!completedCrop} className="rounded-full bg-brand-600 px-6 py-2 text-sm font-semibold text-white disabled:opacity-50">
        Crop Image
      </button>

      {preview ? (
        <div className="text-center space-y-2">
          <p className="text-sm text-slate-500 font-medium">Result</p>
          <img src={preview} alt="Cropped" className="mx-auto rounded-3xl border border-slate-200 shadow-sm" />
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
  const [originalPreview, setOriginalPreview] = useState('');

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      loadImage(selected).then(img => setOriginalPreview(img.src));
    } else {
      setOriginalPreview('');
    }
  };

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
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {originalPreview && (
        <img src={originalPreview} alt="Original" className="h-40 rounded-lg object-contain border border-slate-200" />
      )}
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
  const [originalPreview, setOriginalPreview] = useState('');

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      loadImage(selected).then(img => setOriginalPreview(img.src));
    } else {
      setOriginalPreview('');
    }
  };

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
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {originalPreview && (
        <img src={originalPreview} alt="Original" className="h-40 rounded-lg object-contain border border-slate-200" />
      )}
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

export const BackgroundRemover = () => {
  const [file, setFile] = useState(null);
  const [threshold, setThreshold] = useState(240);
  const [preview, setPreview] = useState('');
  const [originalPreview, setOriginalPreview] = useState('');

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      loadImage(selected).then(img => setOriginalPreview(img.src));
    } else {
      setOriginalPreview('');
    }
  };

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
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {originalPreview && (
        <img src={originalPreview} alt="Original" className="h-40 rounded-lg object-contain border border-slate-200" />
      )}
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

  const updateColor = (newColor) => {
    setColor(newColor);
    setHistory((prev) => [newColor, ...prev.filter((item) => item !== newColor)].slice(0, 6));
  };

  const handlePick = async () => {
    if (!window.EyeDropper) {
      alert('EyeDropper API is not supported in this browser.');
      return;
    }
    const eyeDropper = new window.EyeDropper();
    const result = await eyeDropper.open();
    updateColor(result.sRGBHex);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      {/* Color Wheel (Interactive) */}
      <div className="relative group">
        <div
          className="h-64 w-64 rounded-full shadow-xl ring-8 ring-white dark:ring-slate-800 cursor-pointer transition-transform hover:scale-105 active:scale-95"
          style={{
            // Using a simple conic gradient for the full wheel effect without the central hole
            background: 'conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red)',
          }}
        >
          {/* Invisible giant input to allow clicking anywhere on the wheel */}
          <input
            type="color"
            value={color}
            onChange={(e) => updateColor(e.target.value)}
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer rounded-full"
          />
        </div>
      </div>

      {/* Selected Color & Hex Display - Positioned correctly below the wheel */}
      <div className="flex items-center gap-5 bg-white dark:bg-slate-900 p-3 pr-8 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800">
        <div
          className="h-14 w-14 rounded-full shadow-inner ring-1 ring-black/5"
          style={{ backgroundColor: color }}
        />
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Selected</span>
          <span className="font-mono text-xl font-bold text-slate-700 dark:text-slate-200 tracking-wide">
            {color.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 w-full max-w-md mt-2">
        <button
          type="button"
          onClick={handlePick}
          className="flex items-center gap-3 rounded-full bg-slate-900 px-8 py-4 text-base font-bold text-white shadow-xl shadow-slate-900/20 transition hover:-translate-y-1 hover:shadow-2xl dark:bg-white dark:text-slate-900"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 22 1-1h3l9-9" /><path d="M13 6 8 11" /><path d="l11-4-3-3-4 11 11 4Z" /></svg>
          Pick from Screen
        </button>
        <p className="text-sm text-slate-500 text-center max-w-xs">
          Tap the wheel to tweak, or use the button to grab any color from your screen.
        </p>
      </div>



      <div className="w-full max-w-lg space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">Palette History</p>
        <div className="flex flex-wrap justify-center gap-3">
          {history.map((hex, i) => (
            <button
              key={`${hex}-${i}`}
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(hex);
                updateColor(hex);
              }}
              className="group relative h-10 w-10 rounded-full border border-slate-200 shadow-sm transition hover:scale-110 hover:z-10 focus:ring-2 focus:ring-brand-400 dark:border-slate-700"
              style={{ backgroundColor: hex }}
            >
              <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                {hex.toUpperCase()}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

