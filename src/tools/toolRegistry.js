import { lazy } from 'react';

const fromImage = (exportName) =>
  lazy(() => import('./imageTools.jsx').then((module) => ({ default: module[exportName] })));
const fromPdf = (exportName) =>
  lazy(() => import('./pdfTools.jsx').then((module) => ({ default: module[exportName] })));
const fromConverter = (exportName) =>
  lazy(() => import('./converterTools.jsx').then((module) => ({ default: module[exportName] })));
const fromCalculator = (exportName) =>
  lazy(() => import('./calculatorTools.jsx').then((module) => ({ default: module[exportName] })));
const fromText = (exportName) =>
  lazy(() => import('./textTools.jsx').then((module) => ({ default: module[exportName] })));
const fromDeveloper = (exportName) =>
  lazy(() => import('./developerTools.jsx').then((module) => ({ default: module[exportName] })));
const fromUtility = (exportName) =>
  lazy(() => import('./utilityTools.jsx').then((module) => ({ default: module[exportName] })));

export const toolRegistry = {
  // Image tools
  'image-to-pdf': fromImage('ImageToPdf'),
  'image-compressor': fromImage('ImageCompressor'),
  'image-resizer': fromImage('ImageResizer'),
  'image-cropper': fromImage('ImageCropper'),
  'image-format-converter': fromImage('ImageFormatConverter'),
  'image-ocr': fromImage('ImageOcr'),
  'grayscale-converter': fromImage('GrayscaleConverter'),
  'background-remover': fromImage('BackgroundRemover'),
  'color-picker': fromImage('ColorPicker'),

  // PDF tools
  'pdf-viewer': fromPdf('PdfViewer'),
  'pdf-compressor': fromPdf('PdfCompressor'),
  'pdf-editor': fromPdf('PdfEditor'),
  'pdf-merger': fromPdf('PdfMerger'),
  'pdf-splitter': fromPdf('PdfSplitter'),
  'pdf-to-image': fromPdf('PdfToImage'),
  'pdf-to-text': fromPdf('PdfToText'),
  'pdf-password': fromPdf('PdfPasswordManager'),

  // Converters
  'video-to-mp3': fromConverter('VideoToMp3'),
  'audio-to-mp3': fromConverter('AudioToMp3'),
  'mp4-to-gif': fromConverter('Mp4ToGif'),
  'zip-manager': fromConverter('ZipManager'),
  'csv-to-excel': fromConverter('CsvToExcel'),
  'excel-to-csv': fromConverter('ExcelToCsv'),
  'code-formatter': fromConverter('CodeFormatter'),

  // Calculators
  'standard-calculator': fromCalculator('StandardCalculator'),
  'scientific-calculator': fromCalculator('ScientificCalculator'),
  'age-calculator': fromCalculator('AgeCalculator'),
  'bmi-calculator': fromCalculator('BmiCalculator'),
  'loan-calculator': fromCalculator('LoanCalculator'),
  'gst-calculator': fromCalculator('GstCalculator'),
  'discount-calculator': fromCalculator('DiscountCalculator'),
  'percentage-calculator': fromCalculator('PercentageCalculator'),

  // Text tools
  'word-counter': fromText('WordCounter'),
  'character-counter': fromText('CharacterCounter'),
  'case-converter': fromText('CaseConverter'),
  'remove-duplicate-lines': fromText('RemoveDuplicateLines'),
  'remove-extra-spaces': fromText('RemoveExtraSpaces'),
  'encrypt-decrypt-text': fromText('EncryptDecryptText'),
  'lorem-ipsum-generator': fromText('LoremIpsumGenerator'),
  'slug-generator': fromText('SlugGenerator'),

  // Developer tools
  'qr-code-generator': fromDeveloper('QrCodeGenerator'),
  'barcode-generator': fromDeveloper('BarcodeGenerator'),
  'base64-tool': fromDeveloper('Base64Tool'),
  'uuid-generator': fromDeveloper('UuidGenerator'),
  'json-formatter': fromDeveloper('JsonFormatter'),
  'code-minifier': fromDeveloper('CodeMinifier'),
  'color-palette-generator': fromDeveloper('ColorPaletteGenerator'),
  'regex-tester': fromDeveloper('RegexTester'),

  // Utility tools
  'todo-app': fromUtility('TodoApp'),
  'notes-app': fromUtility('NotesApp'),
  'stopwatch': fromUtility('Stopwatch'),
  'timer': fromUtility('TimerTool'),
  'unit-converter': fromUtility('UnitConverter'),
  'password-generator': fromUtility('PasswordGenerator'),
  'random-number-generator': fromUtility('RandomNumberGenerator'),
  'ip-finder': fromUtility('IpFinder'),
  'user-agent-detector': fromUtility('UserAgentDetector'),
};

