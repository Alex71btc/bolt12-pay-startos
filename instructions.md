# BOLT12 Pay

## Documentation

- [BOLT12 Pay user guide](https://github.com/Alex71btc/lndk-pay/blob/main/README.md) — setup and upstream documentation.
- [LNDK](https://github.com/lndk-org/lndk) — the BOLT12 runtime BOLT12 Pay embeds.

## What you get on StartOS

- A **Web UI** for a self-hosted Lightning payment endpoint: create and pay **BOLT12 offers**, plus **LNURL**, **Lightning Address** (BIP353), and optional **BOLT11 fallback** support.
- An embedded **LNDK** runtime that talks to your StartOS **LND** node to handle BOLT12 offers and payments.

## Before you start

For LND or Dual, use **LND 0.21.6-beta:3 or newer**, which enables onion messages and shares credentials with StartOS dependents. For Phoenixd only, have a reachable Phoenixd server and its API password.

### Requirements for BOLT12 offers

Creating BOLT12 offers also requires:

- at least one active public Lightning channel
- a fully synced LND node

## Getting set up

1. Install **BOLT12 Pay**, then run **Create UI Password** from the Actions tab and save the password it shows.
2. Start BOLT12 Pay, open the **Web UI**, and choose **LND + LNDK**, **Phoenixd only**, or **Dual** in Setup.
3. For LND or Dual, install and unlock LND, then confirm **Add LND**. StartOS restarts BOLT12 Pay to grant access. Open Setup again and confirm **Add LND** to verify the node and finish the connection.

**Deactivate** stops LND use and LNDK. **Resume** verifies the original node. **Remove** removes the integration and triggers a restart to revoke the mount. Saved wallet ownership, history and public address bindings are preserved.

If you lose the password, run **Reset UI Password** for a new one. Existing browser sessions are signed out. Sign in with the new password and unlock NWC again if you need to manage connections. Existing NWC connections and paired devices are not removed. If the reset fails or you do not receive the new password, retry the action.

## Public access (LNURL & Lightning Address)

LNURL, Lightning Address, and `.well-known` endpoints only resolve when BOLT12 Pay is reachable at a public hostname.

1. Give the **Web UI** a public address — a custom domain on clearnet, or a tunnel (e.g. the Cloudflare Tunnel package) if you can't forward ports.
2. Run the **Set Primary URL** action and choose that public address. BOLT12 Pay uses it as the base for LNURL and Lightning Address. Pick a clearnet/custom-domain URL — Tor and `.local` addresses won't resolve for external senders. (You can still override the base in the app's admin settings.)
3. In the **Web UI**, open **Setup**. If you chose a public HTTPS domain on the standard port, Setup suggests it as your **Base domain**. Review it and select **Save setup**. If you already saved a different base domain, it stays unless you select **Use StartOS domain** before saving.

For Tor or LAN-only use, BOLT12 offers and BOLT11 still work; only the public LNURL / Lightning Address flows need a public hostname.

### Domain configuration guide

When using Cloudflare DNS automation, Lightning Address (BIP353), or LNURL, make sure you understand the difference between:

- Cloudflare Zone Domain
- BIP353 Address Domain
- LNURL Domain/Subdomain

Detailed setup instructions:

https://github.com/Alex71btc/lndk-pay/blob/main/README.md#-domain-configuration-bip353-vs-lnurl

The guide includes:

- recommended domain structure
- root domain vs subdomain examples
- Cloudflare Zone configuration
- common setup mistakes

## Integrated Nostr relay

To use the integrated relay for Nostr Wallet Connect or Zaps, open **More tools → Relay Manager** in the **Web UI** and choose how wallets reach it under **Relay access**:

- **Use base domain** — wallets connect through the Web UI's public HTTPS address, so there is nothing more to publish. This needs a public domain on the standard port, set as your primary URL or saved in Setup.
- **Use custom relay address** — the relay gets an address of its own. Give **Integrated Relay** a public domain, for example by targeting that interface with Cloudflare Tunnel, and enter its `wss://` address under **Public integrated relay address**. For LAN-only use, enter the interface's LAN `wss://` address instead; the wallet's device must trust your server's Root CA.

Then select **Save**. BOLT12 Pay starts the relay if it is off and checks the connection from your browser. Once it shows **Relay verified**, you can create wallet connections that use it. After a restart, open Relay Manager before you create another one, so it can repeat the check. Existing connections keep working without it.

See the [upstream relay guide](https://github.com/Alex71btc/lndk-pay/blob/main/README.md#integrated-nostr-relay-khatru) for Zap delivery.

## Android payment notifications

BOLT12 Pay can send optional end-to-end encrypted incoming-payment notifications to its signed Android Companion through UnifiedPush. No Google or Firebase service is built into the Companion.

Before pairing:

- Give the **Web UI** a public HTTPS address and use that address as the server URL in the Companion.
- Install a UnifiedPush distributor app such as ntfy or Sunup on the Android device. An ntfy server by itself is not sufficient.

To pair a device:

1. Download and install the signed Companion offered by the BOLT12 Pay mobile page.
2. Enter the public HTTPS BOLT12 Pay address in the Companion.
3. Open **Android payment notifications** in the authenticated Pay interface and create a pairing QR code or link.
4. Complete the direct StartOS pairing, grant Android notification permission and select the UnifiedPush distributor.

Paired devices can be revoked from BOLT12 Pay or the Companion. Private payment comments are optional and disabled by default. When enabled, supported comments are sanitized before display, while a secure lock screen receives only a generic incoming-payment notification.

## Using BOLT12 Pay

The Web UI is the application itself — create offers, generate payment pages, and manage LNURL / Lightning Address settings. The upstream documentation applies once you're in.

Public Alias pages do not create BOLT11 invoices when someone opens or refreshes them. A visitor can generate one optional fallback invoice only if an older wallet needs it.

**Sign in with Nostr**, in the Wallet Manager or the Lightning Address Manager, connects a browser extension or a remote signer so you can publish your addresses on Nostr. It does not replace the admin login. To pair a remote signer by QR code or bunker link, open the Web UI at an `https://` address.

Under **Zap Notifications**, choose what signs the optional encrypted messages about incoming Zaps: the app's own signer, a personal key stored on your server, or an external NIP-46 signer that keeps your key off it. An external signer has to stay online and authorized for messages to be sent.

BOLT12 Pay encrypts the notification key and app signer it stores. Fresh installations use a local application key. Existing LND-encrypted installations keep their keys and migrate to local encryption during verified LND deactivation or removal.
