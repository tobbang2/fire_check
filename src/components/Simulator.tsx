import { useMemo, useReducer, useState } from 'react'
import type { Scenario } from '../types/scenario'
import DebriefPanel from './DebriefPanel'
import FieldPanel from './FieldPanel'
import InvestigateDeck from './InvestigateDeck'
import VerdictPanel from './VerdictPanel'
import { applyPatch, createReducer, initSim, type Phase } from '../engine/simulation'

const PHASES: { id: Phase; label: string }[] = [
  { id: 'investigate', label: '추론' },
  { id: 'verdict', label: '판정' },
  { id: 'debrief', label: '디브리핑' },
]

export default function Simulator({ scenario, onExit }: { scenario: Scenario; onExit: () => void }) {
  const reducer = useMemo(() => createReducer(scenario), [scenario])
  const [sim, dispatch] = useReducer(reducer, scenario, initSim)
  const [showBrief, setShowBrief] = useState(false)
  const [showResolved, setShowResolved] = useState(true)

  const inDebrief = sim.phase === 'debrief'
  const visual = inDebrief && showResolved ? applyPatch(sim.visual, scenario.verdict.resolvedEffect) : sim.visual

  return (
    <div className="relative flex h-dvh w-screen overflow-hidden bg-[#0b1015] font-sans text-slate-100">
      {/* 좌측 45% — 현장 상태판 */}
      <div className="h-full w-[45%] min-w-0 border-r border-slate-800">
        <FieldPanel
          scenario={scenario}
          state={visual}
          headerRight={
            inDebrief ? (
              <div className="flex overflow-hidden rounded border border-slate-600 text-[9px] font-bold">
                {[
                  { v: false, label: '조치 전' },
                  { v: true, label: '조치 후' },
                ].map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    onClick={() => setShowResolved(o.v)}
                    className={`px-1.5 py-0.5 ${showResolved === o.v ? 'bg-slate-200 text-slate-900' : 'text-slate-400'}`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            ) : (
              <span className="font-mono text-[9px] text-slate-500">LIVE</span>
            )
          }
        />
      </div>

      {/* 우측 55% — 추론 Deck */}
      <main className="flex h-full w-[55%] min-w-0 flex-col gap-1.5 p-1.5">
        {/* 헤더 */}
        <header className="relative flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onExit}
            className="shrink-0 rounded border border-slate-600 px-1.5 py-0.5 text-[10px] font-bold text-slate-200"
          >
            ← 목록으로
          </button>
          <span className="shrink-0 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">{scenario.domain}</span>
          <h1 className="min-w-0 flex-1 truncate text-[12.5px] font-bold">{scenario.title}</h1>
          <button
            type="button"
            onClick={() => setShowBrief((s) => !s)}
            className="shrink-0 rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300"
          >
            개요
          </button>
          <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-cyan-300">
            ⏱ {String(sim.elapsedMin).padStart(2, '0')}분
          </span>
          {showBrief && (
            <div
              className="absolute right-0 top-full z-20 mt-1 w-full rounded-md border border-slate-600 bg-slate-900 p-2 text-[11.5px] leading-snug text-slate-200 shadow-xl"
              onClick={() => setShowBrief(false)}
            >
              <div className="mb-0.5 text-[10px] font-bold text-slate-400">상황 개요</div>
              {scenario.summary}
            </div>
          )}
        </header>

        {/* 본문 */}
        <div className="min-h-0 flex-1">
          {sim.phase === 'investigate' && <InvestigateDeck scenario={scenario} sim={sim} dispatch={dispatch} />}
          {sim.phase === 'verdict' && <VerdictPanel scenario={scenario} sim={sim} dispatch={dispatch} />}
          {sim.phase === 'debrief' && <DebriefPanel scenario={scenario} sim={sim} />}
        </div>

        {/* 하단 탭 */}
        <nav className="flex shrink-0 gap-1">
          {PHASES.map((p) => {
            const active = sim.phase === p.id
            const enabled =
              p.id === 'investigate' ? sim.phase !== 'debrief' : p.id === 'verdict' ? sim.phase !== 'debrief' : inDebrief
            return (
              <button
                key={p.id}
                type="button"
                disabled={!enabled || active}
                onClick={() => dispatch({ type: p.id === 'investigate' ? 'backToInvestigate' : 'goVerdict' })}
                className={`flex-1 rounded-md py-1.5 text-[12px] font-bold transition-colors ${
                  active
                    ? p.id === 'verdict'
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-200 text-slate-900'
                    : enabled
                      ? p.id === 'verdict'
                        ? 'border border-red-500/60 text-red-300'
                        : 'border border-slate-700 text-slate-300'
                      : 'border border-slate-800 text-slate-600'
                }`}
              >
                {p.id === 'verdict' && !active ? '최종 원인 확정 · 판정 →' : p.label}
              </button>
            )
          })}
          {inDebrief && (
            <button
              type="button"
              onClick={() => {
                setShowResolved(true)
                dispatch({ type: 'reset' })
              }}
              className="rounded-md border border-cyan-700 px-3 py-1.5 text-[12px] font-bold text-cyan-300"
            >
              다시 하기
            </button>
          )}
        </nav>
      </main>
    </div>
  )
}
