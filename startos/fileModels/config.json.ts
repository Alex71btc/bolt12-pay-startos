import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// Read-only model. All package writes use the upstream transaction helper.
const shape = z.looseObject({
  ui_password_hash: z.string().optional().catch(undefined),
  startos_ui_password_pending: z.literal(true).optional().catch(undefined),
  lightning_backend: z
    .looseObject({
      lifecycle_version: z.literal(1).optional(),
      active: z.string().nullable().optional(),
      lnd: z
        .looseObject({
          access_requested: z.boolean().optional(),
          removed: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
})

const configJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: '/config.json' },
  shape,
)

export const uiPasswordConfigured = configJson.read(
  (config) =>
    Boolean(config.ui_password_hash?.trim()) &&
    !config.startos_ui_password_pending,
)

export const lndAccessRequested = configJson.read((config) => {
  const backend = config.lightning_backend
  const lnd = backend?.lnd
  // Legacy StartOS releases always had LND attached. A missing config file
  // (including a failed read) does not grant access.
  return (
    lnd?.access_requested ??
    (backend?.lifecycle_version === undefined && lnd?.removed !== true)
  )
})
