const dialog = document.querySelector('#reader-dialog');
const shell = document.querySelector('#reader-shell');
const stage = document.querySelector('#reader-stage');
const canvas = document.querySelector('#reader-canvas');
const message = document.querySelector('#reader-message');
const status = document.querySelector('#reader-status');
const retry = document.querySelector('#reader-retry');
const pageInput = document.querySelector('#reader-page');
const pageCount = document.querySelector('#reader-page-count');
const previous = document.querySelector('#reader-previous');
const next = document.querySelector('#reader-next');
const zoomOut = document.querySelector('#reader-zoom-out');
const zoomIn = document.querySelector('#reader-zoom-in');
const fit = document.querySelector('#reader-fit');
const fullscreen = document.querySelector('#reader-fullscreen');
const announcement = document.querySelector('#reader-announcement');
// These illustrations alternate sideways in the print PDF; turn them upright for reading.
const readingRotations = new Map([[8, 90], [9, 270], [10, 90], [11, 270], [12, 90], [13, 270]]);
let pdf;
let loading;
let pageNumber = 1;
let zoom = 1;
let renderTask;
let revision = 0;
let resizeFrame;

function updateControls() {
  previous.disabled = !pdf || pageNumber === 1;
  next.disabled = !pdf || pageNumber === pdf.numPages;
  pageInput.disabled = !pdf;
  pageInput.value = pageNumber;
  if (pdf) {
    pageInput.max = pdf.numPages;
    pageCount.textContent = `of ${pdf.numPages}`;
  }
  zoomOut.disabled = !pdf || zoom <= 0.75;
  zoomIn.disabled = !pdf || zoom >= 3;
  fit.disabled = !pdf;
}

function showError() {
  canvas.hidden = true;
  message.hidden = false;
  status.textContent = 'We couldn’t open this page. Please try again, or use Open PDF below.';
  retry.hidden = false;
  stage.setAttribute('aria-busy', 'false');
}

async function renderPage() {
  if (!pdf || !dialog.open) return;
  const currentRevision = ++revision;
  renderTask?.cancel();
  stage.setAttribute('aria-busy', 'true');
  retry.hidden = true;
  try {
    const page = await pdf.getPage(pageNumber);
    // A cancelled render must finish before the same canvas can be reused.
    if (renderTask) await renderTask.promise.catch(() => {});
    if (currentRevision !== revision || !dialog.open) return;
    const rotation = (page.rotate + (readingRotations.get(page.pageNumber) ?? 0)) % 360;
    const original = page.getViewport({ scale: 1, rotation });
    const style = getComputedStyle(stage);
    const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const scale = Math.min(width / original.width, height / original.height) * zoom;
    const viewport = page.getViewport({ scale, rotation });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(viewport.width * pixelRatio);
    canvas.height = Math.ceil(viewport.height * pixelRatio);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    canvas.setAttribute('aria-label', `Kids Earthly Path, page ${pageNumber} of ${pdf.numPages}`);
    canvas.hidden = false;
    message.hidden = true;
    renderTask = page.render({
      canvas,
      viewport,
      transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0],
    });
    await renderTask.promise;
    if (currentRevision !== revision || !dialog.open) return;
    stage.setAttribute('aria-busy', 'false');
    announcement.textContent = `Page ${pageNumber} of ${pdf.numPages}`;
  } catch (error) {
    if (currentRevision !== revision || !dialog.open || error.name === 'RenderingCancelledException') return;
    showError();
  }
}

export async function openBook() {
  if (!dialog.open) return;
  if (!pdf) {
    status.textContent = 'Opening your book…';
    message.hidden = false;
    retry.hidden = true;
    stage.setAttribute('aria-busy', 'true');
    loading ??= (async () => {
      const pdfjs = await import('./assets/pdfjs/pdf.min.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('./assets/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
      return pdfjs.getDocument({
        url: new URL('./assets/kids-earthly-path-reading.pdf', import.meta.url).href,
        standardFontDataUrl: new URL('./assets/pdfjs/standard_fonts/', import.meta.url).href,
      }).promise;
    })();
    try {
      pdf = await loading;
    } catch {
      loading = null;
      if (dialog.open) showError();
      return;
    }
  }
  updateControls();
  await renderPage();
}

function goToPage(value) {
  if (!pdf) return;
  const requested = Number(value);
  if (!Number.isInteger(requested)) {
    pageInput.value = pageNumber;
    return;
  }
  const destination = Math.max(1, Math.min(pdf.numPages, requested));
  pageInput.value = destination;
  if (destination === pageNumber) return;
  pageNumber = destination;
  stage.scrollTo(0, 0);
  updateControls();
  renderPage();
}

previous.addEventListener('click', () => goToPage(pageNumber - 1));
next.addEventListener('click', () => goToPage(pageNumber + 1));
pageInput.addEventListener('change', () => goToPage(pageInput.value));
pageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') goToPage(pageInput.value);
});
retry.addEventListener('click', () => {
  stage.focus();
  openBook();
});

function setZoom(value) {
  zoom = value;
  updateControls();
  renderPage();
}
zoomOut.addEventListener('click', () => setZoom(Math.max(0.75, zoom - 0.25)));
zoomIn.addEventListener('click', () => setZoom(Math.min(3, zoom + 0.25)));
fit.addEventListener('click', () => setZoom(1));

dialog.addEventListener('keydown', event => {
  if (event.target instanceof HTMLInputElement || event.altKey || event.ctrlKey || event.metaKey) return;
  const destinations = { ArrowLeft: pageNumber - 1, PageUp: pageNumber - 1, ArrowRight: pageNumber + 1, PageDown: pageNumber + 1, Home: 1, End: pdf?.numPages };
  if (!(event.key in destinations)) return;
  event.preventDefault();
  goToPage(destinations[event.key]);
});

function updateFullscreen() {
  const active = document.fullscreenElement === shell;
  const label = active ? 'Exit fullscreen' : 'Enter fullscreen';
  fullscreen.setAttribute('aria-label', label);
  fullscreen.title = label;
}
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement === shell) await document.exitFullscreen();
    else await shell.requestFullscreen();
  } catch {
    announcement.textContent = 'Fullscreen is unavailable. You can keep reading in this window.';
  }
});
document.addEventListener('fullscreenchange', updateFullscreen);
updateFullscreen();

new ResizeObserver(() => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => renderPage());
}).observe(stage);

dialog.addEventListener('close', () => {
  revision += 1;
  renderTask?.cancel();
  cancelAnimationFrame(resizeFrame);
});
