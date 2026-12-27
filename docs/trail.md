# Connected lists

[Follow the workshop fee](../examples/index.html#trail) · [Copy its markup](../examples/parts/trail.html)

Use an ordered `.solid-trail` for a path people can follow in reading order. Keep the main route straight. Put an alternative under the step it leaves, in a native `details` with a descriptive summary and a nested list. Keep the relationship and number of hidden steps in the summary. Identify the current step in words and with `aria-current="step"`.

Wrap the label and description at a junction in `.solid-trail-fork` immediately before the disclosure. Its curve connects the parent circle to the branch rail. The square represents the whole folded branch. Opening it replaces the square with the route to the individual circles. A filled circle with a ring marks the current step.

Choose a distinct `--solid-branch` colour on the parent list item for each route. The default is orange. Keep the same colour from the junction to the final step. Keep spacing inside the rows so wrapped labels, folds and single-step branches stay connected.

A return link with `data-solid-return` inside a `data-solid-trail` list targets a unique ID in that list. Make the destination focusable with `tabindex="-1"`. The optional enhancement opens its enclosing disclosures and moves focus without changing which revision is current. Normal links remain available without script.

The rails illustrate the text. Read the list without colour or lines to check that the relationships remain clear. A history branch represents an alternative version, while a calculation trail explains a dependency. The host supplies the steps, handles cycles and decides which route is primary.
