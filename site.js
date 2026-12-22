const buyButton = document.querySelector('#buy-button');
const buyDialog = document.querySelector('#buy-dialog');

buyButton.addEventListener('click', () => buyDialog.showModal());

buyDialog.addEventListener('click', event => {
  if (event.target !== buyDialog) return;
  const bounds = buyDialog.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right
    || event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) buyDialog.close();
});

const viewButton = document.querySelector('#view-button');
const readerDialog = document.querySelector('#reader-dialog');
let readerModule;

viewButton.addEventListener('click', () => {
  readerDialog.showModal();
  // Ask during the click gesture; browsers that decline still get a full-window reader.
  if (document.fullscreenEnabled) {
    document.querySelector('#reader-shell').requestFullscreen().catch(() => {});
  }
  readerModule ??= import('./reader.js').catch(error => {
    readerModule = null;
    throw error;
  });
  readerModule.then(reader => reader.openBook()).catch(() => {
    document.querySelector('#reader-status').textContent = 'The reader could not load. Please close it and try again, or use Open PDF below.';
    document.querySelector('#reader-stage').setAttribute('aria-busy', 'false');
  });
});

// Keep the close button available even if the reader module cannot load.
document.querySelector('#reader-close').addEventListener('click', () => readerDialog.close());
readerDialog.addEventListener('close', () => {
  if (document.fullscreenElement === document.querySelector('#reader-shell')) {
    document.exitFullscreen().catch(() => {});
  }
  viewButton.focus({ preventScroll: true });
});
