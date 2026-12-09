import type { ReactNode } from 'react'
import type { LampDef, LampState, Scenario, VisualState } from '../types/scenario'
import { diagramRegistry } from './diagrams'

const lampOn: Record<LampDef['tone'], string> = {
  red: 'bg-red-500 shadow-[0_0_8px_2px_rgba(239,68,68,0.7)]',
  amber: 'bg-amber-400 shadow-[0_0_8px_2px_rgba(251,191,36,0.7)]',
  green: 'bg-green-400 shadow-[0_0_8px_2px_rgba(74,222,128,0.6)]',
}

function Lamp({ def, state }: { def: LampDef; state: LampState }) {
  const lit = state !== 'off'
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-0.5">
      <span
        className={`h-2.5 w-2.5 rounded-full border border-black/40 transition-colors ${
          lit ? lampOn[def.tone] : 'bg-slate-700'
        } ${state === 'blink' ? 'lamp-blink' : ''}`}
      />
      <span className={`w-full truncate text-center text-[9px] leading-none ${lit ? 'text-slate-100' : 'text-slate-500'}`}>
        {def.label}
      </span>
    </div>
  )
}

export default function FieldPanel({
  scenario,
  state,
  headerRight,
}: {
  scenario: Scenario
  state: VisualState
  headerRight?: ReactNode
}) {
  const Diagram = diagramRegistry[scenario.diagram]
  return (
    <section className="flex h-full min-h-0 flex-col gap-1.5 bg-[#0b1015] p-1.5">
      {/* 수신기 미니 패널 */}
      <div className="rounded-md border border-slate-700 bg-gradient-to-b from-slate-800 to-slate-900 px-2 pb-1.5 pt-1">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[9px] font-bold tracking-wider text-slate-400">{scenario.panelName}</span>
          {headerRight}
        </div>
        <div className="flex gap-1">
          {scenario.lamps.map((l) => (
            <Lamp key={l.id} def={l} state={state.lamps[l.id] ?? 'off'} />
          ))}
        </div>
      </div>

      {/* 계통도 */}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-md border border-slate-800 bg-[#0a0f14]">
        <Diagram state={state} gauges={scenario.gauges} />
      </div>

      {/* 디지털 계기 판독 */}
      {scenario.gauges.length > 0 && <div className="grid shrink-0 gap-1" style={{ gridTemplateColumns: `repeat(${scenario.gauges.length}, minmax(0, 1fr))` }}>
        {scenario.gauges.map((g) => {
          const v = state.gauges[g.id] ?? null
          const abnormal = v !== null && g.normal && (v < g.normal[0] || v > g.normal[1])
          return (
            <div key={g.id} className="rounded border border-slate-800 bg-slate-900/80 px-1 py-0.5 text-center">
              <div className="truncate text-[9px] leading-tight text-slate-500">{g.label}</div>
              <div
                className={`font-mono text-[12px] font-bold leading-tight transition-colors ${
                  v === null ? 'text-slate-600' : abnormal ? 'text-red-400' : 'text-cyan-200'
                }`}
              >
                {v === null ? '--.--' : v.toFixed(g.unit === 'V' ? 1 : 2)}
                {v !== null && g.unit === 'V' && <span className="text-[9px] font-normal">V</span>}
              </div>
            </div>
          )
        })}
      </div>}
    </section>
  )
}
