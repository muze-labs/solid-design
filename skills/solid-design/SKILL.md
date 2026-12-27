---
name: solid-design
description: Use Solid Design as a style guide when designing, implementing or reviewing user interfaces for the Solid ecosystem (https://solid-project.org/) and the wider web. SolidJS is a separate UI framework. Choose prepared components by task, even when the request describes a workflow without naming a component, such as browsing contacts, sharing files, showing sync status, formatting a selection, comparing revisions or editing a table. Skip non-UI work such as framework setup or protocol questions.
---

# Start from a prepared design

In this guide, **[Solid](https://solid-project.org/)** refers to the ecosystem
of apps and data pods. **SolidJS** is a JavaScript framework. An app can use
either, both or neither. Check the project's data model and UI dependencies
separately. For example, a request to build a Solid app gives you no reason
to install `solid-js`, and a SolidJS app may have no use for a pod.

Identify what the person is doing, what stays visible and where focus should
return. Before proposing markup, CSS or interaction code, find the existing
design for that task. For a review, compare the implementation against it.

Use the guide at the level the project needs. An app with an established
design system can reuse an interaction with its own controls. An app using
Solid Design can adopt the matching markup and behaviour directly.

## Find the example

Open the relevant section of [Choose components by task](../../docs/choose-components.md).
Resolve the skill directory's real path first if installed through a symlink.
The checkout root is two levels above this skill. If installed separately,
look for a sibling `solid-design` checkout or the
[upstream guide](https://github.com/muze-labs/solid-design/blob/main/docs/choose-components.md).
Use the version matching the host when available. If sources are unavailable,
say which design you could not verify.

Read the linked **component notes and authored example** together. For a
behaviour change, inspect its enhancement through `js/index.mjs` and check
the closest app example. The large `examples/index.html` and `dist/` are
generated. The individual examples live in `examples/parts/`.

Use the interaction to disambiguate similar names.

- Commands for a view → `command-bar`. One floating selection row → `toolbar`.
  Groups, scrolling commands, Ctrl+Space or docking → `context-tools`.
- Open the selected record → `list-detail`. Keep editing beside an inspector
  → `side-panel`. Competing panels or a resizable bottom pane → `workspace`.
- Follow a dependency or history branch → `trail`. Read what changed between
  versions → `comparison`. A history browser may need both.
- Confirm an action briefly → `toast`. Show where edits are saved → `sync`.
  If a person must act to recover, pair the status with an `alert`.
- Browse dates, compare schedules or find overlapping events → `calendar`. Browse artwork
  with overlaid captions → `media-cards`. Put labels below previews → `cards`.
  Order films or recordings → `media-list`. Move tasks between stages → `kanban`.
  Provide Move via the More menu or a visible button for every drag.
- Read values → `grid-table`. Edit cells, navigate a hierarchy or jump through
  many rows → the corresponding `data-grid` examples.

## Fit it to the host

1. Check the project's instructions, components, styles and JavaScript
   exports. A wrapper or older release may support only part of the guide.
   Verify what the app already ships before recommending a dependency.
2. Reuse the closest working design. Preserve accessible labels, focus,
   keyboard behaviour and narrow-screen transitions. Adapt the example to
   the app's rendering and event handling. In an editor, keep selection
   under the editor's control. When an inspector covers the editor, check
   that hidden controls cannot receive focus.
3. Match feedback to the app's actual behaviour. For a Solid app, distinguish
   saving on this device from saving to a pod. For other storage systems,
   name the destination people recognise. Check how the app handles sharing,
   permissions and recovery before borrowing the example's wording. The
   demos simulate these services.
4. When the design exists upstream but the host lacks it, identify exactly
   what is missing. Use a supported composition or a narrow adaptation within
   scope. Respect the project's dependency and integration rules. Avoid
   silently inventing a substitute, copying a whole demo or loading a second
   theme. If no design fits, describe the gap and the smallest extension.
5. Verify the matched interaction in the host, including keyboard and narrow
   layouts. For a dock test the last line, selection loss, explicit opening,
   focus return and scroll stability. For panes distinguish temporary folding
   from deliberate closure. Report the pattern and source used, meaningful
   departures and what you could actually verify. For advice alone, give the
   recommendation and evidence without editing the project.
