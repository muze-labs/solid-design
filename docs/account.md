# Account (example app)

[examples/account.html](../examples/account.html) is built from existing components; its own CSS (`examples/account.css`) only shows one screen at a time.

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

Still open: forgetting an account used before, and choosing which provider a WebID uses when its profile names several.
