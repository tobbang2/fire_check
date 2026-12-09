import type { Scenario } from '../types/scenario'

/**
 * Case 01 — [기계·수계] 스프링클러 주펌프 기동 표시 후 방수압 미형성
 *
 * 계통도 기기 id (sprinkler-wet 렌더러와 공유)
 *   tank, pump-main, gauge-suction, gauge-discharge, check-valve, chamber, gauge-chamber,
 *   gauge-primary, osy, tamper, alarm-valve, gauge-secondary, ps-alarm, drain, test-valve
 * 배관 구간 id
 *   suction(수조→펌프), discharge(펌프→입상관), riser(입상관→개폐밸브),
 *   osy-av(개폐밸브→알람밸브), secondary(알람밸브 2차측→말단)
 */
export const case01Sprinkler: Scenario = {
  id: 'case01-sprinkler-osy',
  domain: '기계·수계',
  title: '스프링클러 주펌프 기동 표시 후 방수압 미형성',
  summary:
    '상가 건물 작동점검 중 말단시험밸브를 개방하자 수신기에 주펌프 기동 표시는 점등되나, 2차측 압력이 오르지 않고 알람밸브 경보가 울리지 않는다.',
  panelName: 'R형 수신기 · 감시제어반',
  diagram: 'sprinkler-wet',

  lamps: [
    { id: 'power', label: '교류전원', tone: 'green' },
    { id: 'fire', label: '화재', tone: 'red' },
    { id: 'main-pump', label: '주펌프 기동', tone: 'red' },
    { id: 'jockey-pump', label: '충압펌프', tone: 'red' },
    { id: 'flow', label: '유수검지', tone: 'red' },
    { id: 'bell', label: '경종', tone: 'red' },
    { id: 'valve-warn', label: '밸브주의', tone: 'amber' },
  ],

  gauges: [
    { id: 'gauge-suction', label: '연성계', unit: 'MPa', min: -0.1, max: 0.5, normal: [0, 0.2] },
    { id: 'gauge-discharge', label: '토출측', unit: 'MPa', min: 0, max: 1.0, normal: [0.6, 0.85] },
    { id: 'gauge-chamber', label: '압력챔버', unit: 'MPa', min: 0, max: 1.0, normal: [0.55, 0.8] },
    { id: 'gauge-primary', label: '1차측', unit: 'MPa', min: 0, max: 1.0, normal: [0.55, 0.8] },
    { id: 'gauge-secondary', label: '2차측', unit: 'MPa', min: 0, max: 1.0, normal: [0.1, 0.8] },
  ],

  initialState: {
    lamps: {
      power: 'on',
      fire: 'off',
      'main-pump': 'on',
      'jockey-pump': 'off',
      flow: 'off',
      bell: 'off',
      'valve-warn': 'off',
    },
    gauges: {
      'gauge-suction': null,
      'gauge-discharge': null,
      'gauge-chamber': null,
      'gauge-primary': 0.65,
      'gauge-secondary': 0.05,
    },
    valves: {
      'check-valve': 'unknown',
      osy: 'unknown',
      drain: 'closed',
      'test-valve': 'open',
    },
    pipes: {
      suction: 'unknown',
      discharge: 'unknown',
      riser: 'pressurized',
      'osy-av': 'unknown',
      secondary: 'low',
    },
    switches: {
      tamper: 'unknown',
      'ps-alarm': 'unknown',
      'ps-chamber': 'unknown',
    },
    pumps: { 'pump-main': 'running' },
    annotations: {
      'test-valve': { text: '말단시험밸브 개방', tone: 'info' },
    },
    focus: ['test-valve'],
  },

  initialClues: [
    {
      id: 'c-open',
      tone: 'info',
      text: '작동점검 중 최상층 말단시험밸브 개방. 잔류수가 빠진 뒤 방수가 가늘게만 이어지고 방수압이 오르지 않음.',
    },
    { id: 'c-pump', tone: 'warn', text: '수신기: 주펌프 기동 표시등 점등.' },
    {
      id: 'c-alarm',
      tone: 'fault',
      text: '알람밸브 경보 미작동 — 수신기 유수검지·경종 표시 없음.',
    },
    {
      id: 'c-gauge',
      tone: 'info',
      text: '1차측 압력계 0.65MPa / 2차측 압력계 0.05MPa (차압 0.60MPa).',
    },
  ],

  hypotheses: [
    {
      id: 'h-osy',
      shortLabel: '1차측 개폐밸브 폐쇄·반개방',
      label: '알람밸브 1차측 개폐밸브(OS&Y) 폐쇄 또는 반개방',
      expectation: '1차측 압력은 정상인데 2차측으로 충분한 유량·수압이 넘어가지 않는다. 탬퍼스위치가 정상이면 밸브주의등이 떠 있어야 한다.',
    },
    {
      id: 'h-ps',
      shortLabel: '압력스위치 세팅 이탈',
      label: '기동용수압개폐장치(압력챔버) 압력스위치 세팅 이탈',
      expectation: '펌프가 설정과 다른 압력에서 기동·정지하거나, 기동 표시와 실제 운전이 어긋난다.',
    },
    {
      id: 'h-pump',
      shortLabel: '공회전 / 체크밸브 고착',
      label: '펌프 흡입측 에어 참(공회전) 또는 토출측 체크밸브 고착',
      expectation: '펌프는 돌지만 토출압이 형성되지 않거나, 토출압은 있는데 입상관으로 전달되지 않는다.',
    },
  ],

  inspectionPoints: [
    {
      id: 'i-pump',
      label: '연성계 · 토출측 압력계 확인',
      location: '펌프실',
      timeCostMin: 3,
      targetHypothesisIds: ['h-pump'],
      effect: {
        gauges: { 'gauge-suction': 0.02, 'gauge-discharge': 0.72 },
        pipes: { suction: 'flow', discharge: 'pressurized' },
        valves: { 'check-valve': 'open' },
        annotations: {
          'pump-main': { text: '토출 0.72MPa · 정상 운전', tone: 'ok' },
        },
        focus: ['pump-main', 'gauge-suction', 'gauge-discharge'],
      },
      finding: {
        id: 'f-pump',
        tone: 'ok',
        sourceInspectionId: 'i-pump',
        text: '펌프실: 연성계 0.02MPa(정압 흡입), 토출측 0.72MPa 정상 형성. 이상 소음·진동 없음 → 펌프 공회전 배제. 입상관 1차측 0.65MPa가 유지되므로 체크밸브 통과도 정상.',
      },
      evidence: [{ hypothesisId: 'h-pump', effect: 'rules_out' }],
    },
    {
      id: 'i-chamber',
      label: '압력챔버 기동·정지 압력 확인',
      location: '펌프실',
      timeCostMin: 2,
      targetHypothesisIds: ['h-ps'],
      effect: {
        gauges: { 'gauge-chamber': 0.7 },
        switches: { 'ps-chamber': 'normal' },
        annotations: {
          chamber: { text: '주펌프 기동 설정 0.55MPa · 정상', tone: 'ok' },
        },
        focus: ['chamber', 'gauge-chamber'],
      },
      finding: {
        id: 'f-chamber',
        tone: 'ok',
        sourceInspectionId: 'i-chamber',
        text: '압력스위치 주펌프 기동 설정 0.55MPa로 설계값과 일치. 말단 개방 후 충압펌프 용량을 넘는 압력 저하로 설정압에 도달해 주펌프가 기동했고, 현재 챔버 0.70MPa. 기동 신호 ↔ 실제 운전 일치 → 세팅 이탈 배제.',
      },
      evidence: [{ hypothesisId: 'h-ps', effect: 'rules_out' }],
    },
    {
      id: 'i-osy',
      label: '1차측 개폐밸브(OS&Y) · 탬퍼스위치 확인',
      location: '알람밸브실',
      timeCostMin: 3,
      targetHypothesisIds: ['h-osy'],
      effect: {
        valves: { osy: 'partial' },
        switches: { tamper: 'fault' },
        pipes: { 'osy-av': 'low' },
        annotations: {
          osy: { text: '스템 대부분 잠김 — 반개방', tone: 'fault' },
          tamper: { text: '탬퍼스위치 단선', tone: 'fault' },
        },
        focus: ['osy', 'tamper', 'gauge-primary'],
      },
      finding: {
        id: 'f-osy',
        tone: 'fault',
        sourceInspectionId: 'i-osy',
        text: '1차측 압력은 0.65MPa이나 OS&Y 스템 노출이 완전 개방 시의 약 1/5 — 거의 잠긴 반개방 상태. 통과 유량이 적어 펌프는 기동하지만 2차측 압력·경보가 형성되지 않음. 탬퍼스위치 배선 단선으로 밸브주의등 미점등 — 잠김 상태가 감시되지 않고 있었음!',
      },
      evidence: [{ hypothesisId: 'h-osy', effect: 'confirms' }],
    },
    {
      id: 'i-av2',
      label: '알람밸브 2차측 압력계 · 드레인밸브 확인',
      location: '알람밸브실',
      timeCostMin: 2,
      targetHypothesisIds: ['h-osy'],
      effect: {
        gauges: { 'gauge-secondary': 0.02 },
        switches: { 'ps-alarm': 'normal' },
        annotations: {
          'alarm-valve': { text: '유수량 부족 · 경보 미작동', tone: 'warn' },
        },
        focus: ['alarm-valve', 'gauge-secondary', 'drain'],
      },
      finding: {
        id: 'f-av2',
        tone: 'warn',
        sourceInspectionId: 'i-av2',
        text: '드레인 개방 시 가는 물줄기만 이어지고 2차측 0.02MPa. 유수음이 약하고 리타딩챔버가 차지 않아 압력스위치 미작동 → 2차측으로 충분한 유량·수압이 전달되지 않음. 제한 지점은 1차측 압력계 이후 ~ 알람밸브 사이로 좁혀짐.',
      },
      evidence: [{ hypothesisId: 'h-osy', effect: 'supports' }],
    },
  ],

  verdict: {
    correctHypothesisId: 'h-osy',
    rootCause:
      '알람밸브 1차측 개폐밸브(OS&Y)가 거의 잠긴 반개방 상태라 2차측 급수가 제한됨. 펌프는 기동하지만 유량이 부족해 2차측 압력과 알람밸브 경보가 형성되지 않음. 동시에 탬퍼스위치 단선으로 잠김 상태가 수신기에 표시되지 않음(감시 기능 상실).',
    rulingOptions: [
      { id: 'r-osy', label: '불량 — 급수 개폐밸브 반개방(완전 개방 미유지) 및 탬퍼스위치 감시 기능 상실' },
      { id: 'r-ps', label: '불량 — 기동용수압개폐장치 압력스위치 설정 불량' },
      { id: 'r-pump', label: '불량 — 가압송수장치 흡입 불량(공회전)' },
      { id: 'r-ok', label: '양호 — 점검 중 일시 현상, 지적 사항 없음' },
    ],
    correctRulingId: 'r-osy',
    expertPath: {
      opening:
        '주펌프 기동 + 1차측 0.65MPa 유지 = 펌프와 압력챔버는 제 일을 하고 있다. 물은 "1차측 압력계 이후"에서 막히고 있다 —펌프실은 건너뛰고 알람밸브실로 직행.',
      steps: [
        {
          hypothesisId: 'h-osy',
          inspectionId: 'i-av2',
          reasoning: '2차측 압력 미형성·리타딩챔버 미충수로 제한 구간을 알람밸브 직전으로 국한.',
        },
        {
          hypothesisId: 'h-osy',
          inspectionId: 'i-osy',
          reasoning: '스템 반개방 + 탬퍼 단선 확인 → 원인 확정 및 감시 기능 불량까지 함께 지적.',
        },
      ],
    },
    regulations: [
      {
        code: 'NFTC 103',
        clause: '2.5 배관',
        title: '급수배관 개폐밸브 — 개폐표시형',
        summary:
          '급수배관에 설치되어 급수를 차단할 수 있는 개폐밸브는 개폐표시형 밸브로 설치하며, 평상시 완전 개방 상태로 유지되어야 한다.',
      },
      {
        code: 'NFTC 103',
        clause: '2.5.16',
        title: '급수개폐밸브 작동표시스위치(탬퍼스위치)',
        summary:
          '급수개폐밸브가 잠길 경우 탬퍼스위치 동작으로 감시제어반 또는 수신기에 표시되고 경보음을 발할 것. 수신기에서 동작 유무 확인과 동작시험·도통시험이 가능할 것. 배선은 내화전선 또는 내열전선으로 설치할 것.',
      },
      {
        code: '소방시설법',
        clause: '제12조 제3항',
        title: '소방시설 폐쇄·차단 금지',
        summary:
          '소방시설을 설치·관리하는 경우 화재 시 소방시설의 기능과 성능에 지장을 줄 수 있는 폐쇄(잠금 포함)·차단 등의 행위를 해서는 안 된다.',
      },
    ],
    correctiveActions: [
      'OS&Y 개폐밸브 완전 개방 후 개방 상태 고정(체인·시건).',
      '탬퍼스위치 배선 복구 → 수신기 밸브주의 표시·경보, 도통시험 정상 확인.',
      '말단시험밸브 재개방: 2차측 압력 형성, 알람밸브 경보, 수신기 유수검지 표시 재확인.',
      '반개방(잠김) 경위 확인 후 관계인에게 통보하고 점검 결과에 불량으로 기재.',
    ],
    resolvedEffect: {
      valves: { osy: 'open' },
      switches: { tamper: 'normal', 'ps-alarm': 'activated' },
      pipes: { 'osy-av': 'flow', secondary: 'flow', riser: 'flow', discharge: 'flow', suction: 'flow' },
      gauges: { 'gauge-secondary': 0.52, 'gauge-primary': 0.6 },
      lamps: { flow: 'on', bell: 'blink' },
      annotations: {
        osy: { text: '완전 개방 · 시건 고정', tone: 'ok' },
        tamper: { text: '배선 복구 · 도통 정상', tone: 'ok' },
        'alarm-valve': { text: '클래퍼 개방 · 경보 정상', tone: 'ok' },
        'pump-main': null,
        chamber: null,
        'test-valve': { text: '말단 방수 정상', tone: 'ok' },
      },
      focus: ['osy', 'alarm-valve', 'test-valve'],
    },
    regulationNote:
      '프로토타입용 요약입니다. 조항 번호·문구는 현행 고시 원문과 대조 후 사용하세요.',
  },
}
