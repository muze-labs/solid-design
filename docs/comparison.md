# Compare changes

[Review a quotation](../examples/index.html#comparison) · [Copy its markup](../examples/parts/comparison.html)

Keep both versions readable in document order. Use one labelled `.solid-change` article per matched change inside `data-solid-comparison="both"`. Give each article a heading. Label both sides of the `.solid-change-pair` in words and mark them with `data-solid-before` and `data-solid-after`. Use a native disclosure for surrounding context. Both versions appear together on wide panes and stack below 29 rem.

After initialisation, `data-solid-review-controls` offers before, both and after buttons using `data-solid-view-change`. Previous and Next use `data-solid-change-step` values −1 and 1 and wrap at either end. The output marked `data-solid-change-status` announces the current position. The article marked with `aria-current="step"` remains current across view and width changes.

The example reviews a fixed set of changes. Its amounts are read-only. The application supplies matching, labels and any evidence that one edit caused another result. Leave out causal wording unless the application knows the relationship. Decisions about which version to keep belong to [conflict review](sync.md#reviewing-a-conflict).
