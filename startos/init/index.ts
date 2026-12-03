import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { taskSetPrimaryUrl } from './taskSetPrimaryUrl'
import { taskUiPassword } from './taskUiPassword'
import { configJson } from '../fileModels/config.json'

const seedBackendSetup = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install' || (await configJson.read().once())) return
  await configJson.merge(effects, {
    lightning_backend: {
      lifecycle_version: 1,
      active: null,
      lnd: { enabled: false, removed: true, access_requested: false },
    },
  })
})

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  seedBackendSetup,
  setInterfaces,
  actions,
  dependencies,
  taskSetPrimaryUrl,
  taskUiPassword,
)

export const uninit = sdk.setupUninit(versionGraph)
