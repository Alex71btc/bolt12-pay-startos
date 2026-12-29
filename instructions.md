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
2. Run the **Set Primary URL** action and choose that public address. BOLT12 Pay uses it as the base for LNURL and Lightning Address. Pick a clearnet/custom-domain URL — Tor and `.local` addresses won't resolve for external senders. (You can still override the base in the app's admin settings.) A suitable selected public HTTPS URL also suggests the base domain in Setup. Review and save the suggestion explicitly; existing saved domains take priority.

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

1. In the **Web UI**, open **More tools → Relay Manager** and enable the integrated relay if you want to use it for Nostr Wallet Connect or Zaps.
2. For remote wallets, give **Integrated Relay** its own TLS address, for example by targeting that interface with Cloudflare Tunnel. For a dedicated relay address, use **Integrated Relay** rather than **Web UI**. A shared-domain relay is also possible when the Web UI ingress forwards the required WebSocket path; verify the public connection in BOLT12 Pay before using it.
3. In Relay Manager, save the `wss://` address under **Public integrated relay address**, run **Check public connection**, and select **Use public address for new NWC connections**. Check again after a restart or address change before creating a new public connection.

For LAN use, set **Local client address** to a `ws://` URL with the private IPv4 address and port of **Integrated Relay**. See the [upstream relay guide](https://github.com/Alex71btc/lndk-pay/blob/main/README.md#integrated-nostr-relay-khatru) for Zap delivery.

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

Use **Sign in with Nostr** in either manager to connect a browser extension, QR remote signer or bunker link over trusted HTTPS. This does not replace the admin login. In **Zap notifications**, choose a personal notification key or connect a separate NIP-46 signer for unattended encrypted messages. A reachable, appropriately authorized external signer can replace the personal notification key; the independent local app signer is retained. BOLT12 Pay encrypts locally stored notification credentials and the private app signer. Fresh installations use a local application key. Existing LND-encrypted installations keep their keys and migrate to local encryption during verified LND deactivation or removal.
