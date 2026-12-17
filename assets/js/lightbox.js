let scale = 1;
let offsetX = 0;
let offsetY = 0;
let dragging = false;
let dragStartX = 0;
let dragStartY = 0;

const overlay = document.getElementById('lightbox-overlay');
const stage = document.getElementById('lightbox-stage');
const content = document.getElementById('lightbox-content');
const captionEl = document.getElementById('lightbox-caption');
const zoomResetBtn = document.getElementById('lb-zoom-reset');

function applyTransform() {
  content.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  zoomResetBtn.textContent = `${Math.round(scale * 100)}%`;
}

function resetView() {
  scale = 1;
  offsetX = 0;
  offsetY = 0;
  applyTransform();
}

export function openLightbox(node, caption = 'Xem phóng to') {
  if (!node) return;
  content.innerHTML = '';

  const clone = node.cloneNode(true);
  content.dataset.diagramTheme = clone.dataset.diagramTheme === 'auto' ? 'auto' : 'fixed';
  if (clone.tagName === 'SVG' || clone.tagName === 'svg') {
    clone.removeAttribute('width');
    clone.removeAttribute('height');
    clone.style.width = 'min(82vw, 960px)';
    clone.style.height = 'auto';
  } else if (clone.tagName === 'IMG') {
    clone.loading = 'eager';
    if (clone.src && clone.src.toLowerCase().includes('.svg')) {
      clone.style.width = 'min(82vw, 920px)';
      clone.style.height = 'auto';
    }
  }
  content.appendChild(clone);

  captionEl.textContent = caption;
  resetView();
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
}

export function closeLightbox() {
  if (overlay.hidden) return;
  overlay.hidden = true;
  content.innerHTML = '';
  delete content.dataset.diagramTheme;
  document.body.style.overflow = '';
}

export function initLightbox() {
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  document.getElementById('lb-zoom-in')?.addEventListener('click', () => {
    scale = Math.min(4, +(scale + 0.25).toFixed(2));
    applyTransform();
  });
  document.getElementById('lb-zoom-out')?.addEventListener('click', () => {
    scale = Math.max(0.4, +(scale - 0.25).toFixed(2));
    applyTransform();
  });
  zoomResetBtn?.addEventListener('click', resetView);

  stage?.addEventListener('wheel', (event) => {
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.15 : -0.15;
    scale = Math.min(4, Math.max(0.4, +(scale + delta).toFixed(2)));
    applyTransform();
  }, { passive: false });

  stage?.addEventListener('mousedown', (event) => {
    if (event.target === stage) {
      closeLightbox();
      return;
    }
    dragging = true;
    dragStartX = event.clientX - offsetX;
    dragStartY = event.clientY - offsetY;
    stage.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (event) => {
    if (!dragging) return;
    offsetX = event.clientX - dragStartX;
    offsetY = event.clientY - dragStartY;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    stage?.classList.remove('is-dragging');
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !overlay.hidden) {
      closeLightbox();
    }
  });
}
