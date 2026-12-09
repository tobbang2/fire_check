# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

소방시설 자체점검 추론 시뮬레이터 프로토타입 (React 19 + TypeScript + Vite 8 + Tailwind v4, `@tailwindcss/vite` 플러그인 — config 파일 없음, 테마는 `src/index.css`의 `@theme`).
감별진단 사고구조(초기 단서 → 의심 가설 → 표적 점검 → 최종 원인·법령 판정)가 소방시설관리업 실무 교육에 맞는지 검증하는 것이 목적이다. 대상은 소방기사 수준 신입 점검원이라 기초 용어 설명은 넣지 않는다.

## Commands

- `npm run build` — `tsc -b` 타입 검사 후 Vite 빌드. 테스트·린터는 없으므로 변경 후 이것으로 검증한다.
- `npm run dev -- --port 5188 --strictPort` — 개발 서버 (`.claude/launch.json`의 `dev` 구성). 5173은 이 머신의 다른 프로젝트가 쓰고 있어 사용하지 않는다.

## Architecture

시나리오는 **데이터 주도**다. 새 케이스 추가 = `src/data/`에 `Scenario` 객체 하나 + (설비 그림이 다르면) 계통도 렌더러 하나.

- `src/types/scenario.ts` — 전체 스키마. 핵심은 `VisualState`(램프·계기·밸브·배관·스위치·펌프·주석·포커스를 모두 `Record<기기id, 상태>`로 보관)와 부분 병합용 `VisualStatePatch`. 점검 포인트의 `effect`, 판정의 `resolvedEffect`가 모두 패치다. `annotations`에 `null`을 주면 삭제, `gauges` 값 `null`은 "아직 확인 안 함"(`--.--` 표시).
- `src/engine/simulation.ts` — `applyPatch`와 `createReducer(scenario)`. 단계는 `investigate → verdict → debrief`. 점검은 1회만 실행 가능하며 시간(`timeCostMin`) 누적, 패치 적용, 단서 추가, 당시 선택된 가설과 함께 `log`에 기록된다. 디브리핑은 `log`를 `verdict.expertPath`와 비교한다.
- `src/components/diagrams/` — `diagramRegistry`가 `Scenario.diagram` 키를 SVG 렌더러에 매핑한다. **기기 id 문자열은 데이터 파일과 렌더러가 공유하는 계약**이다: 렌더러의 `ANCHORS` 표(포커스 링·말풍선 좌표)와 `state.pipes/valves/...` 조회 키가 데이터의 id와 일치해야 하며, 맞지 않으면 조용히 그려지지 않는다. 데이터 파일 상단 주석에 id 목록이 있다.
- 디브리핑의 "조치 전/후" 토글은 상태를 바꾸지 않고 렌더 시점에 `applyPatch(sim.visual, verdict.resolvedEffect)`를 적용해 보여준다.

## UI constraints

- 스마트폰 가로모드 전용 (기준 844×390). 루트는 `h-dvh w-screen overflow-hidden`, 좌 45% 현장 상태판 / 우 55% 추론 Deck 고정. **페이지 세로 스크롤 금지** — 넘치는 내용은 내부 `min-h-0 flex-1 overflow-y-auto` 영역에서만 스크롤.
- 세로 모드(폭 ≤900px)는 회전 안내 오버레이로 덮는다.
- 외부 UI/상태 라이브러리 추가하지 않는 것이 원칙.

## Content rules

- 법적 유권해석 논란·함정 문제는 배제하고, 명확한 물리적/기능적 이상과 NFTC 위반만 다룬다. 시나리오 단서는 물리적으로 일관돼야 한다 (예: Case 01은 OS&Y **완전 폐쇄**면 주펌프가 기동할 수 없어 **반개방**으로 설정했고, 1차측 압력계는 OS&Y 상류 입상관에 배치).
- 법령 조항 번호(NFTC 103 2.5.16 등)는 현행 고시 원문과 대조되지 않은 상태다. `verdict.regulationNote`로 화면에 안내 문구를 표시한다.
