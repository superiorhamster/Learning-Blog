/** Select every lesson in manifest order, preserving its chapter for the notebook contents. */
export function selectExportLessons(manifest, scope, id) {
  for (const subject of manifest.subjects || []) {
    if (scope === 'subject' && subject.id === id) return { title: subject.title, lessons: (subject.chapters || []).flatMap(chapter => (chapter.lessons || []).map(lesson => ({ lesson, chapter }))) };
    for (const chapter of subject.chapters || []) {
      if (scope === 'chapter' && chapter.id === id) return { title: chapter.title, lessons: (chapter.lessons || []).map(lesson => ({ lesson, chapter })) };
      for (const lesson of chapter.lessons || []) {
        if (scope === 'lesson' && lesson.id === id) return { title: lesson.title, lessons: [{ lesson, chapter }] };
      }
    }
  }
  throw new Error('Không tìm thấy nội dung cần xuất.');
}
