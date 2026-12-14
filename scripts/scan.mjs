import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const AUDIO_EXTENSIONS = new Set(['.mp3', '.opus', '.ogg', '.m4a', '.aac', '.webm', '.wav']);

const DEFAULT_GENRE_NAMES = new Map([
  ['lofi', 'Lofi'],
  ['jazz', 'Jazz'],
  ['yeu-thich', 'Nhạc yêu thích'],
  ['favorites', 'Nhạc yêu thích'],
]);

/**
 * Strip Vietnamese diacritics and convert to a URL-safe kebab-case slug.
 */
export function toSlug(input) {
  const normalized = String(input)
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'item';
}

/**
 * Deduplicate sibling slugs so URLs remain unique.
 */
function makeUniqueSlug(baseSlug, usedSlugs) {
  let candidate = baseSlug;
  let counter = 2;
  while (usedSlugs.has(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
  usedSlugs.add(candidate);
  return candidate;
}

/**
 * Extract optional numeric prefix (e.g., "01 - Title", "02. Title", "1_Title").
 */
export function parseNumericPrefix(rawName) {
  const match = rawName.match(/^(\d+)\s*[-._\s]\s*(.+)$/);
  if (!match) {
    return { order: null, cleanName: rawName.trim() };
  }
  return {
    order: Number.parseInt(match[1], 10),
    cleanName: match[2].trim(),
  };
}

function isIgnoredEntry(name) {
  return name.startsWith('.') || name.startsWith('_');
}

function readMetaJson(dirPath) {
  const metaPath = path.join(dirPath, '_meta.json');
  if (!fs.existsSync(metaPath)) return {};
  try {
    const raw = fs.readFileSync(metaPath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function decodeBasicEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html) {
  return decodeBasicEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

/**
 * Detect whether a filename (without prefix/ext) is an ASCII slug like "vong-doi-tien-trinh".
 */
function isAsciiSlug(name) {
  return /^[\x20-\x7E]+$/.test(name) && !/\s/.test(name) && /[-_]/.test(name);
}

/**
 * Read lesson metadata from an HTML file: <meta name="lesson-title">, <h1>, <title>, and order.
 */
function extractHtmlMeta(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const metaTitleMatch =
    html.match(/<meta\s+[^>]*name=["']lesson-title["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
    html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']lesson-title["'][^>]*>/i);
  const metaOrderMatch =
    html.match(/<meta\s+[^>]*name=["']lesson-order["'][^>]*content=["'](\d+)["'][^>]*>/i) ||
    html.match(/<meta\s+[^>]*content=["'](\d+)["'][^>]*name=["']lesson-order["'][^>]*>/i);

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

  return {
    metaTitle: metaTitleMatch ? decodeBasicEntities(metaTitleMatch[1].trim()) : null,
    metaOrder: metaOrderMatch ? Number.parseInt(metaOrderMatch[1], 10) : null,
    h1Title: h1Match ? stripTags(h1Match[1]) : null,
    docTitle: titleMatch ? stripTags(titleMatch[1]) : null,
  };
}

function resolveLessonTitle(cleanName, htmlMeta) {
  if (htmlMeta.metaTitle) return htmlMeta.metaTitle;
  const htmlHeading = htmlMeta.h1Title || htmlMeta.docTitle;
  if (isAsciiSlug(cleanName) && htmlHeading) {
    return htmlHeading;
  }
  return cleanName || htmlHeading || 'Untitled Lesson';
}

function compareEntries(a, b) {
  const aOrder = a._sortOrder ?? Number.POSITIVE_INFINITY;
  const bOrder = b._sortOrder ?? Number.POSITIVE_INFINITY;
  if (aOrder !== bOrder) return aOrder - bOrder;
  return a.title.localeCompare(b.title, 'vi', { numeric: true, sensitivity: 'base' });
}

function toPosixRelative(rootDir, targetPath) {
  const baseDir = path.dirname(rootDir);
  return path.relative(baseDir, targetPath).split(path.sep).join('/');
}

/**
 * Scan content/ directory into a 3-level hierarchy: subjects -> chapters -> lessons.
 */
export function scanContent(contentDir) {
  if (!fs.existsSync(contentDir)) {
    return { generatedAt: new Date().toISOString(), subjects: [] };
  }

  const usedSubjectSlugs = new Set();
  const subjectEntries = fs.readdirSync(contentDir, { withFileTypes: true });
  const subjects = [];

  for (const subjectDirent of subjectEntries) {
    if (!subjectDirent.isDirectory() || isIgnoredEntry(subjectDirent.name)) continue;

    const subjectPath = path.join(contentDir, subjectDirent.name);
    const subjectMeta = readMetaJson(subjectPath);
    const { order: prefixOrder, cleanName } = parseNumericPrefix(subjectDirent.name);
    const title = subjectMeta.title || cleanName;
    const subjectSlug = makeUniqueSlug(toSlug(cleanName), usedSubjectSlugs);

    const usedChapterSlugs = new Set();
    const chapterEntries = fs.readdirSync(subjectPath, { withFileTypes: true });
    const chapters = [];

    for (const chapterDirent of chapterEntries) {
      if (!chapterDirent.isDirectory() || isIgnoredEntry(chapterDirent.name)) continue;

      const chapterPath = path.join(subjectPath, chapterDirent.name);
      const chapterMeta = readMetaJson(chapterPath);
      const { order: chPrefixOrder, cleanName: chCleanName } = parseNumericPrefix(chapterDirent.name);
      const chTitle = chapterMeta.title || chCleanName;
      const chapterSlug = makeUniqueSlug(toSlug(chCleanName), usedChapterSlugs);

      const usedLessonSlugs = new Set();
      const lessonEntries = fs.readdirSync(chapterPath, { withFileTypes: true });
      const lessons = [];

      for (const lessonDirent of lessonEntries) {
        if (isIgnoredEntry(lessonDirent.name)) continue;

        let htmlPath = null;
        let rawLessonName = null;
        let lessonDirPath = chapterPath;

        if (lessonDirent.isFile() && /\.html?$/i.test(lessonDirent.name)) {
          htmlPath = path.join(chapterPath, lessonDirent.name);
          rawLessonName = lessonDirent.name.replace(/\.html?$/i, '');
        } else if (lessonDirent.isDirectory()) {
          const candidateIndex = path.join(chapterPath, lessonDirent.name, 'index.html');
          if (fs.existsSync(candidateIndex)) {
            htmlPath = candidateIndex;
            rawLessonName = lessonDirent.name;
            lessonDirPath = path.join(chapterPath, lessonDirent.name);
          }
        }

        if (!htmlPath) continue;

        const { order: lPrefixOrder, cleanName: lCleanName } = parseNumericPrefix(rawLessonName);
        const htmlMeta = extractHtmlMeta(htmlPath);
        const lessonTitle = resolveLessonTitle(lCleanName, htmlMeta);
        const lessonSlug = makeUniqueSlug(toSlug(lCleanName || lessonTitle), usedLessonSlugs);

        lessons.push({
          id: `${subjectSlug}/${chapterSlug}/${lessonSlug}`,
          slug: lessonSlug,
          title: lessonTitle,
          src: toPosixRelative(contentDir, htmlPath),
          dir: toPosixRelative(contentDir, lessonDirPath),
          _sortOrder: htmlMeta.metaOrder ?? lPrefixOrder,
        });
      }

      lessons.sort(compareEntries);
      const cleanLessons = lessons.map(({ _sortOrder, ...rest }) => rest);

      chapters.push({
        id: `${subjectSlug}/${chapterSlug}`,
        slug: chapterSlug,
        title: chTitle,
        description: chapterMeta.description || '',
        lessons: cleanLessons,
        _sortOrder: chapterMeta.order ?? chPrefixOrder,
      });
    }

    chapters.sort(compareEntries);
    const cleanChapters = chapters.map(({ _sortOrder, ...rest }) => rest);

    subjects.push({
      id: subjectSlug,
      slug: subjectSlug,
      title,
      icon: subjectMeta.icon || '',
      description: subjectMeta.description || '',
      chapters: cleanChapters,
      _sortOrder: subjectMeta.order ?? prefixOrder,
    });
  }

  subjects.sort(compareEntries);
  const cleanSubjects = subjects.map(({ _sortOrder, ...rest }) => rest);

  return {
    generatedAt: new Date().toISOString(),
    subjects: cleanSubjects,
  };
}

function formatGenreName(folderName) {
  const { cleanName } = parseNumericPrefix(folderName);
  const lowerSlug = toSlug(cleanName);
  if (DEFAULT_GENRE_NAMES.has(lowerSlug)) {
    return DEFAULT_GENRE_NAMES.get(lowerSlug);
  }
  if (/[^\x00-\x7F]/.test(cleanName)) {
    return cleanName;
  }
  return cleanName
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatTrackTitle(filename) {
  const stem = filename.replace(/\.[^.]+$/, '');
  const { cleanName } = parseNumericPrefix(stem);
  return cleanName.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim() || stem;
}

function collectAudioFiles(dirPath, results = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (isIgnoredEntry(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectAudioFiles(fullPath, results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (AUDIO_EXTENSIONS.has(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/**
 * Scan music/<genre>/ folders into a lightweight manifest for lazy audio streaming.
 */
export function scanMusic(musicDir) {
  if (!fs.existsSync(musicDir)) {
    return { generatedAt: new Date().toISOString(), genres: [], tracks: [] };
  }

  const usedGenreIds = new Set();
  const entries = fs.readdirSync(musicDir, { withFileTypes: true });
  const genres = [];
  const tracks = [];

  const genreFolders = entries
    .filter((entry) => entry.isDirectory() && !isIgnoredEntry(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true, sensitivity: 'base' }));

  for (const folder of genreFolders) {
    const genrePath = path.join(musicDir, folder.name);
    const { cleanName } = parseNumericPrefix(folder.name);
    const genreId = makeUniqueSlug(toSlug(cleanName), usedGenreIds);
    const genreName = formatGenreName(folder.name);

    const files = collectAudioFiles(genrePath).sort((a, b) =>
      path.basename(a).localeCompare(path.basename(b), 'vi', { numeric: true, sensitivity: 'base' }),
    );

    genres.push({
      id: genreId,
      name: genreName,
      folder: folder.name,
      count: files.length,
    });

    for (const filePath of files) {
      const stats = fs.statSync(filePath);
      const relSrc = toPosixRelative(musicDir, filePath);
      tracks.push({
        id: relSrc,
        title: formatTrackTitle(path.basename(filePath)),
        genreId,
        genreName,
        src: relSrc,
        sizeBytes: stats.size,
      });
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    genres,
    tracks,
  };
}

/**
 * Scan both content/ and music/ and write manifests into data/.
 */
export function scanAll({ rootDir = process.cwd() } = {}) {
  const contentDir = path.join(rootDir, 'content');
  const musicDir = path.join(rootDir, 'music');
  const dataDir = path.join(rootDir, 'data');

  fs.mkdirSync(dataDir, { recursive: true });

  const contentManifest = scanContent(contentDir);
  const musicManifest = scanMusic(musicDir);

  fs.writeFileSync(
    path.join(dataDir, 'content-manifest.json'),
    `${JSON.stringify(contentManifest, null, 2)}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(dataDir, 'music-manifest.json'),
    `${JSON.stringify(musicManifest, null, 2)}\n`,
    'utf8',
  );

  return { contentManifest, musicManifest };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { contentManifest, musicManifest } = scanAll({ rootDir: process.cwd() });
  const totalChapters = contentManifest.subjects.reduce((acc, s) => acc + s.chapters.length, 0);
  const totalLessons = contentManifest.subjects.reduce(
    (acc, s) => acc + s.chapters.reduce((cAcc, c) => cAcc + c.lessons.length, 0),
    0,
  );
  console.log(
    `[scan] ${contentManifest.subjects.length} subjects, ${totalChapters} chapters, ${totalLessons} lessons | ` +
      `${musicManifest.genres.length} music genres, ${musicManifest.tracks.length} tracks`,
  );
}
