# Sharing

An example app built from existing components (no stylesheet of its own) · [examples/share.html](../examples/share.html), and **share…** on any file or folder in [Files](../examples/files.html)

Sharing gives people you know access to files and folders in your pods, by their WebID. It is one Share app that every app opens in its share dialog, as Solid Workbench's sharing capability is: the app gives the address, Share does the rest. On a page of its own, Share is the overview of everything you share.

This covers sharing with someone whose WebID you know. Inviting someone by email or phone, through an invitation provider as in Workbench's [sharing design](https://github.com/muze-labs/solid-workbench/blob/main/design/solid-sharing-design.md), comes later; the interface says so where it matters.

## Sharing one file or folder

The dialog shows, from the top:

1. **What is shared:** its name, kind and pod, with a [sync mark](sync.md).
2. **Where its sharing comes from** (see below).
3. **Share with:** one field and what they may do, then **Share**.
4. **Who can open it:** you first, as owner, then each person with what they may do and a button to stop.
5. **Anyone with the address can view:** a switch.
6. For a folder, what it covers; and a reminder that people aren't told, with **Copy address**.

```html
<form class="share-add">
  <div class="solid-field">
    <label class="solid-label" for="share-who">Share with</label>
    <input class="solid-control" id="share-who" list="share-people" autocomplete="off">
  </div>
  <div class="solid-field">
    <label class="solid-label" for="share-level">They</label>
    <select class="solid-control" id="share-level">
      <option value="view">can view</option>
      <option value="edit">can edit</option>
      <option value="control">can edit and share</option>
    </select>
  </div>
  <button class="solid-button solid-button-primary">Share</button>
</form>
<datalist id="share-people">
  <option value="Julia Hendriks" label="julia.example/profile/card#me"></option>
  <option value="Ada de Vries" label="no WebID in People yet"></option>
</datalist>
```

Choices, and why:

- **People are chosen from People.** The field's suggestions are the browser's `<datalist>`: everyone in People, each labelled with their WebID, or with "no WebID in People yet". A WebID can be pasted as well. Choosing someone without one says so, and what to do: ask them for it and add it to their card. People don't need to know what a WebID is until then.
- **What they may do is said in plain words,** and each matches exactly what the pod grants: **can view** (Read), **can edit** (Read and Write), **can edit and share** (Read, Write and Control). Append-only access isn't offered: it has no plain meaning for most files.
- **Sharing is a decision, so it takes a button;** changing what someone may do, or making it public, applies at once, as settings do. Each says what happened in a [toast](toast.md).
- **Stopping takes effect at once,** with undo in the row, as [row actions](row-actions.md) delete. Access shouldn't linger for ten seconds after you took it away. If the item is public, the row says that they can still open it.
- **People aren't told.** Until there are notifications, the dialog says so after sharing and offers the address to send.
- **Public is a switch with its consequence under it:** anyone the address reaches, also people you don't know. Only viewing can be public.
- **Changes sync like any other change.** Offline, the mark says so, and that who can open it changes once the change reaches the pod.
- **Someone else's file** shows who shares it with you and what you may do, and that only someone who may share it can change who opens it: ask them. There is no form.

## Following a folder, or sharing of its own

Pods keep sharing with [Web Access Control](https://solidproject.org/TR/wac): an item has sharing of its own, or follows the nearest folder above it that has. Once an item has its own, changes to the folder's no longer reach it. People can't guess this, and getting it wrong shares too much or too little, so the dialog says it every time:

- **Following:** "Shared like Werkplaats West. A change here gives Notes.md sharing of its own, and changes to Werkplaats West no longer reach it." The folder's name opens the folder's sharing, to change that instead. The people listed are the folder's, each noted "through Werkplaats West", and can be changed right here.
- **Its own:** "Has sharing of its own: changes to Werkplaats West don't reach it", with **Share like Werkplaats West again**, which removes its own sharing.
- **A folder** says what it covers: "Everything in Werkplaats West is shared this way, also what is added later. Except Floor plan.svg, which has sharing of its own." Each exception opens its own sharing.

A change to an item that follows its folder first copies the folder's sharing to the item, then changes the copy, so nobody loses access they had by surprise.

## The overview

Share on a page of its own lists what you share, in three [tabs](pivot.md):

- **people:** everyone you share with, and what. A person opens to everything they can open, folders noted "and everything in it", with **Stop sharing everything with Julia**, undone in place. From People, a card with a WebID has **see what you share** as an [action row](action-rows.md), leading here.
- **things:** the files and folders with sharing of their own, who can open each, and where it is.
- **with you:** what others share with you, by whom and what you may do. Only they can change it.

Account links here too: **see what you share**.

## In apps

```html
<button type="button" class="solid-menu-item" data-share="https://studio.example/Projects/Werkplaats%20West/">share…</button>
```

- **share…** sits in a file's or folder's menu, and in a file's More, for what is yours. Under a file's name, a quiet line says who can open it ("shared with Julia Hendriks and Vince Kok · through Werkplaats West", or "only you") and opens the same dialog.
- A list row says **shared** where sharing starts, not on everything below it.
- The dialog is a [frame dialog](panel.md) with Share in an [embedded view](view.md), as Account is (`examples/share-dialog.js`). Escape inside the frame asks the host to close.

## In the examples

The access is pretend, in `localStorage` (`examples/share-data.js`): your two pods (personal and studio), some shared items, and Julia's pod shared with you. Files, People and Share all follow it.
