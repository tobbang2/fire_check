import type {
  Annotation,
  Clue,
  InspectionPoint,
  Scenario,
  VisualState,
  VisualStatePatch,
} from '../types/scenario'

/* ───────────── 상태 병합 ───────────── */

function mergeRecord<T>(base: Record<string, T>, patch?: Partial<Record<string, T>>): Record<string, T> {
  if (!patch) return base
  const next = { ...base }
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) next[k] = v as T
  }
  return next
}

export function applyPatch(state: VisualState, patch: VisualStatePatch): VisualState {
  const annotations: Record<string, Annotation> = { ...state.annotations }
  if (patch.annotations) {
    for (const [k, v] of Object.entries(patch.annotations)) {
      if (v === null) delete annotations[k]
      else if (v !== undefined) annotations[k] = v
    }
  }
  return {
    lamps: mergeRecord(state.lamps, patch.lamps),
    gauges: mergeRecord(state.gauges, patch.gauges),
    valves: mergeRecord(state.valves, patch.valves),
    pipes: mergeRecord(state.pipes, patch.pipes),
    switches: mergeRecord(state.switches, patch.switches),
    pumps: mergeRecord(state.pumps, patch.pumps),
    annotations,
    focus: patch.focus ?? state.focus,
  }
}

/* ───────────── 시뮬레이션 상태 ───────────── */

export type Phase = 'investigate' | 'verdict' | 'debrief'

export interface LogEntry {
  inspectionId: string
  /** 점검 당시 선택돼 있던 가설 */
  hypothesisId: string | null
  /** 점검 종료 시각(누적 분) */
  atMin: number
}

export interface SimState {
  phase: Phase
  selectedHypothesisId: string | null
  /** 사용자가 직접 배제 표시한 가설 */
  excluded: string[]
  log: LogEntry[]
  elapsedMin: number
  visual: VisualState
  clues: Clue[]
  latestClueId: string | null
  finalHypothesisId: string | null
  finalRulingId: string | null
}

export type SimAction =
  | { type: 'selectHypothesis'; id: string }
  | { type: 'toggleExclude'; id: string }
  | { type: 'inspect'; id: string }
  | { type: 'goVerdict' }
  | { type: 'backToInvestigate' }
  | { type: 'chooseFinal'; id: string }
  | { type: 'chooseRuling'; id: string }
  | { type: 'submitVerdict' }
  | { type: 'reset' }

export function initSim(s: Scenario): SimState {
  return {
    phase: 'investigate',
    selectedHypothesisId: null,
    excluded: [],
    log: [],
    elapsedMin: 0,
    visual: s.initialState,
    clues: s.initialClues,
    latestClueId: null,
    finalHypothesisId: null,
    finalRulingId: null,
  }
}

export function findInspection(s: Scenario, id: string): InspectionPoint | undefined {
  return s.inspectionPoints.find((p) => p.id === id)
}

export function createReducer(s: Scenario) {
  return function reducer(state: SimState, action: SimAction): SimState {
    switch (action.type) {
      case 'selectHypothesis':
        return {
          ...state,
          selectedHypothesisId: state.selectedHypothesisId === action.id ? null : action.id,
        }
      case 'toggleExclude': {
        const has = state.excluded.includes(action.id)
        return {
          ...state,
          excluded: has ? state.excluded.filter((x) => x !== action.id) : [...state.excluded, action.id],
        }
      }
      case 'inspect': {
        if (state.phase !== 'investigate') return state
        const point = findInspection(s, action.id)
        if (!point || state.log.some((l) => l.inspectionId === point.id)) return state
        const elapsedMin = state.elapsedMin + point.timeCostMin
        return {
          ...state,
          elapsedMin,
          visual: applyPatch(state.visual, point.effect),
          clues: [...state.clues, point.finding],
          latestClueId: point.finding.id,
          log: [...state.log, { inspectionId: point.id, hypothesisId: state.selectedHypothesisId, atMin: elapsedMin }],
        }
      }
      case 'goVerdict':
        return { ...state, phase: 'verdict' }
      case 'backToInvestigate':
        return { ...state, phase: 'investigate' }
      case 'chooseFinal':
        return { ...state, finalHypothesisId: action.id }
      case 'chooseRuling':
        return { ...state, finalRulingId: action.id }
      case 'submitVerdict':
        if (!state.finalHypothesisId || !state.finalRulingId) return state
        return { ...state, phase: 'debrief' }
      case 'reset':
        return initSim(s)
    }
  }
}

/** 베테랑 경로 총 소요 시간 */
export function expertMinutes(s: Scenario): number {
  return s.verdict.expertPath.steps.reduce((sum, st) => sum + (findInspection(s, st.inspectionId)?.timeCostMin ?? 0), 0)
}
