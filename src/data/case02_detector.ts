import type { Scenario } from '../types/scenario'

/**
 * Case 02 — [전기·연동] 연기감지기 작동 시 수신기 화재등 점등, 현장 연동 불량
 *
 * 계통도 기기 id (fire-detector 렌더러와 공유)
 *   detector, receiver, sw-main-bell, sw-zone-bell, sw-interlock, repeater, v-out,
 *   controller, breaker, battery, bell, shutter
 * 램프 id (수신기 상단 미니 패널 + 계통도 공용)
 *   power, fire, stop-main, stop-zone, stop-interlock, comm
 * 스위치 id: sw-main-bell / sw-zone-bell / sw-interlock (수신기 전면 스위치, unknown=미확인),
 *   rp-power / rp-comm / rp-out (중계기 LED), breaker (AC 차단기: fault=OFF), battery (예비전원: fault=방전), bell (activated=명동)
 * 밸브 id: shutter (open=개방 유지 / closed=하강 완료)
 * 배관(신호선) 구간 id: line-rx(수신기→중계기), line-out(중계기→연동제어기), line-shutter(제어기→셔터), line-bell(제어기→경종)
 * 계기 id: v-out(중계기 출력 접점 전압), v-ctrl(연동제어기 예비전원 단자 전압)
 *
 * 물리 일관성: 해당 층 지구경종 회로는 중계기 출력이 연동제어기 내 릴레이 접점을 경유하도록 배선된 구조라
 * (공용 단자함), 연동제어기 전원 상실 시 셔터 하강과 경종 명동이 함께 불능이 된다.
 */
export const case02Detector: Scenario = {
  id: 'case02-detector-interlock',
  domain: '전기·연동',
  title: '연기감지기 작동 시 수신기 화재등 점등, 현장 연동 불량',
  summary:
    '오피스텔 복도 연기감지기를 시험기로 작동시키면 수신기 화재 표시는 정상 점등되나, 해당 층 지구경종이 울리지 않고 방화셔터도 하강하지 않는다.',
  panelName: 'R형 수신기 · 전면 조작부',
  diagram: 'fire-detector',

  lamps: [
    { id: 'power', label: '교류전원', tone: 'green' },
    { id: 'fire', label: '화재', tone: 'red' },
    { id: 'stop-main', label: '주경종정지', tone: 'amber' },
    { id: 'stop-zone', label: '지구경종정지', tone: 'amber' },
    { id: 'stop-interlock', label: '연동정지', tone: 'amber' },
    { id: 'comm', label: '통신이상', tone: 'amber' },
  ],

  gauges: [
    { id: 'v-out', label: '중계기 출력', unit: 'V', min: 0, max: 30, normal: [21.6, 26.4] },
    { id: 'v-ctrl', label: '연동제어기 전원', unit: 'V', min: 0, max: 30, normal: [21.6, 26.4] },
  ],

  initialState: {
    lamps: {
      power: 'on',
      fire: 'on',
      'stop-main': 'off',
      'stop-zone': 'off',
      'stop-interlock': 'off',
      comm: 'off',
    },
    gauges: { 'v-out': null, 'v-ctrl': null },
    valves: { shutter: 'open' },
    pipes: {
      'line-rx': 'unknown',
      'line-out': 'unknown',
      'line-shutter': 'unknown',
      'line-bell': 'unknown',
    },
    switches: {
      'sw-main-bell': 'unknown',
      'sw-zone-bell': 'unknown',
      'sw-interlock': 'unknown',
      'rp-power': 'unknown',
      'rp-comm': 'unknown',
      'rp-out': 'unknown',
      breaker: 'unknown',
      battery: 'unknown',
      bell: 'normal',
    },
    pumps: {},
    annotations: {
      detector: { text: '시험기 작동', tone: 'info' },
      bell: { text: '경종 무반응', tone: 'fault' },
      shutter: { text: '개방 유지 — 하강 안 됨', tone: 'fault' },
    },
    focus: ['detector'],
  },

  initialClues: [
    { id: 'c-test', tone: 'info', text: '오피스텔 복도 연기감지기에 시험기를 작동시킴.' },
    { id: 'c-fire', tone: 'ok', text: '수신기: 해당 구역 화재 표시등 점등, 화재 이력 기록 정상.' },
    { id: 'c-bell', tone: 'fault', text: '해당 층 지구경종 명동 없음.' },
    { id: 'c-shutter', tone: 'fault', text: '복도 방화셔터 개방 상태 유지 — 연동 하강 없음.' },
  ],

  hypotheses: [
    {
      id: 'h-switch',
      shortLabel: '수신기 정지 스위치 조작',
      label: '수신기 전면 지구경종·연동 정지 스위치가 정지 위치로 조작됨',
      expectation: '수신기 전면에 해당 정지 주의등이 점등돼 있고, 감지기·화재 표시는 정상이지만 모든 출력이 막혀 있어야 한다.',
    },
    {
      id: 'h-repeater',
      shortLabel: '중계기 전원·통신·출력 불량',
      label: '해당 층 중계기 전원/통신 이상 또는 출력 접점 불량',
      expectation: '수신기에 통신 이상 표시가 뜨거나, 중계기 출력단자에서 기동 전압(DC 24V)이 측정되지 않아야 한다.',
    },
    {
      id: 'h-controller',
      shortLabel: '연동제어기 전원 차단·선로',
      label: '방화셔터 연동제어기 전원 차단 또는 연동선 단선',
      expectation: '중계기 출력은 정상 송출되는데 제어기 쪽에서 신호를 받아 동작하지 못한다. 제어기 전원·도통이 비정상이어야 한다.',
    },
  ],

  inspectionPoints: [
    {
      id: 'i-switch',
      label: '수신기 전면 스위치 · 주의등 확인',
      location: '방재실 수신기',
      timeCostMin: 2,
      targetHypothesisIds: ['h-switch'],
      effect: {
        switches: { 'sw-main-bell': 'normal', 'sw-zone-bell': 'normal', 'sw-interlock': 'normal' },
        annotations: { receiver: { text: '정지 스위치 전부 정상(자동)', tone: 'ok' } },
        focus: ['sw-main-bell', 'sw-zone-bell', 'sw-interlock'],
      },
      finding: {
        id: 'f-switch',
        tone: 'ok',
        sourceInspectionId: 'i-switch',
        text: '주경종·지구경종·설비연동 스위치가 모두 "정상(자동)" 위치이고 정지 주의등 소등. 수신기 측에서 출력을 막고 있지 않음 → 스위치 조작 가설 배제.',
      },
      evidence: [{ hypothesisId: 'h-switch', effect: 'rules_out' }],
    },
    {
      id: 'i-history',
      label: '수신기 이력 · 중계기 통신 상태 확인',
      location: '방재실 수신기',
      timeCostMin: 3,
      targetHypothesisIds: ['h-repeater'],
      effect: {
        switches: { 'rp-power': 'normal', 'rp-comm': 'normal' },
        pipes: { 'line-rx': 'flow' },
        annotations: { repeater: { text: '통신 정상 · 출력 제어 신호 송출', tone: 'ok' } },
        focus: ['repeater'],
      },
      finding: {
        id: 'f-history',
        tone: 'ok',
        sourceInspectionId: 'i-history',
        text: '해당 층 중계기 통신 이상 이력 없음, 전원·통신 LED 정상. 화재 발생 시각에 지구경종·방화셔터 출력 제어 신호가 중계기로 송출된 기록 확인 → 수신기에서 중계기까지는 정상.',
      },
      evidence: [{ hypothesisId: 'h-repeater', effect: 'supports' }],
    },
    {
      id: 'i-voltage',
      label: '중계기 출력단자 전압 측정',
      location: '해당 층 천장 점검구',
      timeCostMin: 3,
      targetHypothesisIds: ['h-repeater', 'h-controller'],
      effect: {
        gauges: { 'v-out': 24.1 },
        switches: { 'rp-out': 'normal' },
        pipes: { 'line-out': 'flow' },
        annotations: { 'v-out': { text: '기동 출력 24V 정상', tone: 'ok' } },
        focus: ['v-out'],
      },
      finding: {
        id: 'f-voltage',
        tone: 'ok',
        sourceInspectionId: 'i-voltage',
        text: '시험기 작동 중 중계기 출력단자 DC 24.1V 정상 송출, 출력 LED 점등. 중계기 출력 접점 불량 아님 → 중계기 가설 배제. 신호는 출력단 이후 제어기 쪽에서 막히고 있음.',
      },
      evidence: [
        { hypothesisId: 'h-repeater', effect: 'rules_out' },
        { hypothesisId: 'h-controller', effect: 'supports' },
      ],
    },
    {
      id: 'i-controller',
      label: '방화셔터 연동제어기 전원 · 도통 확인',
      location: '복도 방화셔터 수동조작함',
      timeCostMin: 3,
      targetHypothesisIds: ['h-controller'],
      effect: {
        gauges: { 'v-ctrl': 0.8 },
        switches: { breaker: 'fault', battery: 'fault' },
        pipes: { 'line-shutter': 'low', 'line-bell': 'low' },
        annotations: { controller: { text: 'AC 차단기 OFF · 예비전원 방전', tone: 'fault' } },
        focus: ['controller', 'breaker', 'battery'],
      },
      finding: {
        id: 'f-controller',
        tone: 'fault',
        sourceInspectionId: 'i-controller',
        text: '연동제어기 내부 AC 차단기가 내려가(OFF) 있고 예비전원(배터리)은 방전되어 단자전압 0.8V. 중계기의 기동 신호가 도달해도 제어기가 구동되지 않아 방화셔터 하강·경종 릴레이 동작이 불가 — 감시 표시 없이 방치된 상태!',
      },
      evidence: [{ hypothesisId: 'h-controller', effect: 'confirms' }],
    },
  ],

  verdict: {
    correctHypothesisId: 'h-controller',
    rootCause:
      '방화셔터 연동제어기의 AC 전원 차단기가 OFF이고 예비전원마저 방전되어, 중계기가 정상 송출한 기동 신호(24V)에도 방화셔터가 하강하지 않고 제어기 경유 지구경종도 명동되지 않음. 수신기·감지기·중계기는 정상이므로 현장 말단 제어기의 전원 관리 불량이 원인.',
    rulingOptions: [
      { id: 'r-ctrl', label: '불량 — 방화셔터 연동제어기 전원(AC 차단·예비전원 방전) 불량으로 연동 불능' },
      { id: 'r-sw', label: '불량 — 수신기 지구경종·연동 정지 스위치 정지 상태 방치' },
      { id: 'r-rp', label: '불량 — 중계기 출력 접점 불량' },
      { id: 'r-ok', label: '양호 — 시험 중 일시 현상, 지적 사항 없음' },
    ],
    correctRulingId: 'r-ctrl',
    expertPath: {
      opening:
        '화재 표시는 정상이므로 감지기→수신기 구간은 문제없다. 경종과 셔터가 "동시에" 안 되면 공통 상위 요인 — 수신기 정지 스위치부터 먼저 닫고, 안 되면 말단 연동제어기로 직행.',
      steps: [
        {
          hypothesisId: 'h-switch',
          inspectionId: 'i-switch',
          reasoning: '가장 빠르고 흔한 원인(정지 스위치 조작)을 2분에 배제 — 수신기 측 출력 차단 여부 확정.',
        },
        {
          hypothesisId: 'h-controller',
          inspectionId: 'i-controller',
          reasoning: '수신기 정상이면 출력 말단의 연동제어기 전원·도통을 직접 확인 → AC 차단기 OFF·예비전원 방전 확인.',
        },
      ],
    },
    regulations: [
      {
        code: 'NFTC 203',
        clause: '음향장치',
        title: '자동화재탐지설비 음향장치 — 화재 신호 시 경보',
        summary:
          '감지기·발신기 작동 시 해당 층(우선경보 대상 층)의 지구음향장치가 자동으로 명동되어야 하며, 음향장치 회로의 정상 기능이 유지되어야 한다.',
      },
      {
        code: 'NFTC 203',
        clause: '전원',
        title: '상용전원 · 예비전원 감시',
        summary:
          '상용전원 차단 시 자동 절환되는 예비전원이 충전 상태로 유지되어야 하며, 전원 이상은 수신기 등에서 감시·표시되어야 한다.',
      },
      {
        code: '건축법령',
        clause: '방화셔터 연동',
        title: '방화셔터 — 연동제어기 및 예비전원',
        summary:
          '방화셔터는 화재감지기 신호에 연동하여 단계적으로 하강해야 하며, 연동제어기는 정전 시에도 동작할 수 있도록 예비전원을 갖추고 상시 정상 상태로 유지되어야 한다.',
      },
    ],
    correctiveActions: [
      '연동제어기 AC 차단기 투입(ON) 및 임의 차단 방지 표지·잠금 조치.',
      '예비전원(배터리) 충전 상태 확인, 용량 불량 시 교체.',
      '제어기 전원 감시 신호가 수신기에 표시되도록 배선·표시 확인.',
      '감지기 시험기 재작동: 지구경종 명동, 방화셔터 단계 하강, 수신기 연동 표시 재확인.',
      '차단 경위를 관계인에게 통보하고 점검 결과에 불량으로 기재.',
    ],
    resolvedEffect: {
      gauges: { 'v-ctrl': 24.0 },
      switches: { breaker: 'normal', battery: 'normal', bell: 'activated' },
      valves: { shutter: 'closed' },
      pipes: { 'line-shutter': 'flow', 'line-bell': 'flow' },
      annotations: {
        controller: { text: 'AC ON · 예비전원 충전 정상', tone: 'ok' },
        bell: { text: '지구경종 명동', tone: 'ok' },
        shutter: { text: '단계 하강 완료', tone: 'ok' },
      },
      focus: ['controller', 'shutter', 'bell'],
    },
    regulationNote:
      '프로토타입용 요약입니다. NFTC 203 조항 번호와 방화셔터 연동 기준(건축법령)은 현행 고시·규칙 원문과 대조 후 사용하세요.',
  },
}
