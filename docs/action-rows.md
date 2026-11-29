# Action rows

`src/action-rows.css` · class `solid-action-rows` · live in the [component guide](../examples/index.html#action-rows)

Action rows are the things you can do with a record, listed first on its card as on a phone: call, text, email, visit a website, map an address, view a public profile. Each row leads with the verb and shows what it uses below it, so "call mobile" reads before the number does.

## Markup

A `solid-list` of [rows](grouped-list.md), each a link with the value as its note:

```html
<ul class="solid-list solid-action-rows">
  <li><a class="solid-row" href="tel:+31612345678">call mobile<span class="solid-row-note">+31 6 1234 5678</span></a></li>
  <li><a class="solid-row" href="sms:+31612345678">text<span class="solid-row-note">+31 6 1234 5678</span></a></li>
  <li><a class="solid-row" href="mailto:ada@studio.example">email work<span class="solid-row-note">ada@studio.example</span></a></li>
  <li><a class="solid-row" href="https://www.openstreetmap.org/search?query=…" target="_blank" rel="noopener">map home<span class="solid-row-note">Kade 12, Amsterdam</span></a></li>
</ul>
```

## Use

- **Write the verb in lowercase,** with the kind of value where there are several: "call mobile", "call work", "email home". A mobile number gets a "text" row as well.
- **Use the platform's addresses** (`tel:`, `sms:`, `mailto:`) so the device's own app takes over. Links that leave the app, such as a map or a website, open in a new tab.
- **Keep the order** call, text, email, visit, map, view public profile. Leave out rows that have no value rather than showing them dimmed.
- **Show the value as it is written,** without the scheme: `ada@studio.example`, not `mailto:ada@studio.example`. Long values wrap.
- On a record combined from several collections, a row's note can take its collection's colour, as other lines do (see [Collections](collections.md)).

The rows are slightly smaller than list rows, because they follow a large title rather than lead a list.
