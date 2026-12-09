import type { Annotation, GaugeDef, PipeState, SwitchState, Tone, ValvePosition } from '../../types/scenario'

/* 계통도 공용 SVG 부품 */

export const toneColor: Record<Tone, string> = {
  info: '#7dd3fc',
  ok: '#4ade80',
  warn: '#fbbf24',
  fault: '#f87171',
}

const pipeStyle: Record<PipeState, { stroke: string; dash?: string; cls?: string; opacity?: number }> = {
  flow: { stroke: '#22d3ee', cls: 'pipe-flow' },
  pressurized: { stroke: '#3b82f6' },
  low: { stroke: '#64748b', dash: '2 4' },
  unknown: { stroke: '#475569', dash: '6 5', opacity: 0.55 },
}

export function Pipe({ d, state }: { d: string; state: PipeState }) {
  const st = pipeStyle[state]
  return (
    <g>
      <path d={d} fill="none" stroke="#0f172a" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={d}
        fill="none"
        stroke={st.stroke}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={st.dash}
        className={st.cls}
        opacity={st.opacity ?? 1}
        style={{ transition: 'stroke 600ms' }}
      />
    </g>
  )
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polar(cx, cy, r, a0)
  const p1 = polar(cx, cy, r, a1)
  const large = a1 - a0 > 180 ? 1 : 0
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y}`
}

const SWEEP = 270
const START = -135

export function Gauge({
  def,
  value,
  x,
  y,
  r = 20,
  labelPos = 'above',
}: {
  def: GaugeDef
  value: number | null
  x: number
  y: number
  r?: number
  labelPos?: 'above' | 'below'
}) {
  const span = def.max - def.min
  const toDeg = (v: number) => START + (SWEEP * (Math.min(Math.max(v, def.min), def.max) - def.min)) / span
  const known = value !== null
  const deg = known ? toDeg(value) : START
  const inNormal = known && def.normal ? value >= def.normal[0] && value <= def.normal[1] : true
  const valueColor = !known ? '#64748b' : inNormal ? '#e2e8f0' : '#f87171'
  const ticks = Array.from({ length: 11 }, (_, i) => START + (SWEEP * i) / 10)
  return (
    <g>
      <circle cx={x} cy={y} r={r + 2} fill="#0f172a" stroke="#334155" strokeWidth={1.5} />
      <circle cx={x} cy={y} r={r} fill="#f8fafc" opacity={known ? 0.95 : 0.35} />
      {def.normal && (
        <path d={arc(x, y, r - 3, toDeg(def.normal[0]), toDeg(def.normal[1]))} stroke="#16a34a" strokeWidth={3} fill="none" />
      )}
      {ticks.map((t) => {
        const a = polar(x, y, r - 1, t)
        const b = polar(x, y, r - 5, t)
        return <line key={t} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#334155" strokeWidth={0.8} />
      })}
      <g className="gauge-needle" style={{ transform: `rotate(${deg}deg)`, transformOrigin: `${x}px ${y}px` }}>
        <line x1={x} y1={y + 3} x2={x} y2={y - r + 4} stroke="#dc2626" strokeWidth={1.8} strokeLinecap="round" />
      </g>
      <circle cx={x} cy={y} r={2.2} fill="#0f172a" />
      <text
        x={x}
        y={labelPos === 'above' ? y - r - 6 : y + r + 21}
        textAnchor="middle"
        fontSize={9}
        fill="#94a3b8"
        fontWeight={600}
      >
        {def.label}
      </text>
      <text
        x={x}
        y={y + r + 11}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={700}
        fill={valueColor}
        fontFamily="var(--font-mono)"
      >
        {known ? value.toFixed(2) : '--.--'}
      </text>
    </g>
  )
}

/** 게이트/체크 밸브 공용 나비 기호(수직 배관용) */
export function Valve({
  x,
  y,
  state,
  size = 10,
  kind = 'gate',
}: {
  x: number
  y: number
  state: ValvePosition
  size?: number
  kind?: 'gate' | 'check'
}) {
  const fill =
    state === 'open' ? '#16a34a' : state === 'closed' ? '#dc2626' : state === 'partial' ? '#f59e0b' : '#475569'
  const s = size
  // 수직 배관 위 나비 기호
  const pts = `${x - s},${y - s} ${x + s},${y - s} ${x - s},${y + s} ${x + s},${y + s}`
  return (
    <g>
      <polygon points={pts} fill={fill} stroke="#0f172a" strokeWidth={1.5} style={{ transition: 'fill 500ms' }} />
      {kind === 'check' && <line x1={x - s} y1={y} x2={x + s} y2={y} stroke="#0f172a" strokeWidth={1.5} />}
      {state === 'unknown' && (
        <text x={x} y={y + 3.5} textAnchor="middle" fontSize={10} fontWeight={800} fill="#e2e8f0">
          ?
        </text>
      )}
    </g>
  )
}

const switchColor: Record<SwitchState, string> = {
  normal: '#334155',
  activated: '#16a34a',
  fault: '#dc2626',
  unknown: '#1e293b',
}

export function SwitchBox({ x, y, label, state }: { x: number; y: number; label: string; state: SwitchState }) {
  return (
    <g>
      <rect
        x={x - 15}
        y={y - 9}
        width={30}
        height={18}
        rx={3}
        fill={switchColor[state]}
        stroke={state === 'fault' ? '#fca5a5' : '#64748b'}
        strokeWidth={1.2}
        style={{ transition: 'fill 500ms' }}
      />
      <text x={x} y={y + 3.5} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#e2e8f0">
        {state === 'unknown' ? '?' : label}
      </text>
    </g>
  )
}

export function FocusRing({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill="none"
      stroke="#fbbf24"
      strokeWidth={2}
      strokeDasharray="5 4"
      className="focus-ring"
      pointerEvents="none"
    />
  )
}

/** 말풍선 주석. align=end 이면 x 가 오른쪽 끝. */
export function Callout({
  x,
  y,
  annotation,
  align = 'start',
}: {
  x: number
  y: number
  annotation: Annotation
  align?: 'start' | 'end' | 'middle'
}) {
  const fs = 9.5
  // 한글 전각 근사 폭
  const w = Array.from(annotation.text).reduce((acc, ch) => acc + (/[ㄱ-힝]/.test(ch) ? fs : fs * 0.58), 0) + 12
  const h = 16
  const left = align === 'start' ? x : align === 'end' ? x - w : x - w / 2
  const c = toneColor[annotation.tone]
  return (
    <g pointerEvents="none">
      <rect x={left} y={y - h / 2} width={w} height={h} rx={3} fill="#0b1015" stroke={c} strokeWidth={1.2} opacity={0.96} />
      <text x={left + 6} y={y + 3.4} fontSize={fs} fontWeight={700} fill={c}>
        {annotation.text}
      </text>
    </g>
  )
}
