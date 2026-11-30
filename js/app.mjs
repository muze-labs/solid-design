// The corner's width, for what sits beside it rather than below it, such as
// a detail's title at the top of the screen (docs/list-detail.md). Without
// this, the stylesheet leaves room for the longest name the corner can show.
export function enhanceCorner(corner) {
  const app = corner.parentElement;
  const win = corner.ownerDocument.defaultView;
  const measure = () => {
    app.style.setProperty('--solid-corner-inline-size', `${corner.offsetWidth}px`);
  };
  new win.ResizeObserver(measure).observe(corner);
  measure();
}
