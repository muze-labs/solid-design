// Example pages only: sharing is one shared dialog that any app opens, as
// Solid Workbench's sharing capability is: the app gives the address, Share
// (share.html) does the rest. A button with data-share="<address>" opens it;
// so does SolidShareDialog.open(address). The frame loads that item each time.
(() => {
  const dialog = document.getElementById('share-dialog');
  const frame = dialog?.querySelector('.solid-view-frame');
  if (!frame) return;
  function open(address) {
    frame.setAttribute('src', `share.html?dialog&resource=${encodeURIComponent(address)}`);
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-share]');
    if (!button) return;
    button.closest('[popover]')?.hidePopover();
    open(button.dataset.share);
  });
  // Escape inside the frame doesn't reach this dialog: Share asks to close.
  addEventListener('message', event => {
    if (event.origin === location.origin && event.source === frame.contentWindow && event.data?.type === 'solid-share' && event.data.action === 'close') {
      SolidWorkbenchDesign.closeDialog(dialog);
    }
  });
  window.SolidShareDialog = { open };
})();
