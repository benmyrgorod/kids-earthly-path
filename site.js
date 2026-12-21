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
