// A row reference stays in its own window. Never treat an imported title
// or ID as authority to move a local item. SimplyFlow owns the gesture.
export function localDrag(root) {
  let source;
  function reset() {
    source = undefined;
  }
  // The browser cancels the mouse pointer as it starts a native drag.
  // Only the touch grip finishes its drag through pointer events.
  root.addEventListener('dragend', reset);
  for (const type of ['pointercancel', 'lostpointercapture']) {
    root.addEventListener(type, event => {
      if (event.pointerType === 'touch') reset();
    });
  }
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') reset();
  });
  return {
    start(item) { source = item; },
    active() { return Boolean(source); },
    current() { return source; },
    take() {
      const item = source;
      reset();
      return item;
    }
  };
}
