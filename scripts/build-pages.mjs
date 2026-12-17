import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scanAll } from './scan.mjs';

const ROOT_FILES = ['.nojekyll', 'index.html', 'print.html', '404.html'];
const STATIC_DIRS = ['assets', 'data', 'content', 'music', 'output'];
const SKIP_BASENAMES = new Set(['.DS_Store', 'Thumbs.db']);

function countAndCopy(src, dest) {
  const stats = fs.statSync(src);
  if (stats.isDirectory()) {
    let total = 0;
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      if (SKIP_BASENAMES.has(entry.name)) continue;
      total += countAndCopy(path.join(src, entry.name), path.join(dest, entry.name));
    }
    return total;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  return 1;
}

/**
 * Assemble a self-contained static publish directory for GitHub Pages (default: _site/).
 */
export function buildPages({
  rootDir = process.cwd(),
  outDir = path.join(rootDir, '_site'),
  runScan = true,
} = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedOut = path.resolve(outDir);

  if (runScan) {
    scanAll({ rootDir: resolvedRoot });
  }

  fs.rmSync(resolvedOut, { recursive: true, force: true });
  fs.mkdirSync(resolvedOut, { recursive: true });

  let copiedFiles = 0;
  for (const file of ROOT_FILES) {
    const srcPath = path.join(resolvedRoot, file);
    const destPath = path.join(resolvedOut, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, destPath);
      copiedFiles += 1;
    } else if (file === '.nojekyll') {
      fs.writeFileSync(destPath, '', 'utf8');
      copiedFiles += 1;
    }
  }

  for (const dir of STATIC_DIRS) {
    const srcDir = path.join(resolvedRoot, dir);
    if (fs.existsSync(srcDir)) {
      copiedFiles += countAndCopy(srcDir, path.join(resolvedOut, dir));
    }
  }

  // Copy runtime slide export assets used by print.html, excluding unreferenced source PDFs.
  const slideIndexSrc = path.join(resolvedRoot, 'slides', 'slide-export-index.json');
  if (fs.existsSync(slideIndexSrc)) {
    copiedFiles += countAndCopy(slideIndexSrc, path.join(resolvedOut, 'slides', 'slide-export-index.json'));
  }
  const slidePagesSrc = path.join(resolvedRoot, 'slides', '_pages');
  if (fs.existsSync(slidePagesSrc)) {
    copiedFiles += countAndCopy(slidePagesSrc, path.join(resolvedOut, 'slides', '_pages'));
  }

  // Verify manifest paths resolved inside the staged static site.
  const manifestPath = path.join(resolvedOut, 'data', 'content-manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Missing data/content-manifest.json in Pages build output.');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  let lessonCount = 0;
  for (const subject of manifest.subjects || []) {
    for (const chapter of subject.chapters || []) {
      for (const lesson of chapter.lessons || []) {
        lessonCount += 1;
        const target = path.join(resolvedOut, lesson.src);
        if (!fs.existsSync(target)) {
          throw new Error(`Missing staged lesson HTML: ${lesson.src}`);
        }
      }
    }
  }

  if (!fs.existsSync(path.join(resolvedOut, '.nojekyll'))) {
    throw new Error('Missing .nojekyll in Pages build output.');
  }

  return {
    outDir: resolvedOut,
    copiedFiles,
    lessonCount,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  let outArg = path.join(process.cwd(), '_site');
  const outIdx = args.indexOf('--out');
  if (outIdx !== -1 && args[outIdx + 1]) {
    outArg = path.resolve(args[outIdx + 1]);
  }
  const runScan = !args.includes('--skip-scan');
  const result = buildPages({ rootDir: process.cwd(), outDir: outArg, runScan });
  console.log(
    `[build:pages] ${result.copiedFiles} static files staged into ${path.relative(process.cwd(), result.outDir) || '_site'} (${result.lessonCount} lessons verified)`,
  );
}
