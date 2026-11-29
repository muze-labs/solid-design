# Notebook (example app)

Notes on the [Notebook](../examples/notebook.html) example beyond its cells: where notebooks come from, and what it shows when the network or a pod gets in the way. The styles are in `examples/notebook.css` and the behaviour shown in `examples/notebook.js`.

## Collections

Notebooks come from **collections**: resources in pods that list notebooks, wherever the notebooks themselves are, as address books list people. Notebook uses the same pattern as People ([collections](collections.md)):

- **The list has a group per collection,** each named, with its count. Notes take the collection's colour while more than one shows.
- **collections** in the app bar opens the choice of which show: this workspace's first, then others (shown until you close Notebook), then those opened just now. The header says which: `Notebook · studio · 2 collections`, or the collection's name when only one shows.
- **open a collection…** (in **more**, and **open** in the collections dialog) takes an address, and lists collections found in your pods that you haven't opened. "Add to the studio workspace" keeps it. An address that isn't a collection, or doesn't answer, says so under the field.
- **A new notebook goes to a collection:** the one whose **New notebook** you pressed, or else the first shown one you can change in this workspace. The toast names it.
- **Switching workspace** switches collections, as it does address books.

## Empty

| Why | What it says | Way out |
| --- | --- | --- |
| A collection has no notebooks | "No notebooks in Werkplaats West yet." in its group | **New notebook**, unless it's read only |
| The shown collections hold nothing | no notebooks here yet, and where a new one goes | **New notebook** |
| No collection is shown | no collections shown | **Choose collections** |
| A search finds nothing | nothing found | Check the spelling |

## Offline and recovery

Every change is saved on the device first ([sync](sync.md)); the mark in the notebook's app bar says where it is.

- **Offline** (`?state=offline`): a note above the cells says you can keep working, and the mark says `offline · waiting to sync`.
- **Changes back from offline** (`?state=recovered`): opening a notebook with changes kept on this device says so ("Your changes from yesterday are back… nothing was lost"), and they sync.
- **Changed in two places** (`?state=conflict`): a value changed here while offline and in the pod meanwhile. Both are kept: the cell shows **Keep 140** (yours, when) and **Keep 120** (who, when) under the value; yours counts until you choose. A note above the cells leads to it, and the mark stays on `changed in two places` until it's settled. The rest of the changes sync as usual.

## Failed

- **A collection that didn't load** (`?state=collection-failed`) says so in its group, with **Try again**, above the copies this device keeps. Those open as usual.
- **A notebook that didn't load** (`?state=failed`) with no copy on this device shows an empty state in its place, with **Try again** and the way back to the list.

## Still open

- Making a collection, and categories within one (Workbench has both).
- Conflicts in text and code cells: a review of what differs, as Zett has for values.
