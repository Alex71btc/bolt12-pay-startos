import { ExtendedVersion, VersionRange } from '@start9labs/start-sdk'
import { lndVersionRange } from './dependencies'
import { sdk } from './sdk'
import { i18n } from './i18n'
import { primaryUrl } from './primaryUrl'
import { storeJson } from './fileModels/store.json'
import {
  lndBridgeEnv,
  lnurlEnv,
  relayPort,
  startosPrimaryDomainEnv,
  uiPort,
} from './utils'
import { lndAccessRequested } from './fileModels/config.json'

const compatibleLnd = VersionRange.parse(lndVersionRange)

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting BOLT12 Pay!'))

  // Feed the user-selected primary URL to the app as its native LNURL/BIP353
  // env defaults. Re-runs main when the "Set Primary URL" action changes it.
  const url = await primaryUrl.bestUsable(effects).const()
  const selectedUrl = await storeJson.read((s) => s.primaryUrl).const(effects)

  // LND's `lnd.startos` DNS name is gone in 2.0; resolve its REST + gRPC over
  // the LXC bridge and hand them to start.sh. Re-runs main if either moves.
  const requested = await lndAccessRequested.const(effects)
  // Earlier LND versions have a public volume without its admin tier.
  const hasCredentialTier =
    requested &&
    (await sdk
      .getServiceManifest(effects, 'lnd', (m) =>
        Boolean(
          m &&
          m.volumes.includes('public') &&
          compatibleLnd.satisfiedBy(ExtendedVersion.parse(m.version)),
        ),
      )
      .const())
  const addresses = hasCredentialTier ? await lndBridgeEnv(effects) : {}
  const ready = Boolean(addresses.LND_REST_URL && addresses.LND_GRPC_ADDRESS)
  const lndEnv = ready ? addresses : {}
  const mainMount = sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })
  const mounts = ready
    ? mainMount.mountDependency({
        dependencyId: 'lnd',
        volumeId: 'public',
        subpath: 'admin',
        mountpoint: '/mnt/lnd',
        readonly: true,
      })
    : mainMount

  return sdk.Daemons.of(effects).addDaemon('primary', {
    subcontainer: sdk.SubContainer.of(
      effects,
      { imageId: 'main' },
      mounts,
      'bolt12-pay-sub',
    ),
    exec: {
      command: ['/usr/local/bin/docker_entrypoint.sh'],
      env: {
        ...lndEnv,
        ...lnurlEnv(url),
        ...startosPrimaryDomainEnv(selectedUrl, url),
        BOLT12_PAY_RELAY_NETWORK: '1',
        BOLT12_PAY_RELAY_CLIENT_BIND: '0.0.0.0',
        BOLT12_PAY_RELAY_CLIENT_PORT: String(relayPort),
        BOLT12_PAY_RELAY_PROXY_INTERFACE: '1',
      },
    },
    ready: {
      display: i18n('Web Interface'),
      fn: () =>
        sdk.healthCheck.checkPortListening(effects, uiPort, {
          successMessage: i18n('The web interface is ready'),
          errorMessage: i18n('The web interface is not ready'),
        }),
    },
    requires: [],
  })
})
