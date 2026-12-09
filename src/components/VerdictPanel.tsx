import type { Dispatch, ReactNode } from 'react'
import type { SimAction, SimState } from '../engine/simulation'
import type { Scenario } from '../types/scenario'

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-w-0 items-start gap-1.5 rounded-md border px-2 py-1.5 text-left text-[11.5px] leading-snug transition-colors ${
        active ? 'border-amber-400 bg-amber-400/10 text-amber-100' : 'border-slate-700 bg-slate-900 text-slate-200'
      }`}
    >
      <span
        className={`mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 ${active ? 'border-amber-400 bg-amber-400' : 'border-slate-500'}`}
      />
      <span className="min-w-0">{children}</span>
    </button>
  )
}

export default function VerdictPanel({
  scenario,
  sim,
  dispatch,
}: {
  scenario: Scenario
  sim: SimState
  dispatch: Dispatch<SimAction>
}) {
  const ready = sim.finalHypothesisId && sim.finalRulingId
  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      <div className="thin-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
        <div>
          <h2 className="mb-1 text-[10px] font-bold tracking-widest text-slate-400">① 최종 원인 확정</h2>
          <div className="grid gap-1">
            {scenario.hypotheses.map((h, i) => (
              <Choice key={h.id} active={sim.finalHypothesisId === h.id} onClick={() => dispatch({ type: 'chooseFinal', id: h.id })}>
                <span className="mr-1 font-bold text-slate-500">H{i + 1}</span>
                {h.label}
                {sim.excluded.includes(h.id) && <span className="ml-1 text-[10px] text-slate-500">(배제 표시함)</span>}
              </Choice>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-1 text-[10px] font-bold tracking-widest text-slate-400">② 점검 결과 판정</h2>
          <div className="grid grid-cols-2 gap-1">
            {scenario.verdict.rulingOptions.map((r) => (
              <Choice key={r.id} active={sim.finalRulingId === r.id} onClick={() => dispatch({ type: 'chooseRuling', id: r.id })}>
                {r.label}
              </Choice>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        disabled={!ready}
        onClick={() => dispatch({ type: 'submitVerdict' })}
        className="shrink-0 rounded-md bg-red-600 py-1.5 text-[13px] font-bold text-white transition-opacity disabled:opacity-30"
      >
        판정 확정 · 디브리핑 보기
      </button>
    </div>
  )
}
