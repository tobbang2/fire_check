import { useState } from 'react'
import ScenarioHub from './components/ScenarioHub'
import Simulator from './components/Simulator'
import { scenarios } from './data'

export default function App() {
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = scenarios.find((s) => s.id === activeId)

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#0b1015] font-sans text-slate-100">
      {active ? (
        <Simulator key={active.id} scenario={active} onExit={() => setActiveId(null)} />
      ) : (
        <ScenarioHub scenarios={scenarios} onStart={setActiveId} />
      )}

      {/* 세로 모드 안내 (CSS 미디어쿼리로 표시/숨김) */}
      <div className="portrait-overlay" role="alert">
        <div className="text-4xl">⟲</div>
        <p className="text-sm font-bold">원활한 계기판 확인을 위해 스마트폰을 가로로 회전해 주세요</p>
      </div>
    </div>
  )
}
