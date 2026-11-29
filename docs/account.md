# Account, profile and sign-in

A pattern built from existing components (no stylesheet of its own) · live in the example apps: the corner of any of them, and [Account](../examples/account.html) on its own page

Every app has the same account corner, and two dialogs behind it, as in Solid Workbench:

- **The name opens your public profile:** the Profile app in a [frame dialog](panel.md), the same app People links to from your own card.
- **The status button opens Account,** a dialog-only app: the connection, log out and switching account, and the welcome for someone who hasn't signed in.

Both dialogs host their app in an [embedded view](view.md), so there is one Profile and one Account, whichever app opens them. Each app keeps its own data and saving. The host only draws the close button, and the loading and failed states.

## The corner

The corner says the connection in its icon and, for everyone, in words: its `aria-label` and `title`. The icons follow [sync states](sync.md).

| State | Name button | Status button | Words |
| --- | --- | --- | --- |
| Connected | your name, opens your profile | `cloud` | Connected |
| Offline | your name | `cloud-off` | Offline. 2 changes waiting |
| Disconnected (paused by you) | your name | `cloud-off` | Disconnected. 2 changes waiting |
| Sign-in ended | your name | `log-in`, `solid-sync-signin` | Sign in again. 2 changes waiting |
| Not signed in | **sign in**, opens Account | hidden | |

```html
<div class="solid-app-corner">
  <button type="button" class="solid-corner-name" commandfor="profile-dialog" command="show-modal" title="View your profile">Sam Jansen</button>
  <button type="button" class="solid-corner-button" commandfor="account-dialog" command="show-modal" aria-label="Connected. Open account" title="Connected">
    <svg class="ds-icon ds-icon-feather" aria-hidden="true"><use href="/assets/feather-icons.svg#cloud"></use></svg>
  </button>
  <div class="solid-menu-scope">
    <button type="button" class="solid-corner-button solid-corner-marker solid-menu-trigger" popovertarget="account-menu" aria-label="Account and preferences">…user…</button>
    <div class="solid-menu" id="account-menu" popover>
      <ul role="list">
        <li><button type="button" class="solid-menu-item" commandfor="profile-dialog" command="show-modal">profile</button></li>
        <li><button type="button" class="solid-menu-item" commandfor="account-dialog" command="show-modal">account</button></li>
        <li><button type="button" class="solid-menu-item" commandfor="preferences-dialog" command="show-modal">preferences</button></li>
      </ul>
      …workspaces…
    </div>
  </div>
</div>
```

- The menu repeats profile and account, since a name that is a button is easy to miss.
- In Profile itself the name opens Account.
- An app that is embedded (`solid-embedded`) has no corner: its host shows the account.

## The dialogs

```html
<dialog id="profile-dialog" class="solid-form-dialog solid-frame-dialog" aria-labelledby="profile-dialog-title">
  <div class="solid-app">
    <div class="solid-app-corner"><form method="dialog"><button class="solid-corner-button" aria-label="Close profile">…x…</button></form></div>
    <header class="solid-app-header">
      <p class="solid-context">account</p>
      <h2 class="solid-title" id="profile-dialog-title">profile</h2>
    </header>
    <div class="solid-view" data-solid-view="loading">
      <iframe class="solid-view-frame" title="Your public profile"></iframe>
      <div class="solid-view-loading">…loading your profile…</div>
      <div class="solid-alert solid-alert-error solid-view-failed">…Your profile did not load · Open Profile…</div>
    </div>
  </div>
</dialog>
```

- **Load the app when the dialog first opens:** `profile.html?embedded`. The embedded Profile keeps its own application bar (edit, share, more) and saves as it always does; the dialog's title is the host's. Links in it leave the dialog for a page of their own (`target="_top"`).
- **Account draws its own header,** because its title follows its steps (account, log out, sign in, get a pod). Its dialog has only the close button and `aria-label="Account"`.
- **Escape inside a frame** doesn't reach the host's dialog, so the app asks the host to close, as a Workbench provider does.
- **Profile from Account** opens on top of it, as any dialog from a dialog: closing the profile returns to Account.
- **Links to Profile,** such as "edit your public profile" on your own card in People, open the same dialog; a new tab still gets the page.

## Account: the connection

Who you are signed in as, in a [record head](record-head.md) with your initials in your colours, your WebID and a sync mark. Then what you can do, as [action rows](action-rows.md), each saying what it does to your things, because the difference between them is the point:

- **view your public profile:** what anyone can read about you.
- **disconnect** / **connect:** pause syncing on this device, and resume it. Changes stay on the device meanwhile.
- **switch account:** sign in as someone else. Each account keeps its own things, on the device and in its pod; another identity never takes over cached work.
- **log out:** of Workbench on this device.

Below them, plainly: your pod, where you signed in, and what is on this device. Offline and an ended sign-in show their [recovery alert](sync.md#recovery) above the rows; the ended sign-in's **Sign in** goes straight to the provider.

## Log out

Log out asks one thing: what happens to your things on this device.

- **keep them here** (the default): for your own device. Signing in again is quicker, and they open offline.
- **remove them from this device:** for a shared or borrowed device. The button says so: **Remove and log out**.

Changes that haven't reached the pod are said first, in a warning alert. Choosing to remove them says, as an error under the choice, that they are removed too. Nothing is removed without that choice in front of the reader.

## Sign in again

A sign-in that ends is not a failure and doesn't interrupt: the corner and the sync marks say it, and their **Sign in** opens the provider. An app's own sign-in button (such as in a sync alert) can open the `signin-again` step of Account: what ended, that the changes are kept, **Sign in**, **Not now**, and **use another account**.

## Welcome: someone who hasn't signed in

When an app opens and no one is signed in, Account opens on the welcome. First try to restore a session; welcome only when there is none. Someone who logged out on this device gets the sign-in step instead, with the accounts used here.

The welcome says what a pod is in one sentence, without Solid terms, then offers three ways on as large rows:

- **sign in** with the pod you have;
- **get a pod:** choose who keeps your things;
- **not now:** start on this device and move to a pod later. The corner then shows **sign in**, and the welcome doesn't come back by itself.

### Sign in

- Accounts used on this device first, one tap each.
- Then one field: "Your WebID, or where your pod is". It takes a WebID, a pod's address or a provider's, with or without `https://`, so nobody needs to know which one they have. Use `type="text"` with `inputmode="url"`.
- Signing in happens at the provider, in a window of its own. The step waits, says where, and offers **Open it again** for a blocked pop-up, and **Cancel**.
- Errors say what to do: an address without a dot, or an address where no Solid account or provider answers.

### Get a pod

Solid has no central account, so neither does Workbench:

- **No provider is chosen for you.** List providers from a public directory as radio rows: name, address, price, who runs it and where. The address links to the provider's website, in a new tab, so people can look before they choose; choosing the row is a separate click. Add "my work or school" and "my own server", which lead to signing in with their address.
- Say that apps work the same with each, and that a pod can be moved later.
- Making the account happens at the provider, in a new tab. The step lists what to do there (name and password, note your WebID), and to come back and sign in; anything started on this device moves to the new pod. **I have my account: sign in** fills in the provider.

## In the examples

The state is pretend, in `localStorage` (`examples/account-app.js`), and every example page follows it (`examples/account.js`). Account's **more** menu tries the other states: go offline, end the sign-in, start as a new visitor. `body[data-account]` says whether someone is signed in, so People leaves out your own card when no one is.
