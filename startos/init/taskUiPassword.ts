import { resetPassword } from '../actions/resetPassword'
import { uiPasswordConfigured } from '../fileModels/config.json'
import { manifest } from '../manifest'
import { sdk } from '../sdk'
import { runConfigWriter } from '../utils'

// The web interface must not be exported without a credential hash.
export const initializeUiPassword = sdk.setupOnInit(async (effects) => {
  await runConfigWriter(effects, { command: 'ensure' })
})

export const taskUiPassword = sdk.setupOnInit(async (effects) => {
  if (await uiPasswordConfigured.const(effects)) {
    await sdk.action.clearTask(effects, `${manifest.id}:${resetPassword.id}`)
    return
  }

  await sdk.action.createOwnTask(effects, resetPassword, 'critical', {
    reason: 'Create the admin password for the BOLT12 Pay web interface',
  })
})
