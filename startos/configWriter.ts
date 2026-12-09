import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'

// Only mount the app's own data. No LND credentials or daemon are needed.
// The helper uses upstream config.update_raw_config and its stable flock inode.
export async function runConfigWriter(
  effects: T.Effects,
  command: 'seed' | 'ensure' | 'reset',
  password?: string,
): Promise<string> {
  const mounts = sdk.Mounts.of().mountVolume({
    volumeId: 'main',
    subpath: null,
    mountpoint: '/data',
    readonly: false,
  })

  try {
    let output = ''
    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'main' },
      mounts,
      'bolt12-pay-config-writer',
      async (sub) => {
        const result = await sub.exec(
          ['python', '/app/startos_config.py', command],
          {
            env: {
              APP_CONFIG_PATH: '/data/config.json',
              ...(password === undefined
                ? {}
                : { BOLT12_PAY_STARTOS_RESET_PASSWORD: password }),
            },
          },
        )
        if (result.exitCode !== 0)
          throw new Error('Configuration writer failed')
        output = String(result.stdout).trim()
      },
    )
    return output
  } catch {
    // Do not surface SDK errors which might include execution parameters.
    throw new Error('BOLT12 Pay configuration operation failed. Please retry.')
  }
}
