import { utils } from '@start9labs/start-sdk'
import { uiPasswordConfigured } from '../fileModels/config.json'
import { sdk } from '../sdk'
import { runConfigWriter } from '../utils'

export const resetPassword = sdk.Action.withoutInput(
  'reset-password',

  async ({ effects }) => {
    const isSet = await uiPasswordConfigured.const(effects)
    return {
      name: isSet ? 'Reset UI Password' : 'Create UI Password',
      description: isSet
        ? 'Generate a new admin password for the BOLT12 Pay web interface'
        : 'Generate the admin password for the BOLT12 Pay web interface',
      warning: isSet
        ? 'Replaces the current admin password and signs out browser sessions and NWC admin unlocks. Existing NWC connections and paired devices are not removed.'
        : null,
      allowedStatuses: 'any',
      group: null,
      visibility: 'enabled',
    }
  },

  async ({ effects }) => {
    const password = utils.getDefaultString({
      charset: 'a-z,A-Z,0-9',
      len: 32,
    })
    await runConfigWriter(effects, { command: 'reset', password })

    return {
      version: '1',
      title: 'BOLT12 Pay Admin Password',
      message:
        'Use this password to sign in to the BOLT12 Pay web interface. Save it to a password manager.',
      result: {
        type: 'single',
        value: password,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
