import { T } from '@start9labs/start-sdk'
import {
  controlHostId,
  gRPCHostId,
  gRPCPort,
  restPort,
} from 'lnd-startos/startos/interfaces'
import { sdk } from './sdk'

export const uiPort = 8081
export const relayPort = 18476

// Host id (the `sdk.MultiHost.of` group) carrying the ui interface — distinct
// from the interface id exported on it.
export const uiHostId = 'main'
export const uiInterfaceId = 'ui'

/**
 * LND's REST + gRPC addresses over the LXC bridge, injected into start.sh as
 * LND_REST_URL / LND_GRPC_ADDRESS. The mounted `tls.cert` validates both legs:
 * it is a fullchain ending in the StartOS root CA, which also signed what the
 * proxy presents on REST. LND's REST/gRPC bindings appear only once its wallet
 * macaroon exists, so each address resolves null until the first unlock — the env var is
 * omitted meanwhile (start.sh blocks on its own cert/macaroon wait and the
 * health check stays red until LND is reachable), and the `.const()` heals main
 * onto the real address (one restart) when LND binds.
 */
export async function lndBridgeEnv(
  effects: T.Effects,
): Promise<Record<string, string>> {
  const rest = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'lnd',
      hostId: controlHostId,
      internalPort: restPort,
    })
    .const()
  const grpc = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'lnd',
      hostId: gRPCHostId,
      internalPort: gRPCPort,
    })
    .const()
  return {
    ...(rest && { LND_REST_URL: `https://${rest}` }),
    ...(grpc && { LND_GRPC_ADDRESS: `https://${grpc}` }),
  }
}

/**
 * Map the StartOS primary URL onto the app's native LNURL / BIP353 env vars.
 * Upstream reads these as defaults; the in-app admin config still overrides
 * them. Returns {} when no primary URL is set.
 */
export function lnurlEnv(
  primaryUrl: string | null | undefined,
): Record<string, string> {
  if (!primaryUrl) return {}
  const url = primaryUrl.trim().replace(/\/+$/, '')
  let host = ''
  try {
    host = new URL(url).hostname.toLowerCase()
  } catch {
    return {}
  }
  return {
    LNURL_BASE_URL: url,
    LNURL_BASE_DOMAIN: host,
    PUBLIC_LNURL_ADDRESS: `lnurl@${host}`,
    PUBLIC_BIP353_ADDRESS: `bolt12@${host}`,
  }
}

// The application performs its own stricter validation (including the PSL).
// No probing, DNS lookup, or persistent configuration belongs here.
function eligibleHost(value: string | null | undefined): string | null {
  if (
    !value ||
    !/^https:\/\/[^/?#\s\\%@]+\/?$/i.test(value) ||
    /:(?:\/)?$/.test(value)
  )
    return null
  try {
    const origin = new URL(value)
    const host = origin.hostname.toLowerCase().replace(/\.$/, '')
    if (
      origin.protocol !== 'https:' ||
      origin.port ||
      !host.includes('.') ||
      !host
        .split('.')
        .every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)) ||
      !/^[a-z]/.test(host.split('.').at(-1) || '') ||
      [
        'local',
        'localhost',
        'internal',
        'lan',
        'home',
        'onion',
        'test',
        'invalid',
        'example',
        'localdomain',
        'alt',
        'arpa',
      ].includes(host.split('.').at(-1) || '') ||
      origin.username ||
      origin.password ||
      origin.pathname !== '/'
    )
      return null
    return host
  } catch {
    return null
  }
}

// bestUsable has fallback:false, but can follow a chosen hostname to another
// scheme/port. Require both the persisted choice and the current offered URL
// to qualify, and never replace the four existing compatibility variables.
export function startosPrimaryDomainEnv(
  selected: string | null | undefined,
  effective: string | null | undefined,
): Record<string, string> {
  const chosen = eligibleHost(selected)
  const current = eligibleHost(effective)
  return chosen && current && chosen === current
    ? { BOLT12_PAY_STARTOS_PRIMARY_URL: `https://${current}` }
    : {}
}

type ConfigOperation =
  | { command: 'ensure' | 'mark-legacy-pending' }
  | { command: 'reset'; password: string }

export async function runConfigWriter(
  effects: T.Effects,
  operation: ConfigOperation,
): Promise<void> {
  const mounts = sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })
  try {
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      mounts,
      'bolt12-pay-config-writer',
      (sub) =>
        sub.execFail(['python', '/app/startos_config.py', operation.command], {
          input: operation.command === 'reset' ? operation.password : undefined,
        }),
    )
  } catch {
    throw new Error('BOLT12 Pay configuration operation failed. Please retry.')
  }
}
