import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v0_3_32_1 } from './v0.3.32_1'

import { v0_4_2_0 } from './v0.4.2_0'

export const versionGraph = VersionGraph.of({
  current,
  other: [v0_3_32_1, v0_4_2_0],
})
