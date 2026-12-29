<p align="center">
  <img src="icon.png" alt="BOLT12 Pay Logo" width="21%">
</p>

# BOLT12 Pay on StartOS

> Everything not listed in this document should behave the same as upstream
> BOLT12 Pay. If a feature, setting, or behavior is not mentioned here, the
> upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[BOLT12 Pay](https://github.com/Alex71btc/lndk-pay) supports LND with LNDK, Phoenixd, or both. This package manages optional access to the LND node on the same server and lets the operator set the public URL.

- **Upstream repo:** <https://github.com/Alex71btc/lndk-pay>
- **Wrapper repo:** <https://github.com/Start9-Community/bolt12-pay-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Android Companion Notifications](#android-companion-notifications)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The package adds a StartOS entrypoint and config writer to the upstream app image, which includes LNDK and the Khatru relay.

| Property      | Value                                                 |
| ------------- | ----------------------------------------------------- |
| Image         | Extends digest-pinned `alex71btc/bolt12-pay`           |
| Architectures | x86_64, aarch64                                       |
| Entrypoint    | `docker_entrypoint.sh` runs `start.sh`                 |

| Subcontainer     | Purpose                                  |
| ---------------- | ---------------------------------------- |
| `bolt12-pay-sub` | The only daemon — the one to `attach` to |

The web app serves the interface in every mode. It starts the bundled LNDK process on loopback only while the LND integration is active and the node can be verified.

## Volume and Data Layout

Two volumes, and only one of them is mounted into the container.

| Volume              | Mount Point | Purpose                                                                                 |
| ------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `main`              | `/data`     | App configuration, secrets, NWC connections and budgets, and LNDK's data                |
| `startos`           | not mounted | Package state — the chosen primary URL                                                |
| LND's `public` (ro) | `/mnt/lnd`  | Optional access to LND's `admin/` tier: TLS certificate and admin macaroon              |

The split matters: `startos` holds a value the _package_ owns and the application must never see directly, so it is deliberately kept out of the container. What reaches the app is the derived environment, not the file.

## File Models

Two models.

| File                   | Format | Modelled                                         | Written by                                        |
| ---------------------- | ------ | ------------------------------------------------ | ------------------------------------------------- |
| `store.json`           | JSON   | Primary URL                                        | Set Primary URL                                  |
| `config.json` (`main`) | JSON   | UI password hash, pending marker, LND access state | The application, StartOS init and password reset |

### `config.json`

The application's own configuration at `/data/config.json`. StartOS uses upstream's backend initializer when the config is missing. It creates or resets `ui_password_hash` through a temporary subcontainer running `/app/startos_config.py`, using upstream's stable `.config.json.lock` inode and atomic JSON replacement. Never delete the lock file or write this file with `FileHelper.merge`.

Before exporting the interface, init installs a hash of an undisclosed random password if no credential exists. The hash and its `startos_ui_password_pending` marker are backed up together. The package uses this file to decide whether to prompt for password creation and whether to ask for confirmation before replacing a password. Upgrading an install still awaiting its first password transfers the legacy flag into the config. Existing hashes are preserved, including legacy SHA-256 hashes that the app migrates on login.

Reset replaces the hash with a fresh Argon2id hash and clears the pending marker in the same write. StartOS passes the password to the helper on stdin and returns it only via the masked action result. The package does not set `PAY_UI_PASSWORD`.

### `store.json`

It records `primaryUrl` — one of this service's own non-local addresses, chosen by the user. `main` reads it reactively through the primary-URL helper's `bestUsable`, so setting it restarts the service with the new value. If the chosen hostname moves to another port, `bestUsable` follows it; if the hostname is no longer one of the interface's addresses, it yields nothing and the four variables below are omitted.

**The package retains four compatibility environment variables:** the LNURL base URL, its bare domain, and the LNURL and BIP353 addresses built from that domain. They are **defaults** — the application's own admin settings still override them — so a value set in-app and a value set here can disagree, and the in-app one wins.

If both the explicitly selected URL and its currently usable URL describe the same public HTTPS hostname with the default port, the package also supplies a base-domain suggestion to Setup. BOLT12 Pay validates the hint independently; it does not overwrite existing configuration, and saving is explicit. Local, onion, IP, malformed and non-default-port origins do not provide this extra hint.

A malformed URL yields nothing rather than a broken environment: the derivation parses the value and returns an empty set if it cannot.

Everything else the application configures, it configures itself, inside the web interface, on the `main` volume. The package models none of it.

## Dependencies

LND is an optional dependency enabled by the LND access state in the app config.

| Dependency | Required | Health checks required | Mounted                                           | Why                               |
| ---------- | -------- | ---------------------- | ------------------------------------------------- | --------------------------------- |
| LND        | Optional | `lnd`                  | `public` (`admin/` tier), read-only at `/mnt/lnd` | Creating and paying BOLT12 offers |

When access is requested, the package resolves LND REST and gRPC over the internal bridge. It mounts the credential tier once both addresses are available. Until then the web interface and any Phoenixd connection are available. Remove revokes the package dependency and rebuilds the container without the LND mount.

**BOLT12 needs onion messages on LND**, which LND advertises natively from 0.21 onward. The dependency range admits only such versions, so the package configures nothing on LND.

## Network Access and Interfaces

BOLT12 Pay exports separate web and relay client interfaces.

| Interface        | Id      | Type | Port  | Protocol  | Purpose                                    |
| ---------------- | ------- | ---- | ----- | --------- | ------------------------------------------ |
| Web UI           | `ui`    | ui   | 8081  | HTTP      | BOLT12 Pay web interface                   |
| Integrated Relay | `relay` | api  | 18476 | WebSocket | Nostr Wallet Connect and Zap delivery      |

The Web UI uses the `main` MultiHost. Once a primary URL is chosen, **Open UI** prefers that address when StartOS considers it reachable from the current session; an onion origin, for example, is used only from a Tor session.

The `relay` MultiHost publishes only the client listener. The separate relay runtime listener stays on loopback. The app controls whether the client listener runs; it starts disabled on a fresh install. The app also owns the NWC client address and its verification, independently of the Web UI's primary URL.

LNURL and Lightning Address need a publicly resolvable Web UI address for payment senders outside the local network. [Set Primary URL](#actions) chooses the address BOLT12 Pay advertises for that purpose, not the relay address.

### BIP353 DNSSEC resolution

Outgoing BIP353 payments use local DNSSEC validation. On StartOS, DNS
queries for this validator are transported through authenticated DNS over
TLS (DoT), using Cloudflare's resolver by default. This accommodates
StartOS networking restrictions without delegating DNSSEC validation
to the remote resolver.

The resolver can observe queried DNS names. TLS certificate validation
is mandatory and there is no plaintext DNS fallback for this transport.

Advanced deployment settings are available through environment variables;
the current StartOS package does not expose a resolver selector in its UI.

See the upstream documentation for the unsigned-domain compatibility
option and its security limitations.

## Nostr sign-in and encrypted Zap messages

The wrapper enables secure session cookies for the StartOS HTTPS interface. Use a trusted HTTPS address for QR and bunker remote signers. Nostr sign-in is separate from the admin login. For unattended encrypted Zap messages, configure a dedicated NIP-46 signer or personal notification key in Zap notifications; the external signer must be reachable and authorized. No new StartOS interface is required.

## Android Companion Notifications

BOLT12 Pay can send optional end-to-end encrypted incoming-payment notifications to its signed Android Companion. The feature uses the existing Web UI interface and adds no StartOS interface, port, daemon or dependency. No Google or Firebase service is embedded.

StartOS uses the direct Companion pairing path. Pairing requires the Web UI to have a public HTTPS address that the Android device and the selected UnifiedPush distributor can reach.

One-time pairing tokens expire after ten minutes and are stored only as hashes. After pairing, the device receives a separate random credential while the server stores only its hash. The VAPID private key uses the existing LND-bound encrypted secret store.

Paired devices, push subscriptions and pending notification deliveries live with the application data on the `main` volume under `/data`. They survive service restarts and package upgrades and are included in the volume backup. Delivery uses bounded retries and duplicate protection; expired or invalid endpoints are disabled automatically.

Private payment comments are optional and disabled in the Companion by default. Eligible comments are sanitized and bounded before encryption. Payment hashes, invoices, raw memos, counterparties, Nostr events and NWC connection data are not sent to Android. Secure lock screens receive only a generic incoming-payment notification.

## Installation and First-Run Flow

Run **Create UI Password**, start the service and choose a mode in the web interface. Fresh installs start without LND access. Updates and restores continue to use the saved backend state, with legacy StartOS installs retaining their LND integration.

LNURL and Lightning Address are **opt-in**: the package does not force a primary URL at install, because a server with no public address has no honest value to choose. Set one when — and if — the user wants to receive payments at an address.

## Actions

Two actions.

### Create UI Password / Reset UI Password

Generates the admin password for the web interface, writes its hash to `config.json`, and shows the password. The action is **Create UI Password** during setup and **Reset UI Password** when a password is already configured.

- **When to run it:** on install (the critical task), and whenever the password is lost.
- **What it changes:** Replaces `ui_password_hash` and clears `startos_ui_password_pending` in `config.json`. The application reads the hash on every check. Existing browser sessions and NWC admin unlocks are revoked on their next request without a restart. Existing NWC connections and paired devices are not removed. The action can be retried if the configuration is busy or its result was not received.
- **Cost:** immediate; runs whether or not the service is running.
- **Repeat safety:** each run replaces the password — including one set in the web interface — so it asks for confirmation once a password exists.
- **Output:** the password, masked and copyable.

### Set Primary URL

Chooses which of this service's non-local addresses to advertise as the LNURL and Lightning Address base. Run it after adding a public domain, and again if that domain changes.

- **What it changes:** `primaryUrl` in the package store, and through it the four compatibility variables and, for an eligible public HTTPS URL, the optional base-domain hint on the next start.
- **Cost:** if the service is running, it restarts to apply the new value.
- **Repeat safety:** idempotent; the last choice wins.
- **Input:** a dropdown of the service's current non-local addresses, with nothing preselected. **If the service has no non-local addresses the dropdown is empty** — that is a missing domain, not a broken action.
- **Choose a clearnet or custom-domain address.** Tor and `.local` will not resolve for whoever is trying to pay you.
- **It is not the last word.** The application's own admin settings override these values.

## Tasks

Two.

| Task               | Severity   | Raised when                                            | Cleared when                                   |
| ------------------ | ---------- | ------------------------------------------------------ | ---------------------------------------------- |
| Create UI Password | `critical` | No real admin password is in place yet                 | A real admin password replaces the locked one |
| Set Primary URL    | `critical` | A previously chosen primary URL is no longer available | The action runs, or the chosen address returns |

Create UI Password is raised on every install, and on an existing install that never set a password; it is not raised where a password already exists.

**Set Primary URL is never raised on a fresh install** — only when a URL that _was_ set has since disappeared, typically because a custom domain was removed. That is the case worth interrupting for: the address the package advertised no longer resolves, which fails silently for senders and is invisible from the operator's side.

A user who has never set a primary URL sees no task, because there is nothing to repair.

## Health Checks

One check, on the only daemon.

| Check     | Displayed as    | Method                 |
| --------- | --------------- | ---------------------- |
| `primary` | "Web Interface" | Port 8081 is listening |

A green check confirms the web listener, not Lightning or relay connectivity. Check Relay Manager for relay status and the service logs for LNDK failures.

## Backups and Restore

The `main` volume is copied wholesale — `sdk.Backups.ofVolumes('main')`. That is the app's configuration (the admin password's hash included), its secrets, and LNDK's data, so the admin password survives a restore.

**The `startos` volume is not in the backup**, so the chosen primary URL does not survive a restore. On a restored server the LNURL and Lightning Address settings fall back to whatever the application itself holds, and Set Primary URL has to be run again if the address matters.

LND's credentials are not backed up here either — they belong to LND and are re-mounted from it on restore.

## Limitations and Differences

1. **The primary URL is not backed up.** It lives on the `startos` volume, which is outside the backup, so it must be set again after a restore.
2. **LNURL and Lightning Address need a publicly resolvable address.** Tor and `.local` cannot serve them, whatever is selected.
3. **The package's URL settings are defaults only** — the application's own admin settings override them.
4. **Mainnet only.** LNDK is pinned to Bitcoin mainnet (`LNDK_NETWORK=bitcoin`).
5. **LNDK and the integrated relay are not health-checked by StartOS.** Only the web interface is.

---

## Quick Reference for AI Consumers

```yaml
package_id: bolt12-pay
image: alex71btc/bolt12-pay # extended by ./Dockerfile
architectures:
  - x86_64
  - aarch64
subcontainers:
  - bolt12-pay-sub
volumes:
  main: /data
  startos: not mounted into the container # holds store.json
file_models:
  - store.json # on the startos volume: primaryUrl
  - config.json # on main, including the backed-up credential and backend lifecycle state
startos_managed_env_vars:
  - LND_REST_URL # resolved from lnd; omitted until lnd binds
  - LND_GRPC_ADDRESS # resolved from lnd; omitted until lnd binds
  - LNURL_BASE_URL
  - LNURL_BASE_DOMAIN
  - PUBLIC_LNURL_ADDRESS
  - PUBLIC_BIP353_ADDRESS
  - BOLT12_PAY_STARTOS_PRIMARY_URL # optional public HTTPS origin hint
  - BOLT12_PAY_RELAY_NETWORK
  - BOLT12_PAY_RELAY_CLIENT_BIND
  - BOLT12_PAY_RELAY_CLIENT_PORT
  - BOLT12_PAY_RELAY_PROXY_INTERFACE
dependencies:
  - lnd # optional, kind: running, read-only public admin tier at /mnt/lnd when requested
interfaces:
  ui: { type: ui, port: 8081 }
  relay: { type: api, port: 18476 }
actions:
  - reset-password # Create UI Password / Reset UI Password
  - set-primary-url
tasks:
  - { action: reset-password, severity: critical } # until a real admin password exists
  - { action: set-primary-url, severity: critical } # only when a set URL disappears
health_checks:
  - primary # displayed "Web Interface"
```
