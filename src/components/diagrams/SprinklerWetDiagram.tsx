import type { GaugeDef, VisualState } from '../../types/scenario'
import { Callout, FocusRing, Gauge, Pipe, SwitchBox, Valve } from './primitives'

/**
 * 습식 스프링클러 계통도 (수조 → 주펌프 → 압력챔버 → 입상관 → OS&Y → 알람밸브 → 2차측 → 말단시험밸브)
 * 기기 id 와 좌표는 이 파일에서만 관리한다.
 */

type Anchor = { x: number; y: number; r?: number; label?: { x: number; y: number; align: 'start' | 'end' | 'middle' } }

const ANCHORS: Record<string, Anchor> = {
  tank: { x: 52, y: 332, r: 40 },
  'pump-main': { x: 160, y: 352, r: 26, label: { x: 186, y: 382, align: 'start' } },
  'gauge-suction': { x: 116, y: 318, r: 24 },
  'gauge-discharge': { x: 212, y: 300, r: 26 },
  'check-valve': { x: 160, y: 290, r: 16 },
  chamber: { x: 240, y: 200, r: 40, label: { x: 16, y: 128, align: 'start' } },
  'gauge-chamber': { x: 190, y: 204, r: 26 },
  'gauge-primary': { x: 316, y: 246, r: 28 },
  osy: { x: 370, y: 214, r: 22, label: { x: 490, y: 246, align: 'end' } },
  tamper: { x: 452, y: 214, r: 22, label: { x: 490, y: 186, align: 'end' } },
  'alarm-valve': { x: 370, y: 161, r: 26, label: { x: 490, y: 132, align: 'end' } },
  'gauge-secondary': { x: 316, y: 120, r: 28 },
  drain: { x: 336, y: 188, r: 14 },
  'test-valve': { x: 40, y: 52, r: 18, label: { x: 58, y: 66, align: 'start' } },
}

const HEAD_XS = [310, 250, 190, 130, 70]

export default function SprinklerWetDiagram({ state, gauges }: { state: VisualState; gauges: GaugeDef[] }) {
  const g = (id: string) => gauges.find((d) => d.id === id)
  const gv = (id: string) => state.gauges[id] ?? null
  const pipe = (id: string) => state.pipes[id] ?? 'unknown'
  const valve = (id: string) => state.valves[id] ?? 'unknown'
  const sw = (id: string) => state.switches[id] ?? 'unknown'
  const pumpRunning = state.pumps['pump-main'] === 'running'
  const osy = valve('osy')
  const stemEnd = osy === 'open' ? 424 : osy === 'partial' ? 412 : 402
  const tamper = sw('tamper')
  const secondaryWet = pipe('secondary') === 'flow'

  const gaugeEl = (id: string, x: number, y: number, r?: number) => {
    const def = g(id)
    return def ? <Gauge def={def} value={gv(id)} x={x} y={y} r={r} /> : null
  }

  return (
    <svg viewBox="0 0 500 410" preserveAspectRatio="xMidYMid meet" className="h-full w-full select-none" role="img" aria-label="습식 스프링클러 계통도">
      {/* 구역 */}
      <g fontSize={9} fontWeight={700} fill="#64748b" letterSpacing={0.5}>
        <rect x={8} y={8} width={484} height={72} rx={6} fill="#0f1720" stroke="#1e293b" />
        <text x={474} y={22} textAnchor="end">2차측 · 최상층 상가(습식)</text>
        <rect x={8} y={90} width={274} height={312} rx={6} fill="#0d141b" stroke="#1e293b" />
        <text x={16} y={104}>펌프실</text>
        <rect x={290} y={90} width={202} height={190} rx={6} fill="#0d141b" stroke="#1e293b" />
        <text x={484} y={104} textAnchor="end">알람밸브실</text>
      </g>

      {/* 배관 */}
      <Pipe d="M86 352 H142" state={pipe('suction')} />
      <Pipe d="M160 334 V268 H300" state={pipe('discharge')} />
      <Pipe d="M240 268 V236" state={pipe('discharge')} />
      <Pipe d="M300 268 H370 V224" state={pipe('riser')} />
      <Pipe d="M370 204 V176" state={pipe('osy-av')} />
      <Pipe d="M370 146 V32 H40 V44" state={pipe('secondary')} />
      <Pipe d="M355 170 H336 V196" state={pipe('secondary') === 'flow' ? 'pressurized' : 'low'} />

      {/* 계기 연결 스텁 */}
      <g stroke="#475569" strokeWidth={2}>
        <line x1={116} y1={352} x2={116} y2={336} />
        <line x1={160} y1={300} x2={192} y2={300} />
        <line x1={226} y1={204} x2={210} y2={204} />
        <line x1={370} y1={246} x2={338} y2={246} />
        <line x1={370} y1={120} x2={338} y2={120} />
      </g>

      {/* 헤드 */}
      {HEAD_XS.map((x) => (
        <g key={x}>
          <line x1={x} y1={32} x2={x} y2={44} stroke="#94a3b8" strokeWidth={2} />
          <path d={`M${x - 6} 48 L${x + 6} 48 L${x} 42 Z`} fill="#94a3b8" />
        </g>
      ))}

      {/* 말단시험밸브 */}
      <Valve x={40} y={52} state={valve('test-valve')} size={7} />
      <line x1={40} y1={59} x2={40} y2={66} stroke="#475569" strokeWidth={3} />
      {secondaryWet && (
        <path d="M37 68 Q40 76 36 80 M43 68 Q40 76 44 80" stroke="#22d3ee" strokeWidth={1.5} fill="none" className="pipe-flow" />
      )}

      {/* 수조 */}
      <rect x={18} y={282} width={68} height={104} rx={4} fill="#0f172a" stroke="#475569" strokeWidth={1.5} />
      <rect x={20} y={300} width={64} height={84} rx={2} fill="#1d4ed8" opacity={0.45} />
      <text x={52} y={346} textAnchor="middle" fontSize={9} fill="#bfdbfe" fontWeight={700}>
        수조
      </text>

      {/* 주펌프 */}
      <circle cx={160} cy={352} r={18} fill="#1e293b" stroke={pumpRunning ? '#f87171' : '#64748b'} strokeWidth={2.5} />
      <g className={pumpRunning ? 'pump-spin' : undefined}>
        <path d="M160 340 L170 358 L150 358 Z" fill={pumpRunning ? '#f87171' : '#64748b'} />
      </g>
      <text x={160} y={384} textAnchor="middle" fontSize={9} fill="#94a3b8" fontWeight={700}>
        주펌프
      </text>

      {/* 체크밸브 */}
      <Valve x={160} y={290} state={valve('check-valve')} size={8} kind="check" />

      {/* 압력챔버 */}
      <rect x={226} y={176} width={28} height={60} rx={12} fill="#334155" stroke="#64748b" strokeWidth={1.5} />
      <line x1={240} y1={176} x2={240} y2={164} stroke="#64748b" strokeWidth={2} />
      <SwitchBox x={240} y={158} label="PS" state={sw('ps-chamber')} />
      <text x={240} y={250} textAnchor="middle" fontSize={8.5} fill="#94a3b8" fontWeight={700}>
        압력챔버
      </text>

      {/* OS&Y 개폐밸브 + 탬퍼 */}
      <Valve x={370} y={214} state={osy} size={10} />
      <line x1={380} y1={214} x2={stemEnd} y2={214} stroke="#cbd5e1" strokeWidth={2.5} style={{ transition: 'all 700ms' }} />
      <ellipse cx={398} cy={214} rx={3} ry={11} fill="none" stroke="#cbd5e1" strokeWidth={2} />
      <line
        x1={stemEnd + 2}
        y1={214}
        x2={437}
        y2={214}
        stroke={tamper === 'fault' ? '#ef4444' : '#64748b'}
        strokeWidth={1.2}
        strokeDasharray={tamper === 'fault' ? '3 3' : undefined}
      />
      {tamper === 'fault' && (
        <path d="M424 208 l6 12 M430 208 l-6 12" stroke="#ef4444" strokeWidth={1.5} />
      )}
      <SwitchBox x={452} y={214} label="TS" state={tamper} />
      <text x={370} y={238} textAnchor="middle" fontSize={8.5} fill="#94a3b8" fontWeight={700}>
        OS&amp;Y
      </text>

      {/* 알람밸브 */}
      <rect x={355} y={146} width={30} height={30} rx={4} fill="#7f1d1d" stroke="#fca5a5" strokeWidth={1.2} />
      <text x={370} y={164} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#fee2e2">
        AV
      </text>
      <line x1={385} y1={161} x2={417} y2={161} stroke="#64748b" strokeWidth={1.5} />
      <SwitchBox x={432} y={161} label="PS" state={sw('ps-alarm')} />
      <Valve x={336} y={188} state={valve('drain')} size={6} />

      {/* 계기 */}
      {gaugeEl('gauge-suction', 116, 318, 16)}
      {gaugeEl('gauge-discharge', 212, 300, 18)}
      {gaugeEl('gauge-chamber', 190, 204, 18)}
      {gaugeEl('gauge-primary', 316, 246, 20)}
      {gaugeEl('gauge-secondary', 316, 120, 20)}

      {/* 포커스 */}
      {state.focus.map((id) => {
        const a = ANCHORS[id]
        return a ? <FocusRing key={id} x={a.x} y={a.y} r={a.r} /> : null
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
