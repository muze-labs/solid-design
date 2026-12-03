# Threaded comments

`src/comments.css` · `js/comments.mjs` · see it live in the [component guide](../examples/index.html#comments)

Nested discussions built from `<ol class="solid-comments">` and native `<details class="solid-comment" open>` / `<summary class="solid-comment-summary">` elements. Folding a comment hides its text and every nested reply directly in the browser—no script runs, nothing re-renders, keyboard (`Enter` and `Space`) and screen readers understand the disclosure natively, and browser Find-in-Page opens closed threads automatically.

## Markup

```html
<div class="solid-comments-head">
  <h3 class="solid-group-title">4 comments</h3>
  <button
    type="button"
    class="solid-button solid-button-quiet"
    data-solid-comments-toggle
    aria-controls="example-comments"
  >
    Collapse all
  </button>
</div>

<ol class="solid-comments" id="example-comments">
  <li class="solid-comment-item">
    <details class="solid-comment" open>
      <summary class="solid-comment-summary">
        <span class="solid-comment-author">alice</span>
        <span class="solid-comment-meta">45 minutes ago</span>
        <span class="solid-comment-collapsed">2 replies hidden</span>
      </summary>
      <div class="solid-comment-body">
        <p>Great architecture! Native disclosure elements fold whole subtrees without re-rendering.</p>
      </div>
      <ol class="solid-comments">
        <li class="solid-comment-item">
          <details class="solid-comment" open>
            <summary class="solid-comment-summary">
              <span class="solid-comment-author">bob</span>
              <span class="solid-comment-reply-to">alice</span>
              <span class="solid-comment-meta">20 minutes ago</span>
              <span class="solid-comment-collapsed">collapsed</span>
            </summary>
            <div class="solid-comment-body">
              <p>Nested replies share the same list structure and indent cleanly with whitespace.</p>
            </div>
          </details>
        </li>
      </ol>
    </details>
  </li>
</ol>
```

## Details

- **Square disclosure tile.** The `<summary>` hides the default disclosure triangle and shows a flat square `−` tile while open and `+` while closed, keeping the full `--solid-target` hit height for touch, mouse and keyboard users.
- **Hover and focus guide line.** Nested threads use clean whitespace at rest so deep discussions do not accumulate a stack of vertical lines. Hovering a comment's header or text (or keyboard-focusing its `<summary>`) illuminates one accent guide line along its direct reply list, previewing the exact subtree that folding will hide.
- **Responsive indentation cap and `reply-to` context.** Indentation stops cleanly after five levels on wide screens (`1rem` per step) and after three levels on phones (`0.75rem` per step), so deeper replies keep full reading width with zero narrow-gap squeeze while still keeping real DOM nesting for native subtree folding. Put the parent's name in `<span class="solid-comment-reply-to">` on every reply; CSS keeps it hidden where indentation already shows hierarchy, and reveals `↳ <parent>` (announced as *"in reply to &lt;parent&gt;"*) automatically from the cap level onward (level 5+ on wide screens, level 3+ on phones) so both deeper replies and siblings returning to the cap column stay unambiguous.
- **Collapsed reply hint.** Put the collapsed note (`2 replies hidden` or `collapsed`) in `.solid-comment-collapsed`. CSS shows it only while the `<details>` is closed, so toggling needs no JavaScript.
- **Reading measure and empty reply lists.** Comment bodies cap line length at `--solid-comment-measure` (`42rem`) and wrap long addresses with `overflow-wrap: anywhere`. A nested `<ol class="solid-comments">` with no `<li>` children is hidden automatically, which lets recursive templates bind reply arrays directly without extra wrapper conditionals.

## Optional collapse all

Add `data-solid-comments-toggle` and `aria-controls="<list-id>"` to a button to wire up a `Collapse all` / `Expand all` control with `SolidWorkbenchDesign.init()`. It toggles `.open` on the top-level `<details class="solid-comment">` elements and keeps its label in sync when top-level threads are toggled individually. Set `data-collapse-label` and `data-expand-label` to customize the wording.
