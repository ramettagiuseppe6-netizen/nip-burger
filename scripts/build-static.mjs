import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import ts from 'typescript';

const root = process.cwd();
const vendorDir = path.join(root, 'public', 'vendor');
fs.mkdirSync(vendorDir, { recursive: true });

// 1. Copy local UMD vendor scripts (eliminates CDN dependency & timeouts)
const copies = [
  ['node_modules/react/umd/react.production.min.js', 'react.production.min.js'],
  ['node_modules/react-dom/umd/react-dom.production.min.js', 'react-dom.production.min.js'],
  ['node_modules/canvas-confetti/dist/confetti.browser.js', 'confetti.browser.js'],
];

for (const [srcRel, dstName] of copies) {
  const src = path.join(root, srcRel);
  const dst = path.join(vendorDir, dstName);
  if (!fs.existsSync(src)) throw new Error(`Missing vendor file: ${src}`);
  fs.copyFileSync(src, dst);
}

// 2. Compile JSX from <script type="text/plain" id="app-source"> into public/app.compiled.js
const htmlPath = path.join(root, 'public', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const match = html.match(/<script type="text\/plain" id="app-source">([\s\S]*?)<\/script>/);
if (!match) throw new Error('Could not find <script type="text/plain" id="app-source"> in public/index.html');

const transpiled = ts.transpileModule(match[1], {
  reportDiagnostics: true,
  compilerOptions: {
    jsx: ts.JsxEmit.React,
    target: ts.ScriptTarget.ES2020,
    allowJs: true,
  },
});

const errors = (transpiled.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
if (errors.length > 0) {
  console.error('JSX Compilation errors:', errors.map(e => e.messageText));
  process.exit(1);
}

const outJsPath = path.join(root, 'public', 'app.compiled.js');
fs.writeFileSync(outJsPath, transpiled.outputText, 'utf8');

// 3. Build local Tailwind CSS into public/vendor/tailwind.css
const cssPath = path.join(vendorDir, 'tailwind.css');
const twBin = path.join(root, 'node_modules', '.bin', 'tailwindcss');
execFileSync(twBin, [
  '-c', path.join(root, 'scripts', 'tailwind-static.config.js'),
  '-i', path.join(root, 'scripts', 'tailwind-input.css'),
  '-o', cssPath,
  '--minify'
], { stdio: 'inherit' });

// 4. Cache-bust /app.compiled.js and /vendor/tailwind.css in public/index.html
const jsHash = crypto.createHash('sha256').update(transpiled.outputText).digest('hex').slice(0, 8);
const cssBytes = fs.readFileSync(cssPath);
const cssHash = crypto.createHash('sha256').update(cssBytes).digest('hex').slice(0, 8);

const updatedHtml = html
  .replace(/\/app\.compiled\.js(?:\?v=[a-f0-9]+)?/g, `/app.compiled.js?v=${jsHash}`)
  .replace(/\/vendor\/tailwind\.css(?:\?v=[a-f0-9]+)?/g, `/vendor/tailwind.css?v=${cssHash}`);

if (updatedHtml !== html) {
  fs.writeFileSync(htmlPath, updatedHtml, 'utf8');
}

console.log(`Static bundle built: app.compiled.js?v=${jsHash} (${Math.round(transpiled.outputText.length / 1024)} KB) + vendor scripts`);
