import { depLndDescription } from './manifest/i18n'
import { lndAccessRequested } from './fileModels/config.json'
import { sdk } from './sdk'

export const lndVersionRange = '>=0.21.6-beta:3'

const lnd = sdk.Dependency.optional('lnd', {
  description: depLndDescription,
  metadata: {
    title: 'LND',
    icon: 'https://raw.githubusercontent.com/Start9Labs/lnd-startos/6a24e93761aa9046d427d0e62021defcaf9b47f3/icon.svg',
  },
  versionRange: lndVersionRange,
  kind: 'running',
  healthChecks: ['lnd'],
  enabled: async ({ effects }) =>
    (await lndAccessRequested.const(effects)) === true,
}).withInit(async (effects) => {
  // Earlier versions raised this onion-messages task against pre-0.21 LND.
  await sdk.action.clearTask(effects, 'lnd:autoconfig')
})

export const dependencies = sdk.Dependencies.of().addDependency(lnd)
