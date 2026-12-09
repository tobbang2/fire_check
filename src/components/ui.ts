import type { EvidenceEffect, Tone } from '../types/scenario'

export const toneText: Record<Tone, string> = {
  info: 'text-sky-300',
  ok: 'text-green-400',
  warn: 'text-amber-300',
  fault: 'text-red-400',
}

export const toneBorder: Record<Tone, string> = {
  info: 'border-sky-500/40',
  ok: 'border-green-500/40',
  warn: 'border-amber-400/50',
  fault: 'border-red-500/60',
}

export const toneDot: Record<Tone, string> = {
  info: 'bg-sky-400',
  ok: 'bg-green-400',
  warn: 'bg-amber-400',
  fault: 'bg-red-500',
}

export const evidenceLabel: Record<EvidenceEffect, { text: string; cls: string }> = {
  rules_out: { text: '배제', cls: 'bg-slate-700 text-slate-200' },
  supports: { text: '지지', cls: 'bg-amber-500/20 text-amber-300' },
  confirms: { text: '확정', cls: 'bg-red-500/25 text-red-300' },
}
