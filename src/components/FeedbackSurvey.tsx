import { useRef, useState } from 'react'
import { expertMinutes, findInspection, type SimState } from '../engine/simulation'
import type { Scenario } from '../types/scenario'

type Effect = 'effective' | 'needs-work'

const EFFECT_LABEL: Record<Effect, string> = { effective: '매우 효과적', 'needs-work': '보완 필요' }

function fallbackCopy(text: string): boolean {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.style.position = 'fixed'
  ta.style.opacity = '0'
  document.body.appendChild(ta)
  ta.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(ta)
  return ok
}

export default function FeedbackSurvey({ scenario, sim }: { scenario: Scenario; sim: SimState }) {
  const [fit, setFit] = useState<number | null>(null)
  const [effect, setEffect] = useState<Effect | null>(null)
  const [comment, setComment] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const showToast = (msg: string) => {
    setToast(msg)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 3000)
  }

  const buildText = () => {
    const v = scenario.verdict
    const h = (id: string | null) => scenario.hypotheses.find((x) => x.id === id)?.shortLabel ?? '—'
    const path = sim.log.length
      ? sim.log
          .map((l, i) => {
            const p = findInspection(scenario, l.inspectionId)
            return `  ${i + 1}. ${p?.label ?? l.inspectionId} (가설: ${h(l.hypothesisId)}, ~${l.atMin}분)`
          })
          .join('\n')
      : '  (점검 없이 판정)'
    const ruling = v.rulingOptions.find((r) => r.id === sim.finalRulingId)?.label.split('—')[0].trim() ?? '—'
    return [
      '[소방 점검 추론 시뮬레이터 피드백]',
      `시나리오: ${scenario.title}`,
      `소요 시간: ${sim.elapsedMin}분 (베테랑 ${expertMinutes(scenario)}분)`,
      `최종 원인: ${h(sim.finalHypothesisId)} (${sim.finalHypothesisId === v.correctHypothesisId ? '정답' : '오답'})`,
      `최종 판정: ${ruling} (${sim.finalRulingId === v.correctRulingId ? '정답' : '오답'})`,
      `점검 경로 (${sim.log.length}단계):`,
      path,
      '',
      `1) 사고과정 일치도: ${fit ? `${fit}/5점` : '미응답'}`,
      `2) 신입 교육 효용성: ${effect ? EFFECT_LABEL[effect] : '미응답'}`,
      `3) 한줄 피드백: ${comment.trim() || '—'}`,
    ].join('\n')
  }

  const copy = async () => {
    const text = buildText()
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      ok = fallbackCopy(text)
    }
    showToast(ok ? '복사되었습니다! 카카오톡에 붙여넣어 전달해주세요' : '복사에 실패했습니다. 다시 시도해주세요')
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col gap-1.5 text-[11.5px]">
      <div className="thin-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto">
        <div className="rounded border border-slate-700 px-1.5 py-1">
          <p className="leading-snug text-slate-200">
            <b className="mr-1 text-cyan-300">1</b>단서 → 가설 설정 → 표적 확인 흐름이 실제 현장 점검 사고과정과 일치합니까?
          </p>
          <div className="mt-1 flex items-center gap-1">
            <span className="text-[10px] text-slate-500">전혀</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setFit(n)}
                className={`h-7 flex-1 rounded font-bold ${fit === n ? 'bg-cyan-400 text-slate-900' : 'bg-slate-800 text-slate-300'}`}
              >
                {n}
              </button>
            ))}
            <span className="text-[10px] text-slate-500">매우</span>
          </div>
        </div>

        <div className="rounded border border-slate-700 px-1.5 py-1">
          <p className="leading-snug text-slate-200">
            <b className="mr-1 text-cyan-300">2</b>신입 점검원에게 '무작정 다 눌러보지 않고 원인을 좁히는 법'을 가르치는 데 효과적일까요?
          </p>
          <div className="mt-1 flex gap-1">
            {(Object.keys(EFFECT_LABEL) as Effect[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setEffect(k)}
                className={`h-7 flex-1 rounded font-bold ${
                  effect === k ? (k === 'effective' ? 'bg-green-400 text-slate-900' : 'bg-amber-300 text-slate-900') : 'bg-slate-800 text-slate-300'
                }`}
              >
                {EFFECT_LABEL[k]}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded border border-slate-700 px-1.5 py-1">
          <p className="mb-1 leading-snug text-slate-200">
            <b className="mr-1 text-cyan-300">3</b>한줄 피드백
          </p>
          <input
            type="text"
            value={comment}
            maxLength={200}
            onChange={(e) => setComment(e.target.value)}
            placeholder="현장감이나 보완할 점을 적어주세요"
            className="h-7 w-full rounded border border-slate-700 bg-slate-950 px-2 text-[12px] text-slate-100 outline-none placeholder:text-slate-600 focus:border-cyan-500"
          />
        </div>
      </div>

      <button type="button" onClick={copy} className="shrink-0 rounded-md bg-cyan-500 py-1.5 text-[12px] font-bold text-slate-900 active:bg-cyan-400">
        피드백 결과 복사하기
      </button>

      {toast && (
        <div className="pointer-events-none absolute inset-x-2 bottom-10 z-30 rounded-md bg-slate-100 px-2 py-1.5 text-center text-[11.5px] font-bold text-slate-900 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}
