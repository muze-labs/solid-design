# Kanban board

[Try the board](../examples/index.html#kanban) · [Markup](../examples/parts/kanban.html) · [Styles](../src/kanban.css) · [Example behaviour](../examples/planning-lists.mjs)

For a [compact build](css-bundles.md), load `core.css` followed by `kanban.css`.

Use a board when the column explains a task's stage and the order inside
the column carries meaning. Use [reordering](reorder.md) for a single list.
The example keeps the stages in reading order and stacks them when the
available width drops below 46rem. Empty stages remain drop targets.

Add task sits at the bottom of each column. It appends to that stage,
updates the count and leaves focus in the field for another task.

Drag a task between stages or to a gap in its own stage. Use its grip on
touch. Choose Move from More for the same column and insertion position by keyboard or
tap. Choose Last to append. After a move the action retains focus and a
status message announces the stage and position.

## Moving between windows

Open two copies of the board and drag a task title between them. The
receiving board makes a new task from plain text. You can also drag a
film from the [media list](media-list.md) or paste a title into the target column’s New task field.
The original stays in its own window. A title never grants permission to
move the underlying record.

The example uses SimplyFlow's native [HTML drag and drop](https://html.spec.whatwg.org/multipage/dnd.html)
support. `text/plain` survives transfers where custom formats may disappear.
Treat dropped text as untrusted. Keep it as text, limit its length and
avoid including private notes or credentials in the drag data. The example
uses fictional data and keeps changes only for the lifetime of the page.

Use `planningList(root)` from the example module with the copied section
and the built SimplyFlow App module. This code belongs to the guide.
In your app, use a single drag controller and send the Move action and
the drop to the same command. Check permissions and workflow rules before
changing the stage or the order. The host owns persistence and recovery.
