import { useState } from 'react'
import { expertMinutes, findInspection, type SimState } from '../engine/simulation'
import type { Scenario } from '../types/scenario'
import FeedbackSurvey from './FeedbackSurvey'
import { evidenceLabel } from './ui'

type Tab = 'path' | 'law' | 'action' | 'survey'

function Mark({ ok }: { ok: boolean }) {
  return (
    <span className={`rounded px-1 text-[10px] font-bold ${ok ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
      {ok ? '정답' : '오답'}
    </span>
  )
}

export default function DebriefPanel({ scenario, sim }: { scenario: Scenario; sim: SimState }) {
  const [tab, setTab] = useState<Tab>('path')
  const v = scenario.verdict
  const hypoOk = sim.finalHypothesisId === v.correctHypothesisId
  const rulingOk = sim.finalRulingId === v.correctRulingId
  const expertMin = expertMinutes(scenario)
  const chosen = scenario.hypotheses.find((h) => h.id === sim.finalHypothesisId)
  const hIndex = (id: string | null) => {
    const i = scenario.hypotheses.findIndex((h) => h.id === id)
    return i >= 0 ? `H${i + 1}` : '—'
  }
  const expertIds = new Set(v.expertPath.steps.map((s) => s.inspectionId))

  const tabs: { id: Tab; label: string }[] = [
    { id: 'path', label: '추론 경로 비교' },
    { id: 'law', label: '관련 기준' },
    { id: 'action', label: '조치 사항' },
    { id: 'survey', label: '검증 설문' },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      {/* 결과 요약 */}
      <div className="grid shrink-0 grid-cols-3 gap-1 text-[11px]">
        <div className="rounded border border-slate-800 bg-slate-900/70 px-1.5 py-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500">
            원인 <Mark ok={hypoOk} />
          </div>
          <div className="truncate font-semibold text-slate-100">{chosen?.shortLabel ?? '—'}</div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-900/70 px-1.5 py-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500">
            판정 <Mark ok={rulingOk} />
          </div>
          <div className="truncate font-semibold text-slate-100">
            {v.rulingOptions.find((r) => r.id === sim.finalRulingId)?.label.split('—')[0].trim()}
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-900/70 px-1.5 py-1">
          <div className="text-[10px] text-slate-500">소요 시간</div>
          <div className="font-mono font-bold text-cyan-200">
            {sim.elapsedMin}분 <span className="text-slate-500">/ 베테랑 {expertMin}분</span>
          </div>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex shrink-0 gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded py-1 text-[11px] font-bold ${
              tab === t.id ? 'bg-slate-200 text-slate-900' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto rounded-md border border-slate-800 bg-slate-900/50 p-1.5">
        {tab === 'path' && (
          <div className="grid grid-cols-2 gap-2">
            <div className="min-w-0">
              <h3 className="mb-1 text-[10px] font-bold tracking-widest text-slate-400">내 경로 · {sim.log.length}단계</h3>
              {sim.log.length === 0 && <p className="text-[11px] text-slate-500">점검 없이 판정했습니다.</p>}
              <ol className="space-y-1">
                {sim.log.map((l, i) => {
                  const p = findInspection(scenario, l.inspectionId)
                  if (!p) return null
                  const ev = p.evidence[0]
                  const redundant = !expertIds.has(p.id)
                  return (
                    <li key={l.inspectionId} className={`rounded border px-1.5 py-1 text-[11px] ${redundant ? 'border-slate-800' : 'border-cyan-800'}`}>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <span className="font-bold text-slate-300">{i + 1}</span>
                        <span>가설 {hIndex(l.hypothesisId)}</span>
                        <span className="ml-auto font-mono">~{l.atMin}′</span>
                      </div>
                      <div className="leading-tight text-slate-100">{p.label}</div>
                      <div className="mt-0.5 flex gap-1">
                        {ev && (
                          <span className={`rounded px-1 text-[9.5px] font-bold ${evidenceLabel[ev.effect].cls}`}>
                            {hIndex(ev.hypothesisId)} {evidenceLabel[ev.effect].text}
                          </span>
                        )}
                        {redundant && <span className="text-[9.5px] text-slate-500">· 최단 경로 밖</span>}
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
            <div className="min-w-0">
              <h3 className="mb-1 text-[10px] font-bold tracking-widest text-amber-300">베테랑 최단 경로 · {v.expertPath.steps.length}단계</h3>
              <p className="mb-1 rounded bg-amber-400/10 px-1.5 py-1 text-[11px] leading-snug text-amber-100">{v.expertPath.opening}</p>
              <ol className="space-y-1">
                {v.expertPath.steps.map((s, i) => {
                  const p = findInspection(scenario, s.inspectionId)
                  return (
                    <li key={s.inspectionId} className="rounded border border-amber-500/40 px-1.5 py-1 text-[11px]">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <span className="font-bold text-amber-300">{i + 1}</span>
                        <span>가설 {hIndex(s.hypothesisId)}</span>
                        <span className="ml-auto font-mono">+{p?.timeCostMin}′</span>
                      </div>
                      <div className="leading-tight text-slate-100">{p?.label}</div>
                      <div className="mt-0.5 leading-snug text-slate-400">{s.reasoning}</div>
                    </li>
                  )
                })}
              </ol>
            </div>
            <div className="col-span-2 rounded border border-red-500/40 bg-red-500/5 px-1.5 py-1 text-[11px] leading-snug text-slate-200">
              <span className="mr-1 font-bold text-red-300">근본 원인</span>
              {v.rootCause}
            </div>
          </div>
        )}

        {tab === 'law' && (
          <div className="space-y-1.5">
            {v.regulations.map((r) => (
              <div key={r.code + r.clause} className="rounded border border-slate-700 px-1.5 py-1">
                <div className="flex flex-wrap items-baseline gap-1">
                  <span className="rounded bg-sky-500/15 px-1 font-mono text-[10px] font-bold text-sky-300">
                    {r.code} {r.clause}
                  </span>
                  <span className="text-[11.5px] font-bold text-slate-100">{r.title}</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{r.summary}</p>
              </div>
            ))}
            {v.regulationNote && <p className="text-[10px] text-slate-500">※ {v.regulationNote}</p>}
          </div>
        )}

        {tab === 'survey' && <FeedbackSurvey scenario={scenario} sim={sim} />}

        {tab === 'action' && (
          <ol className="list-decimal space-y-1 pl-4 text-[11.5px] leading-snug text-slate-200">
            {v.correctiveActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
