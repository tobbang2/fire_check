import type { GaugeDef, LampState, SwitchState, VisualState } from '../../types/scenario'
import { Callout, FocusRing, Pipe } from './primitives'

/**
 * 연기감지기 → 수신기 → 중계기 → 연동제어기 → (방화셔터 · 지구경종) 현장 상태판
 * 기기 id 와 좌표는 이 파일에서만 관리한다. id 목록은 data/case02_detector.ts 상단 주석 참고.
 */

type Anchor = { x: number; y: number; r?: number; label?: { x: number; y: number; align: 'start' | 'end' | 'middle' } }

const ANCHORS: Record<string, Anchor> = {
  detector: { x: 280, y: 166, r: 14, label: { x: 298, y: 166, align: 'start' } },
  receiver: { x: 200, y: 66, r: 0, label: { x: 484, y: 112, align: 'end' } },
  'sw-main-bell': { x: 130, y: 66, r: 32 },
  'sw-zone-bell': { x: 200, y: 66, r: 32 },
  'sw-interlock': { x: 270, y: 66, r: 32 },
  repeater: { x: 56, y: 216, r: 44, label: { x: 124, y: 304, align: 'middle' } },
  'v-out': { x: 173, y: 220, r: 46, label: { x: 124, y: 330, align: 'middle' } },
  controller: { x: 322, y: 262, r: 66, label: { x: 370, y: 356, align: 'middle' } },
  breaker: { x: 293, y: 262, r: 24 },
  battery: { x: 345, y: 262, r: 28 },
  bell: { x: 280, y: 200, r: 14, label: { x: 298, y: 200, align: 'start' } },
  shutter: { x: 442, y: 262, r: 76, label: { x: 484, y: 384, align: 'end' } },
}

const swText: Record<SwitchState, string> = { normal: '자동', activated: '동작', fault: '정지', unknown: '?' }
const swFill: Record<SwitchState, string> = { normal: '#14532d', activated: '#16a34a', fault: '#7f1d1d', unknown: '#1e293b' }

function Led({ x, y, state, label }: { x: number; y: number; state: SwitchState; label: string }) {
  const color = state === 'normal' || state === 'activated' ? '#4ade80' : state === 'fault' ? '#f87171' : '#334155'
  return (
    <g>
      <circle cx={x} cy={y} r={5} fill={color} stroke="#0f172a" strokeWidth={1.2} style={{ transition: 'fill 500ms' }} />
      {state === 'normal' && <circle cx={x} cy={y} r={8} fill="none" stroke="#4ade80" opacity={0.35} />}
      <text x={x + 12} y={y + 3.5} fontSize={9.5} fill={state === 'unknown' ? '#64748b' : '#cbd5e1'} fontWeight={600}>
        {label}
        {state === 'unknown' ? ' ?' : ''}
      </text>
    </g>
  )
}

export default function FireDetectorDiagram({ state }: { state: VisualState; gauges: GaugeDef[] }) {
  const pipe = (id: string) => state.pipes[id] ?? 'unknown'
  const sw = (id: string) => state.switches[id] ?? 'unknown'
  const lamp = (id: string): LampState => state.lamps[id] ?? 'off'
  const gv = (id: string) => state.gauges[id] ?? null
  const shutterClosed = state.valves.shutter === 'closed'
  const bellRinging = sw('bell') === 'activated'
  const vOut = gv('v-out')
  const vCtrl = gv('v-ctrl')
  const ctrlBad = vCtrl !== null && vCtrl < 21.6
  const breaker = sw('breaker')
  const battery = sw('battery')

  const tiles = [
    { id: 'sw-main-bell', lamp: 'stop-main', label: '주경종', cx: 130 },
    { id: 'sw-zone-bell', lamp: 'stop-zone', label: '지구경종', cx: 200 },
    { id: 'sw-interlock', lamp: 'stop-interlock', label: '연동', cx: 270 },
  ]

  return (
    <svg viewBox="0 0 500 410" preserveAspectRatio="xMidYMid meet" className="h-full w-full select-none" role="img" aria-label="자동화재탐지설비 연동 현장 상태판">
      {/* 구역 */}
      <g fontSize={9} fontWeight={700} fill="#64748b" letterSpacing={0.5}>
        <rect x={8} y={8} width={484} height={118} rx={6} fill="#0f1720" stroke="#1e293b" />
        <text x={16} y={22}>R형 수신기 전면 · 방재실</text>
        <rect x={8} y={136} width={232} height={266} rx={6} fill="#0d141b" stroke="#1e293b" />
        <text x={232} y={150} textAnchor="end">해당 층 중계기 단자함 · 천장 점검구</text>
        <rect x={248} y={136} width={244} height={266} rx={6} fill="#0d141b" stroke="#1e293b" />
        <text x={484} y={150} textAnchor="end">복도 · 해당 층</text>
      </g>

      {/* 신호선 */}
      <Pipe d="M16 100 V204 H26" state={pipe('line-rx')} />
      <Pipe d="M216 230 H262" state={pipe('line-out')} />
      <Pipe d="M382 262 H402" state={pipe('line-shutter')} />
      <Pipe d="M280 220 V210" state={pipe('line-bell')} />

      {/* 수신기: 화재 표시등 */}
      <circle cx={50} cy={60} r={11} fill={lamp('fire') === 'off' ? '#334155' : '#ef4444'} stroke="#0f172a" strokeWidth={1.5} className={lamp('fire') === 'blink' ? 'lamp-blink' : undefined} style={{ filter: lamp('fire') !== 'off' ? 'drop-shadow(0 0 6px rgba(239,68,68,.8))' : undefined }} />
      <text x={50} y={88} textAnchor="middle" fontSize={9.5} fill="#e2e8f0" fontWeight={700}>
        화재
      </text>

      {/* 수신기: 스위치 3종 */}
      {tiles.map((t) => {
        const s = sw(t.id)
        const lit = lamp(t.lamp) !== 'off'
        return (
          <g key={t.id}>
            <rect x={t.cx - 28} y={42} width={56} height={48} rx={4} fill={swFill[s]} stroke={s === 'fault' ? '#fca5a5' : '#475569'} strokeWidth={1.2} style={{ transition: 'fill 500ms' }} />
            <text x={t.cx} y={55} textAnchor="middle" fontSize={9} fontWeight={700} fill="#e2e8f0">
              {t.label}
            </text>
            <circle cx={t.cx} cy={67} r={4.5} fill={lit ? '#fbbf24' : '#0f172a'} stroke="#475569" />
            <text x={t.cx} y={84} textAnchor="middle" fontSize={9.5} fontWeight={800} fill={s === 'unknown' ? '#64748b' : '#f8fafc'}>
              {swText[s]}
            </text>
          </g>
        )
      })}

      {/* 수신기: 이력 창 */}
      <rect x={320} y={34} width={160} height={62} rx={4} fill="#06210f" stroke="#14532d" />
      <g fontSize={9} fontFamily="var(--font-mono)" fill="#86efac">
        <text x={328} y={48}>10:42:07 화재 · 복도 연기</text>
        <text x={328} y={62} fill={sw('rp-comm') === 'normal' ? '#86efac' : '#475569'}>
          {sw('rp-comm') === 'normal' ? '출력 지구경종/셔터 ▶송출' : '출력 이력 --'}
        </text>
        <text x={328} y={76} fill={sw('rp-comm') === 'normal' ? '#86efac' : '#475569'}>
          {sw('rp-comm') === 'normal' ? '중계기 통신 이상 없음' : '통신 상태 --'}
        </text>
      </g>

      {/* 중계기 단자함 */}
      <rect x={24} y={164} width={200} height={120} rx={4} fill="#111c27" stroke="#475569" strokeWidth={1.3} />
      <Led x={46} y={190} state={sw('rp-power')} label="전원" />
      <Led x={46} y={216} state={sw('rp-comm')} label="통신" />
      <Led x={46} y={242} state={sw('rp-out')} label="출력" />
      <rect x={130} y={186} width={86} height={66} rx={4} fill="#0b1015" stroke="#334155" />
      <text x={173} y={200} textAnchor="middle" fontSize={9} fill="#94a3b8" fontWeight={700}>
        출력 접점
      </text>
      <text
        x={173}
        y={230}
        textAnchor="middle"
        fontSize={16}
        fontWeight={800}
        fontFamily="var(--font-mono)"
        fill={vOut === null ? '#64748b' : vOut < 21.6 ? '#f87171' : '#4ade80'}
      >
        {vOut === null ? '--.-V' : `${vOut.toFixed(1)}V`}
      </text>
      <text x={173} y={246} textAnchor="middle" fontSize={8.5} fill="#64748b">
        DC 24V 기동
      </text>

      {/* 감지기 */}
      <circle cx={280} cy={166} r={9} fill="#7f1d1d" stroke="#fca5a5" strokeWidth={1.5} />
      <circle cx={280} cy={166} r={3} fill="#fecaca" />

      {/* 지구경종 */}
      <g className={bellRinging ? 'lamp-blink' : undefined}>
        <path d="M273 206 Q273 192 280 192 Q287 192 287 206 Z" fill={bellRinging ? '#fbbf24' : '#64748b'} stroke="#0f172a" strokeWidth={1} />
        <circle cx={280} cy={208} r={2} fill={bellRinging ? '#fbbf24' : '#64748b'} />
        {bellRinging && <path d="M266 194 Q262 200 266 206 M294 194 Q298 200 294 206" stroke="#fbbf24" strokeWidth={1.5} fill="none" />}
      </g>

      {/* 연동제어기 */}
      <rect x={262} y={220} width={120} height={86} rx={4} fill="#111c27" stroke={ctrlBad ? '#f87171' : '#475569'} strokeWidth={1.3} />
      <text x={322} y={234} textAnchor="middle" fontSize={9} fill="#94a3b8" fontWeight={700}>
        연동제어기
      </text>
      <rect x={276} y={244} width={34} height={36} rx={3} fill={swFill[breaker]} stroke={breaker === 'fault' ? '#fca5a5' : '#64748b'} style={{ transition: 'fill 500ms' }} />
      <text x={293} y={257} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#e2e8f0">
        AC
      </text>
      <text x={293} y={272} textAnchor="middle" fontSize={10} fontWeight={800} fill={breaker === 'unknown' ? '#64748b' : '#f8fafc'}>
        {breaker === 'unknown' ? '?' : breaker === 'fault' ? 'OFF' : 'ON'}
      </text>
      <rect x={320} y={244} width={50} height={36} rx={3} fill="#0b1015" stroke={battery === 'fault' ? '#fca5a5' : '#64748b'} />
      <rect x={324} y={256} width={34} height={12} rx={1.5} fill="none" stroke="#94a3b8" />
      <rect x={358} y={260} width={3} height={4} fill="#94a3b8" />
      <rect x={326} y={258} width={battery === 'fault' ? 3 : battery === 'normal' ? 30 : 0} height={8} fill={battery === 'fault' ? '#ef4444' : '#4ade80'} />
      <text x={345} y={252} textAnchor="middle" fontSize={8} fill="#94a3b8">
        예비전원
      </text>
      <text x={345} y={276} textAnchor="middle" fontSize={9} fontWeight={800} fontFamily="var(--font-mono)" fill={vCtrl === null ? '#64748b' : ctrlBad ? '#f87171' : '#4ade80'}>
        {vCtrl === null ? '--.-V' : `${vCtrl.toFixed(1)}V`}
      </text>
      <text x={322} y={298} textAnchor="middle" fontSize={8} fill="#64748b">
        수동조작함
      </text>

      {/* 방화셔터 */}
      <rect x={404} y={192} width={76} height={142} fill="#0a0f14" stroke="#334155" strokeWidth={1.2} />
      <rect
        x={405}
        y={193}
        width={74}
        height={shutterClosed ? 140 : 0}
        fill="#64748b"
        opacity={0.85}
        style={{ height: shutterClosed ? 140 : 0, transition: 'height 1200ms ease-in' }}
      />
      {shutterClosed &&
        Array.from({ length: 9 }, (_, i) => <line key={i} x1={405} x2={479} y1={209 + i * 15} y2={209 + i * 15} stroke="#334155" strokeWidth={1} />)}
      <rect x={400} y={176} width={84} height={16} rx={3} fill="#334155" stroke="#64748b" />
      <text x={442} y={188} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#e2e8f0">
        셔터 케이스
      </text>
      <text x={442} y={348} textAnchor="middle" fontSize={9} fill="#94a3b8" fontWeight={700}>
        방화셔터 · {shutterClosed ? '폐쇄' : '개방'}
      </text>

      {/* 포커스 */}
      {state.focus.map((id) => {
        const a = ANCHORS[id]
        return a && (a.r ?? 0) > 0 ? <FocusRing key={id} x={a.x} y={a.y} r={a.r} /> : null
      })}

      {/* 주석 */}
      {Object.entries(state.annotations).map(([id, ann]) => {
        const a = ANCHORS[id]
        if (!a) return null
        const l = a.label ?? { x: a.x + (a.r ?? 20) + 4, y: a.y, align: 'start' as const }
        return <Callout key={id} x={l.x} y={l.y} align={l.align} annotation={ann} />
      })}
    </svg>
  )
}
