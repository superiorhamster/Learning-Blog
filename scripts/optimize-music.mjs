import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { scanAll } from './scan.mjs';

const args = process.argv.slice(2);
const applyMode = args.includes('--apply');
const formatArg = args.find((a) => a.startsWith('--format='));
const minMbArg = args.find((a) => a.startsWith('--min-mb='));

const targetFormat = formatArg ? formatArg.split('=')[1].toLowerCase() : 'mp3';
const minBytes = (minMbArg ? Number.parseFloat(minMbArg.split('=')[1]) : 5) * 1024 * 1024;
const musicDir = path.join(process.cwd(), 'music');

if (!['mp3', 'opus'].includes(targetFormat)) {
  console.error('Định dạng không hỗ trợ. Dùng --format=mp3 hoặc --format=opus');
  process.exit(1);
}

const ffmpegCheck = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (ffmpegCheck.error || ffmpegCheck.status !== 0) {
  console.log('Không tìm thấy `ffmpeg` trên hệ thống.');
  console.log('Cài đặt ffmpeg để dùng lệnh nén nhạc tối ưu tốc độ:');
  console.log('  - Ubuntu/Debian: sudo apt update && sudo apt install -y ffmpeg');
  console.log('  - macOS:         brew install ffmpeg');
  console.log('  - Windows:       winget install Gyan.FFmpeg');
  process.exit(0);
}

function walkAudioFiles(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAudioFiles(fullPath, list);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (['.wav', '.flac', '.mp3', '.m4a', '.aac', '.ogg', '.opus'].includes(ext)) {
        list.push(fullPath);
      }
    }
  }
  return list;
}

const files = walkAudioFiles(musicDir);
const candidates = files.filter((file) => {
  const ext = path.extname(file).toLowerCase();
  const size = fs.statSync(file).size;
  return ext === '.wav' || ext === '.flac' || size >= minBytes;
});

if (candidates.length === 0) {
  console.log('Không có file nhạc nặng nào cần tối ưu trong thư mục music/.');
  process.exit(0);
}

console.log(
  `Tìm thấy ${candidates.length} file có thể nén sang .${targetFormat} ` +
    `(${applyMode ? 'APPLY MODE' : 'DRY-RUN — thêm --apply để thực thi'}):`,
);

for (const file of candidates) {
  const rel = path.relative(process.cwd(), file);
  const sizeMb = (fs.statSync(file).size / (1024 * 1024)).toFixed(2);
  const outPath = file.replace(/\.[^.]+$/, `.opt.${targetFormat}`);

  if (!applyMode) {
    console.log(`  • ${rel} (${sizeMb} MB) -> .${targetFormat}`);
    continue;
  }

  const ffmpegArgs =
    targetFormat === 'opus'
      ? ['-y', '-i', file, '-vn', '-c:a', 'libopus', '-b:a', '96k', outPath]
      : ['-y', '-i', file, '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', '-movflags', '+faststart', outPath];

  const result = spawnSync('ffmpeg', ffmpegArgs, { stdio: 'pipe', encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(`  ✗ Lỗi nén ${rel}: ${result.stderr.split('\n').slice(-2).join(' ')}`);
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    continue;
  }

  const newSize = fs.statSync(outPath).size;
  const oldSize = fs.statSync(file).size;
  const finalPath = file.replace(/\.[^.]+$/, `.${targetFormat}`);

  if (newSize < oldSize) {
    fs.unlinkSync(file);
    fs.renameSync(outPath, finalPath);
    console.log(
      `  ✓ ${rel}: ${(oldSize / 1048576).toFixed(2)} MB -> ${(newSize / 1048576).toFixed(2)} MB`,
    );
  } else {
    fs.unlinkSync(outPath);
    console.log(`  - Giữ nguyên ${rel} (file nén không nhỏ hơn bản gốc)`);
  }
}

if (applyMode) {
  scanAll({ rootDir: process.cwd() });
  console.log('Đã cập nhật lại data/music-manifest.json.');
}
