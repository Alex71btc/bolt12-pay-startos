import { resetPassword } from '../actions/resetPassword'
import { runConfigWriter } from '../configWriter'
import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'

export const taskUiPassword = sdk.setupOnInit(async (effects) => {
  const isSet = await storeJson.read((s) => s.uiPasswordSet).const(effects)
  // Check and seed under the application's cross-process configuration lock.
  const status = await runConfigWriter(effects, 'ensure')
  if (status !== 'existing' && status !== 'pending') {
    throw new Error('Unexpected BOLT12 Pay password initialization status')
  }
  if (status === 'existing' && isSet !== false) {
    // An existing real password survives missing package state on restores.
    if (!isSet) await storeJson.merge(effects, { uiPasswordSet: true })
    return
  }

  await storeJson.merge(effects, { uiPasswordSet: false })
  await sdk.action.createOwnTask(effects, resetPassword, 'critical', {
    reason: 'Create the admin password for the BOLT12 Pay web interface',
  })
})
