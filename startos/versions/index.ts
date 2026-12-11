import { VersionGraph } from '@start9labs/start-sdk'
import { current } from './current'
import { v_0_4_4_1 } from './v0.4.4_1'

export const versionGraph = VersionGraph.of({
  current,
  other: [v_0_4_4_1],
})
