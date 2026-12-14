function normalizeVietnamese(str) {
  return String(str)
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function createSearchModal({ onSelectLesson }) {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('search-input');
  const resultsEl = document.getElementById('search-results');
  const openBtn = document.getElementById('search-open-btn');
  const closeBtn = document.getElementById('search-close-btn');

  let index = [];
  let currentMatches = [];
  let selectedIdx = 0;

  function buildIndex(manifest) {
    const items = [];
    for (const subject of manifest.subjects || []) {
      for (const chapter of subject.chapters || []) {
        for (const lesson of chapter.lessons || []) {
          const searchHaystack = normalizeVietnamese(
            `${subject.title} ${chapter.title} ${lesson.title}`,
          );
          items.push({
            lessonId: lesson.id,
            title: lesson.title,
            pathLabel: `${subject.title} › ${chapter.title}`,
            searchHaystack,
          });
        }
      }
    }
    index = items;
  }

  function renderResults() {
    const query = normalizeVietnamese(input.value.trim());
    const terms = query.split(/\s+/).filter(Boolean);

    currentMatches =
      terms.length === 0
        ? index.slice(0, 12)
        : index.filter((item) => terms.every((t) => item.searchHaystack.includes(t))).slice(0, 18);

    selectedIdx = Math.min(selectedIdx, Math.max(0, currentMatches.length - 1));
    resultsEl.innerHTML = '';

    if (currentMatches.length === 0) {
      const li = document.createElement('li');
      li.className = 'search-result-item';
      li.innerHTML = '<span class="search-result-path">Không tìm thấy bài học phù hợp.</span>';
      resultsEl.appendChild(li);
      return;
    }

    currentMatches.forEach((item, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `search-result-item${idx === selectedIdx ? ' is-selected' : ''}`;

      const title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = item.title;

      const pathSpan = document.createElement('span');
      pathSpan.className = 'search-result-path';
      pathSpan.textContent = item.pathLabel;

      btn.append(title, pathSpan);
      btn.addEventListener('click', () => {
        closeModal();
        onSelectLesson(item.lessonId);
      });

      li.appendChild(btn);
      resultsEl.appendChild(li);
    });
  }

  function openModal() {
    modal.hidden = false;
    input.value = '';
    selectedIdx = 0;
    renderResults();
    input.focus();
  }

  function closeModal() {
    modal.hidden = true;
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  input?.addEventListener('input', () => {
    selectedIdx = 0;
    renderResults();
  });

  input?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (currentMatches.length > 0) {
        selectedIdx = (selectedIdx + 1) % currentMatches.length;
        renderResults();
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (currentMatches.length > 0) {
        selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
        renderResults();
      }
    } else if (event.key === 'Enter' && currentMatches[selectedIdx]) {
      event.preventDefault();
      const chosen = currentMatches[selectedIdx];
      closeModal();
      onSelectLesson(chosen.lessonId);
    } else if (event.key === 'Escape') {
      closeModal();
    }
  });

  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (modal.hidden) openModal();
      else closeModal();
    }
  });

  return {
    updateManifest: buildIndex,
  };
}
