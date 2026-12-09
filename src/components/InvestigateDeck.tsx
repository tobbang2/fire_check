import type { Dispatch, ReactNode } from 'react'
import type { SimAction, SimState } from '../engine/simulation'
import type { Scenario } from '../types/scenario'
import { toneBorder, toneDot, toneText } from './ui'

function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-1 flex items-center justify-between">
      <h2 className="text-[10px] font-bold tracking-widest text-slate-400">{children}</h2>
      {right}
    </div>
  )
}

export default function InvestigateDeck({
  scenario,
  sim,
  dispatch,
}: {
  scenario: Scenario
  sim: SimState
  dispatch: Dispatch<SimAction>
}) {
  const selected = scenario.hypotheses.find((h) => h.id === sim.selectedHypothesisId) ?? null
  const done = new Set(sim.log.map((l) => l.inspectionId))
  const targets = selected
    ? scenario.inspectionPoints.filter((p) => p.targetHypothesisIds.includes(selected.id))
    : []
  // 점검으로 얻은 단서는 최신순으로 위에, 초기 단서는 원래 순서로 아래에
  const clues = [
    ...sim.clues.filter((c) => c.sourceInspectionId).reverse(),
    ...sim.clues.filter((c) => !c.sourceInspectionId),
  ]

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      {/* 현재 단서 */}
      <div className="flex min-h-0 flex-1 flex-col rounded-md border border-slate-800 bg-slate-900/60 p-1.5">
        <SectionTitle right={<span className="text-[10px] text-slate-500">{sim.clues.length}건</span>}>현재 단서</SectionTitle>
        <ul className="thin-scroll min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
          {clues.map((c) => {
            const fresh = c.id === sim.latestClueId
            const src = c.sourceInspectionId ? scenario.inspectionPoints.find((p) => p.id === c.sourceInspectionId) : null
            return (
              <li
                key={c.id}
                className={`flex gap-1.5 rounded border px-1.5 py-1 text-[11.5px] leading-snug ${toneBorder[c.tone]} ${
                  fresh ? 'bg-slate-800' : 'bg-slate-900/40'
                }`}
              >
                <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${toneDot[c.tone]}`} />
                <span className="min-w-0">
                  {src && <span className="mr-1 text-[10px] font-bold text-slate-500">[{src.location}]</span>}
                  <span className={fresh ? toneText[c.tone] : 'text-slate-200'}>{c.text}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      {/* 의심 가설 */}
      <div className="shrink-0">
        <SectionTitle right={<span className="text-[9px] text-slate-500">탭: 선택 · ✕: 배제 표시</span>}>의심 가설</SectionTitle>
        <div className="grid grid-cols-3 gap-1">
          {scenario.hypotheses.map((h, i) => {
            const isSel = h.id === sim.selectedHypothesisId
            const isEx = sim.excluded.includes(h.id)
            return (
              <div
                key={h.id}
                className={`relative flex min-w-0 rounded-md border transition-colors ${
                  isSel ? 'border-amber-400 bg-amber-400/10' : 'border-slate-700 bg-slate-900'
                } ${isEx ? 'opacity-45' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'selectHypothesis', id: h.id })}
                  className="min-w-0 flex-1 px-1.5 py-1 text-left"
                  title={h.label}
                >
                  <span className="block text-[9px] font-bold text-slate-500">H{i + 1}</span>
                  <span className={`block text-[11.5px] font-bold leading-tight ${isEx ? 'line-through' : ''} ${isSel ? 'text-amber-200' : 'text-slate-100'}`}>
                    {h.shortLabel}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'toggleExclude', id: h.id })}
                  aria-label={isEx ? '배제 해제' : '배제 표시'}
                  className={`w-6 shrink-0 rounded-r-md border-l text-[11px] ${
                    isEx ? 'border-slate-600 bg-slate-700 text-slate-200' : 'border-slate-800 text-slate-500 hover:text-slate-200'
                  }`}
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* 표적 점검 */}
      <div className="flex shrink-0 flex-col rounded-md border border-slate-800 bg-slate-900/60 p-1.5">
        <SectionTitle
          right={
            <span className="font-mono text-[11px] font-bold text-cyan-300">
              소모 {String(sim.elapsedMin).padStart(2, '0')}분
            </span>
          }
        >
          표적 점검 포인트
        </SectionTitle>
        {selected ? (
          <>
            <p className="mb-1 truncate text-[10px] text-slate-400" title={selected.expectation}>
              예상: {selected.expectation}
            </p>
            <div className="grid grid-cols-2 gap-1">
              {targets.map((p) => {
                const isDone = done.has(p.id)
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isDone}
                    onClick={() => dispatch({ type: 'inspect', id: p.id })}
                    className={`flex min-w-0 items-center gap-1.5 rounded border px-1.5 py-1 text-left transition-colors ${
                      isDone
                        ? 'border-slate-800 bg-slate-900 text-slate-500'
                        : 'border-cyan-700/60 bg-cyan-950/40 text-cyan-50 active:bg-cyan-900/60'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] text-slate-400">{p.location}</span>
                      <span className="block text-[11px] font-semibold leading-tight">{p.label}</span>
                    </span>
                    <span className={`shrink-0 font-mono text-[10px] font-bold ${isDone ? 'text-green-500' : 'text-cyan-300'}`}>
                      {isDone ? '✓' : `+${p.timeCostMin}′`}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <p className="py-2 text-center text-[11px] text-slate-500">가설을 선택하면 검증용 점검 포인트가 표시됩니다.</p>
        )}
      </div>
    </div>
  )
}
