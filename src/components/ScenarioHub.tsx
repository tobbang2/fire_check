import type { Scenario } from '../types/scenario'

export default function ScenarioHub({ scenarios, onStart }: { scenarios: Scenario[]; onStart: (id: string) => void }) {
  return (
    <div className="flex h-dvh w-full flex-col gap-2 p-3">
      <h1 className="shrink-0 text-[12px] font-bold tracking-wide text-slate-400">소방시설 자체점검 추론 시뮬레이터 · 시나리오 선택</h1>
      <div className="flex min-h-0 flex-1 gap-3">
        {scenarios.map((s) => (
          <article
            key={s.id}
            className="flex min-w-0 flex-1 flex-col justify-between rounded-xl border border-slate-700 bg-gradient-to-b from-slate-800/70 to-slate-900 p-4"
          >
            <div className="min-h-0 space-y-2">
              <span className="inline-block rounded bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-300">{s.domain}</span>
              <h2 className="text-[16px] font-bold leading-snug">{s.title}</h2>
              <p className="line-clamp-2 text-[12px] leading-snug text-slate-400">{s.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => onStart(s.id)}
              className="mt-3 shrink-0 rounded-lg bg-cyan-500 py-2.5 text-[14px] font-bold text-slate-950 active:bg-cyan-400"
            >
              점검 시작하기
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
