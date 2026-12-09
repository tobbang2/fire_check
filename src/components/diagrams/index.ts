import type { ComponentType } from 'react'
import type { DiagramKind, GaugeDef, VisualState } from '../../types/scenario'
import FireDetectorDiagram from './FireDetectorDiagram'
import SprinklerWetDiagram from './SprinklerWetDiagram'

export interface DiagramProps {
  state: VisualState
  gauges: GaugeDef[]
}

/** 시나리오의 diagram 키 → 계통도 렌더러 */
export const diagramRegistry: Record<DiagramKind, ComponentType<DiagramProps>> = {
  'sprinkler-wet': SprinklerWetDiagram,
  'fire-detector': FireDetectorDiagram,
}
