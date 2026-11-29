# Account and Preferences

Example apps: [account.html](../examples/account.html) and [preferences.html](../examples/preferences.html). They are built from existing components; their own CSS (`examples/account.css`, `examples/preferences.css`) only places them.

## Account

Account is where you are signed in, and how you sign in, out and up. Each screen is a fragment of one page, so a link can go straight to it:

| Screen | Fragment | What it shows |
| --- | --- | --- |
| Signed in | `#account` | Your name and picture (the [record head](record-head.md)), what has not synced yet (a [sync mark](sync.md)), your WebID, the provider you signed in with and your storage. Commands: disconnect, switch, sign out. |
| Sign in | `#sign-in` | Accounts used on this device before, as rows with their picture or initials, then one field for someone else. |
| Get a pod | `#get-a-pod` | Providers to sign up with, and a word on what a pod is. |
| Sign-in ended | `#session-ended` | The account it was, with **sign in again** first. |

Choices, and why:

- **One field takes a WebID or a provider.** People know one or the other. A WebID finds its provider; a provider asks who you are. The hint says the provider's page opens and you come back.
- **Accounts used before come first.** Signing in again is the common case, so it is one tap, and the row says what is waiting for that account.
- **Signing up happens at the provider.** Workbench lists providers from its catalogue and says any Solid provider works. It never keeps the data itself, and the page says so.
- **Nothing is lost on the way to sign in.** Every change is saved on the device first (see [sync](sync.md)), so the redirect to the provider and back is safe. The ended sign-in screen says what is kept and that you come back where you were. This is how "reconnect without losing a draft" works: there is no draft that lives only in the page.
- **Disconnect pauses, sign out ends.** Disconnect stops reading and writing pods in the open apps; changes wait. Sign out also forgets the sign-in. Both keep unsynced changes for that account. Removing the account's data from the device is a separate, unticked choice in the sign-out dialog, which then says what is lost.
- **Signing in as someone else** leaves the first account's changes waiting for it.

The corner of every app still opens the small account dialog (connection, disconnect); it links here for the rest.

## Preferences

Preferences is the one place for settings, common and per app: apps don't have preferences dialogs of their own, and their "preferences" command links to their section here (`preferences.html#app-people`).

- **Two [tabs](pivot.md), as Windows Phone's Settings:** *common* (appearance, language, opening apps, default apps, workspaces) and *apps* (one row per app that has preferences; apps without any aren't listed).
- **[List and detail](list-detail.md).** Each section is a detail with its own fragment, so a phone shows one at a time and a wide screen shows the list beside it. Back returns to the row.
- **Each section says its scope** in its context line: "all your workspaces" or the workspace. Sections that differ per workspace (People's address books, Files' storage) start at the workspace you're in and have a workspace field; choosing there doesn't switch your workspace.
- **Changes take effect at once** and are saved like any other change: a [sync mark](sync.md) under each title. A setting changed on two devices shows "changed in two places" in its row and section, with the review from [sync](sync.md#reviewing-a-conflict): pick one, keep it.
- **Appearance:** light or dark (or the device's), the accent with the [colour picker](colour-picker.md) (the palette first, any other colour through the device's colour dialog), text size with a sample, and spacing.
- **Default apps:** one field per task, in plain words ("Show a PDF", "Pick a person"), offering only the apps whose manifest says they can. An app can be added by its address.
- **Workspaces:** one page per workspace with its name (editable in place), its home screen background, and links to its address books and storage. The workspace you're in can't be deleted, and the page says why.

Still open: keyboard movement between sections beyond Tab, and which other apps get sections (Notebook's is a first guess).
