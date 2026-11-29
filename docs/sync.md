# Sync states

`src/sync.css` · class `solid-sync` · live in the [component guide](../examples/index.html#sync)

> **Needs explicit specification:** The set of sync states below was inferred from design documents and existing apps in Solid Workbench. Replace this draft mapping once Solid Workbench defines an explicit, canonical list of sync states and their explanations.

Workbench apps are local-first: every change is saved on the device first and sent to the pod when it can be. People should always be able to see where their change has got to, and what to do when it is stuck, without having to think about requests, caches or tokens. One set of states, with the same icons and words in every app, does that.

There are two parts:

- **The sync mark**, `solid-sync`: an icon and a few words where the record or document is, quiet unless it needs the reader.
- **Recovery**: an [alert](alert.md) in the page for each state that needs the reader, with one way forward, and a review for a conflict. These are built from existing components.

## The states

| State | Class | Icon | Words | What it means |
| --- | --- | --- | --- | --- |
| Saved on this device | `solid-sync-local` | `hard-drive` | saved on this device | Kept here only. It has no pod to go to, or publishing is a separate step. |
| Pending | `solid-sync-pending` | `upload-cloud` | waiting to sync | Saved here, and will be sent to its pod. |
| Syncing | `solid-sync-pending solid-sync-busy` | `upload-cloud`, fading | syncing… | Being sent now. |
| Synced | `solid-sync-synced` | `check` | saved to your pod | The pod has it. Name the destination where it varies: "saved to Studio contacts". |
| Offline | `solid-sync-offline` | `cloud-off` | offline · waiting to sync | Saved here, and the device is offline. |
| Expired sign-in | `solid-sync-signin` | `log-in` | sign in to sync | Saved here, but the pod needs the reader to sign in again. |
| Conflict | `solid-sync-conflict` | `alert-triangle` | changed in two places | The pod's copy changed since this one was loaded. Both are kept. |
| Not saved | `solid-sync-failed` | `alert-circle` | not saved to your pod | The pod refused the change, and trying again won't help, for example because the reader may only read it. The change is kept here. |

The last three need the reader, so they are the only ones in colour: warning for sign-in and conflict, error for not saved. Their text is in the normal text colour, the rest is muted. The icon and the words carry the state; the colour only adds to it.

"Not saved" covers writes a pod refuses (for example `403` when the reader may only read the resource), so those cases do not stay hidden under "pending" forever.

## Which state applies

For one change, in this order (the first row that matches wins):

| Has a pod to go to | Online | Signed in | The pod's answer | State |
| --- | --- | --- | --- | --- |
| no | any | any | none | saved on this device |
| yes | no | any | none | offline |
| yes | yes | no, or expired (401) | none | sign in to sync |
| yes | yes | yes | not yet, or no answer | waiting to sync, or syncing while a request runs |
| yes | yes | yes | accepted | saved to your pod |
| yes | yes | yes | changed elsewhere (412) | changed in two places |
| yes | yes | yes | refused (403 and the like) | not saved to your pod |

- A pod that doesn't answer is not a failure: the change stays pending and is tried again.
- A cached record whose write access isn't known yet is pending, not failed, until the pod answers.
- Going offline doesn't change a record that has nothing waiting. It still says "saved to your pod"; the corner says the device is offline.

A record or document with several changes shows the state that needs most: conflict, then not saved, then sign-in, then offline, then pending, then synced. "Saved on this device" applies only when none of its changes has a pod to go to.

## Markup

```html
<p class="solid-sync solid-sync-pending" role="status">
  <svg class="ds-icon ds-icon-feather solid-sync-icon" aria-hidden="true"><use href="/assets/feather-icons.svg#upload-cloud"></use></svg>
  <span class="solid-sync-text">waiting to sync</span>
</p>
```

- **Announce changes politely.** Put `role="status"` on a mark that changes while the reader is there, such as the one under a record's title. Marks in a list stay silent; the reader meets them when they get there.
- **A mark that needs the reader is a link or a button** to its recovery: `<a class="solid-sync solid-sync-conflict" href="#review-ada">` or a `<button>` that opens the sign-in. The words are underlined in the state's colour. Leave the quiet states as text.
- **`solid-sync-compact`** shows only the icon. The words stay for screen readers. Use it in list rows, where space is short and the record itself shows the words.
- **`solid-sync-busy`** fades the icon while a request runs. With reduced motion it stays still, and the words ("syncing…") still say it.

## Where it goes

Show the state where the thing is, and only as often as it helps.

- **The record or document**, always: in the [record head](record-head.md) as the `solid-record-aside`, or under a document's title. This keeps the destination and the state visible while editing.
- **A line of an [editable record](record.md)**, only while that line is not synced: a mark in the line's `solid-record-note`, before any collection name, so the reader sees which value is waiting. A line in conflict links to its review.
- **A row in a list**, only when it is not synced: a compact mark at the start of the `solid-row-note`. Synced rows show nothing, so the marks that remain stand out.
- **The account corner** shows the connection, not individual changes: `cloud` while signed in, `cloud-off` offline, `log-in` with `solid-sync-signin` when a sign-in has expired. Its `aria-label` says the same in words, and the corner menu repeats it with the number of changes waiting.

```html
<button class="solid-corner-button solid-sync-signin" aria-label="Sign in again. 3 changes waiting. Open account controls">
  <svg class="ds-icon ds-icon-feather" aria-hidden="true"><use href="/assets/feather-icons.svg#log-in"></use></svg>
</button>
```

## Recovery

Each state that needs the reader has one alert, placed above the content it is about (the record, the document or the list), with `role="status"`, or `role="alert"` when it appears because of the reader's own action. Every alert says that the change is kept, so nobody is afraid to act.

| State | Alert | Title | Action |
| --- | --- | --- | --- |
| Offline | warning | Working offline | none: it clears itself |
| Expired sign-in | warning | Sign in to sync | **Sign in**, which opens the provider's sign-in and syncs after |
| Conflict | warning | Changed in two places | **Review**, which opens the review below |
| Not saved | error | Not saved to your pod | **Try again** where it might help, and **Save a copy** to put it somewhere the reader may write |

Never offer to drop a change from an alert. Discarding belongs in the review, where the reader sees what goes.

### Reviewing a conflict

The review lists what differs, one choice per property, as a form of [choices](choices.md). Each option shows the value as it would be kept and, below it, where it is and when it changed. A property that can hold several values, such as phone numbers, also offers to keep both, and that is the default. For one that can't, nothing is chosen, and the form asks for a choice (`required`). Lines that are the same aren't shown.

```html
<form class="solid-fields">
  <fieldset class="solid-choices">
    <legend class="solid-legend">work phone</legend>
    <ul class="solid-checklist">
      <li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="work-phone" value="device" required>
        <span class="solid-check-text">+31 20 123 4567<span class="solid-row-note">on this device · today 10:42</span></span></label></li>
      <li><label class="solid-check-row"><input class="solid-choice-input" type="radio" name="work-phone" value="pod">
        <span class="solid-check-text">+31 20 765 4321<span class="solid-row-note">in your pod · today 10:40, from another device</span></span></label></li>
    </ul>
  </fieldset>
  …
</form>
```

Apply the choices with one command (**keep these**). The kept version is written with the pod's latest tag, so a third change in the meantime is caught again rather than overwritten. Changes the app can't show as a choice, such as statements it doesn't understand, are kept from both versions; if that is impossible, the review says so and keeps both documents rather than merging them.

## Wording

- Say where, not how: "on this device", "in your pod", "in Studio contacts". Not "cache", "server", "PUT" or "token".
- Lowercase for the marks, as for notes; sentences in alerts.
- Always say the change is kept when something is stuck.
- Use the same words in every app. An app can name its destination ("saved to Studio contacts") but not rename a state.

## From Workbench today (inferred)

This mapping was inferred from existing Solid Workbench apps and design documents, and needs to be reconciled against an explicit state list and explanation from Solid Workbench:

| Workbench today | State |
| --- | --- |
| "Saved on this device. Pod publication is separate." (Preferences, Launcher shortcuts) | saved on this device |
| "Pending on this device · *book*" (People), "Saved on this device. Waiting to synchronize with your Pod." (Launcher), "sync-pending" (collections) | waiting to sync |
| "Saved on this device. Synchronizing…" (Preferences) | syncing |
| "Saved on this device and Pod." (collections), "Profile saved to Solid." | saved to your pod |
| " · Offline" after the account status, "This contact is unavailable offline." | offline, and an empty state for what isn't cached |
| "Sign in again" with `alert-circle` in the corner, the session recovery dialog | sign in to sync, with `log-in` |
| "Your local workspace and the Pod version differ. Both have been retained." (Launcher), 412 recovery in workspace state | changed in two places |
| errors from a refused write | not saved to your pod |
