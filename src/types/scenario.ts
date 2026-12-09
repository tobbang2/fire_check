/**
 * 소방시설 자체점검 추론 시뮬레이터 — 시나리오 스키마
 *
 * 사고 흐름(감별진단 모델):
 *   초기 단서(Clue) → 의심 가설(Hypothesis) → 표적 점검(InspectionPoint) → 최종 판정(Verdict)
 *
 * 새 시나리오는 이 파일의 `Scenario` 형태를 따르는 데이터 파일 하나만 추가하면 된다.
 * 현장 그림은 `diagram` 키로 렌더러를 고르고, 모든 상태 변화는 `VisualStatePatch` 로 기술한다.
 */

/* ───────────────────────── 현장 상태(좌측 패널) ───────────────────────── */

export type LampState = 'on' | 'off' | 'blink'
export type LampTone = 'red' | 'amber' | 'green'
export type ValvePosition = 'open' | 'closed' | 'partial' | 'unknown'
/** flow: 유수 중 / pressurized: 가압 정지 / low: 압력 미형성 / unknown: 미확인 */
export type PipeState = 'flow' | 'pressurized' | 'low' | 'unknown'
/** 압력스위치·탬퍼스위치 등 신호 기기 상태 */
export type SwitchState = 'normal' | 'activated' | 'fault' | 'unknown'
export type PumpState = 'running' | 'stopped'
export type Tone = 'info' | 'ok' | 'warn' | 'fault'

/** 수신기(R형) 미니 표시등 정의 */
export interface LampDef {
  id: string
  label: string
  tone: LampTone
}

/** 압력계·연성계 정의 */
export interface GaugeDef {
  id: string
  label: string
  unit: 'MPa' | 'V'
  min: number
  max: number
  /** 정상 범위(눈금판에 녹색 호로 표시) */
  normal?: [number, number]
}

/** 계통도 위 말풍선 주석 */
export interface Annotation {
  text: string
  tone: Tone
}

/** 특정 시점의 현장 상태 스냅샷 */
export interface VisualState {
  lamps: Record<string, LampState>
  /** null = 아직 확인하지 않은 계기 */
  gauges: Record<string, number | null>
  valves: Record<string, ValvePosition>
  pipes: Record<string, PipeState>
  switches: Record<string, SwitchState>
  pumps: Record<string, PumpState>
  annotations: Record<string, Annotation>
  /** 현재 점검원이 서 있는/주목하는 기기 id */
  focus: string[]
}

/** 점검 행동이 현장 상태에 가하는 변경분(부분 병합). annotations 값에 null 을 주면 삭제. */
export interface VisualStatePatch {
  lamps?: Partial<Record<string, LampState>>
  gauges?: Partial<Record<string, number | null>>
  valves?: Partial<Record<string, ValvePosition>>
  pipes?: Partial<Record<string, PipeState>>
  switches?: Partial<Record<string, SwitchState>>
  pumps?: Partial<Record<string, PumpState>>
  annotations?: Partial<Record<string, Annotation | null>>
  /** 지정 시 focus 를 통째로 교체 */
  focus?: string[]
}

/* ───────────────────────── 추론 Deck(우측 패널) ───────────────────────── */

export interface Clue {
  id: string
  text: string
  tone: Tone
  /** 이 단서를 만든 점검 포인트(초기 단서는 없음) */
  sourceInspectionId?: string
}

export interface Hypothesis {
  id: string
  /** 버튼용 짧은 이름 */
  shortLabel: string
  /** 정식 가설 서술 */
  label: string
  /** 이 가설이 맞다면 관찰될 것으로 예상되는 현상 */
  expectation: string
}

/** 점검 결과가 특정 가설에 대해 갖는 의미 */
export type EvidenceEffect = 'rules_out' | 'supports' | 'confirms'

export interface Evidence {
  hypothesisId: string
  effect: EvidenceEffect
}

export interface InspectionPoint {
  id: string
  label: string
  /** 점검 위치(펌프실, 알람밸브실 등) */
  location: string
  /** 소모 시간(분) */
  timeCostMin: number
  /** 어떤 가설을 검증하는 표적 점검인지 */
  targetHypothesisIds: string[]
  /** 실행 시 현장 상태 변화 */
  effect: VisualStatePatch
  /** 실행 시 추가되는 단서 */
  finding: Clue
  /** 디브리핑용: 이 결과가 각 가설에 주는 의미 */
  evidence: Evidence[]
}

/* ───────────────────────── 최종 판정 ───────────────────────── */

export interface RegulationRef {
  /** 예: 'NFTC 103' */
  code: string
  /** 조항 표기(예: '2.5.16') — 고시 개정으로 번호가 바뀔 수 있음 */
  clause: string
  title: string
  summary: string
}

export interface RulingOption {
  id: string
  label: string
}

export interface ExpertStep {
  hypothesisId: string
  inspectionId: string
  reasoning: string
}

export interface Verdict {
  correctHypothesisId: string
  rootCause: string
  /** 법령 판정 선택지 */
  rulingOptions: RulingOption[]
  correctRulingId: string
  /** 베테랑 점검원의 최단 추론 경로 */
  expertPath: {
    opening: string
    steps: ExpertStep[]
  }
  regulations: RegulationRef[]
  correctiveActions: string[]
  /** 조치 완료 후 현장 상태(디브리핑 시 좌측 패널에 재생) */
  resolvedEffect: VisualStatePatch
  /** 기준 인용에 대한 주의 문구 */
  regulationNote?: string
}

/* ───────────────────────── 시나리오 ───────────────────────── */

/** 좌측 계통도 렌더러 키. 새 설비 유형은 여기 추가 후 diagrams 레지스트리에 등록. */
export type DiagramKind = 'sprinkler-wet' | 'fire-detector'

export interface Scenario {
  id: string
  /** 예: '기계·수계' */
  domain: string
  title: string
  summary: string
  /** 수신기 이름(표시용) */
  panelName: string
  diagram: DiagramKind
  lamps: LampDef[]
  gauges: GaugeDef[]
  initialState: VisualState
  initialClues: Clue[]
  hypotheses: Hypothesis[]
  inspectionPoints: InspectionPoint[]
  verdict: Verdict
}
