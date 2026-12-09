import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { taskSetPrimaryUrl } from './taskSetPrimaryUrl'
import { taskUiPassword } from './taskUiPassword'
import { runConfigWriter } from '../configWriter'

const seedBackendSetup = sdk.setupOnInit(async (effects, kind) => {
  if (kind !== 'install') return
  await runConfigWriter(effects, 'seed')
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
