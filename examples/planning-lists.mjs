import {localDrag} from './planning-drag.mjs';
import {app} from '../dist/simplyflow-app.mjs';

let nextMenu = 0;

// The examples use the actual list order. In an app, update the underlying
// collection here and let its renderer display the result.
export function planningList(root) {
  const lists = [...root.querySelectorAll('[data-simply-drop]')];
  const status = root.querySelector('[role=status]');
  const dialog = root.querySelector('dialog');
  const column = dialog.querySelector('[name=column]');
  const position = dialog.querySelector('[name=position]');
  const card = root.querySelector('.solid-kanban-card')?.cloneNode(true);
  const title = row => row.querySelector('[data-title]').textContent;
  const name = list => list.getAttribute('aria-label');
  const value = element => element.dataset.simplyValue;
  let nextId = 0;

  function addMenu(row) {
    const trigger = row.querySelector('[data-more]');
    const menu = root.querySelector('[data-item-menu]').content.firstElementChild.cloneNode(true);
    menu.id = 'solid-item-menu-' + (++nextMenu);
    trigger.setAttribute('popovertarget', menu.id);
    trigger.setAttribute('aria-label', 'More for ' + title(row));
    menu.querySelector('[data-move]').onclick = () => {
      menu.hidePopover();
      trigger.focus({preventScroll: true});
      choosePosition(row);
    };
    row.append(menu);
    window.SolidWorkbenchDesign?.init(row);
  }
  for (const list of lists) {
    for (const row of list.children) addMenu(row);
  }

  function place(row, list, before, focus = true) {
    list.insertBefore(row, before);
    if (card) {
      for (const lane of lists) {
        lane.parentElement.querySelector('.solid-group-count').textContent = lane.children.length;
      }
    }
    const number = [...list.children].indexOf(row) + 1;
    status.textContent = title(row) + ', ' + name(list) + ', position ' + number + ' of ' + list.children.length;
    if (focus) row.querySelector('[data-more]').focus();
  }

  function newTask(text, list, before, focus) {
    const task = text.trim();
    if (!task || task.length > 160) {
      SolidWorkbenchDesign.notify('Use a task title of 1 to 160 characters.');
      return;
    }
    const row = card.cloneNode(true);
    row.dataset.simplyValue = 'new-' + (++nextId);
    row.querySelector('[data-title]').textContent = task;
    place(row, list, before, focus);
    addMenu(row);
  }

  for (const add of root.querySelectorAll('.solid-kanban-add')) {
    const list = add.closest('.solid-kanban-lane').querySelector('[data-simply-drop]');
    add.onsubmit = event => {
      event.preventDefault();
      const input = add.querySelector('input');
      newTask(input.value, list, null, false);
      if (input.value.trim()) input.value = '';
      input.focus();
    };
  }

  function choosePosition(row) {
    const target = () => column ? lists[column.selectedIndex] : lists[0];
    const others = () => [...target().children].filter(item => item !== row);
    function positions() {
      const options = others().map((item, index) =>
        new Option((index + 1) + ' · Before ' + title(item), value(item)));
      options.push(new Option('Last', ''));
      position.replaceChildren(...options);
      position.value = row.parentElement === target() && row.nextElementSibling
        ? value(row.nextElementSibling) : '';
    }
    if (column) {
      column.replaceChildren(...lists.map(list => new Option(name(list), value(list))));
      column.value = value(row.parentElement);
      column.onchange = positions;
    }
    positions();
    dialog.querySelector('h3').textContent = 'Move ' + title(row);
    dialog.returnValue = '';
    dialog.onclose = () => {
      if (dialog.returnValue !== 'move') return;
      const before = others().find(item => value(item) === position.value);
      place(row, target(), before ?? null);
    };
    dialog.showModal();
  }
  // Only a gesture that began in this instance has a local row to move.
  // Cross-window transfers expose a readable title and never delete a source.
  const local = localDrag(root);
  app({
    container: root,
    drags: {
      item(row) {
        local.start(row);
        return {effects: ['copy', 'move'], data: {'text/plain': title(row)}};
      }
    },
    drops: {
      list: {
        effects: ['move', 'copy'],
        accepts(element, id, drag) {
          if (local.active()) return true;
          return Boolean(card && drag.effect === 'copy' && drag.types.includes('text/plain'));
        },
        drop(list, id, drag) {
          const before = [...list.children].find(row => value(row) === drag.before);
          if (local.active()) {
            place(local.take(), list, before ?? null);
          } else {
            newTask(drag.data['text/plain'], list, before ?? null, true);
          }
        }
      }
    }
  });
}
