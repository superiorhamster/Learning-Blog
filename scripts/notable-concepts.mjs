import { knowledgeChapters } from './notable/knowledge.mjs';
import design from './notable/design.mjs';
import warehouse from './notable/warehouse.mjs';
import processing from './notable/processing.mjs';
import indexing from './notable/indexing.mjs';
import applications from './notable/applications.mjs';

export const notableChapters = [
  { number: '1', slug: 'database-design', dir: '01 - Database Design', file: '11-notable-concepts.html', title: 'Database Design', pages: design },
  { number: '2', slug: 'data-warehouse-data-management', dir: '02 - Data Warehouse & Data Management', file: '13-notable-concepts.html', title: 'Data Warehouse & Data Management', pages: warehouse },
  { number: '3', slug: 'modern-data-management-processing', dir: '03 - Modern Data Management & Processing', file: '12-notable-concepts.html', title: 'Modern Data Management & Processing', pages: processing },
  { number: '3.5', slug: 'indexing-query-performance', dir: '04 - Indexing & Query Performance', file: '14-notable-concepts.html', title: 'Indexing & Query Performance', pages: indexing },
  { number: '4', slug: 'other-research-issues', dir: '05 - Other Research Issues', file: '10-notable-concepts.html', title: 'Other Research Issues', pages: applications },
];

// Restore the knowledge reference before the related general methods.
// Knowledge cards remain independent of method data so updating either preserves both.
for (const chapter of notableChapters) {
  const pending = [...knowledgeChapters.find(c => c.number === chapter.number).cards];
  const groups = [];
  for (const methods of chapter.pages) {
    const lessons = new Set(methods.columns.flat().map(c => c.lesson));
    const extraSources = {
      'dw-architecture': 'modern-data-management-architectures',
      'pipeline-design': 'related-technologies',
      'modern-analysis': 'big-data-fundamentals-analytics',
    };
    for (const c of methods.columns.flat()) if (extraSources[c.id]) lessons.add(extraSources[c.id]);
    const reference = pending.filter(c => lessons.has(c.lesson));
    for (const c of reference) pending.splice(pending.indexOf(c), 1);
    if (reference.length) groups.push({ title: methods.title, kind: 'knowledge', columns: [reference] });
    groups.push({ ...methods, kind: 'method' });
  }
  // Some reference-only topics (such as tool roles) have their own source lesson.
  if (pending.length) groups.push({ title: 'Kiến thức bổ sung và bảng tra cứu', kind: 'knowledge', columns: [pending] });
  chapter.pages = groups;
}

// Long topics use one method per printed page at the agreed 50/50 width and 11px.
const singlePageTopics = {
  '1': ['Mô hình ER và EER'],
  '3': ['Thiết kế và lần theo MapReduce'],
  '3.5': ['Record, block và file', 'Chỉ mục một tầng', 'Nhóm records và nhiều tầng', 'Khóa ghép và kích thước nút cây', 'Không gian và băm', 'Bloom filter', 'Bitmap và lựa chọn kế hoạch'],
  '4': ['Cửa sổ và Lakehouse'],
};
const twoKnowledgeCards = {
  '1': ['Phủ tối tiểu và nhận diện dạng chuẩn'],
  '2': ['Lịch sử dimension'],
  '3': ['Ứng dụng và phân tích dữ liệu', 'Chọn đường truy cập dữ liệu'],
};
export function getNotablePages(chapter) {
  let start = 0;
  return chapter.pages.flatMap(({ title, columns, kind = 'method' }) => {
    const cards = columns.flat();
    if (!cards.length) throw new Error(`Sai phân trang Chương ${chapter.number}: ${title}`);
    const size = kind === 'knowledge' ? (twoKnowledgeCards[chapter.number]?.includes(title) ? 2 : 3) : singlePageTopics[chapter.number]?.includes(title) ? 1 : 2;
    const pages = [];
    for (let i = 0; i < cards.length; i += size) {
      const group = cards.slice(i, i + size);
      pages.push({ title, kind, start, cards: group });
      start += group.length;
    }
    return pages;
  });
}
