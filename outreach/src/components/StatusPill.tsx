import { CircleCheck, CircleDashed, TriangleAlert } from 'lucide-react'

export function StatusPill({ tone = 'neutral', children }: { tone?: 'good' | 'warn' | 'neutral'; children: React.ReactNode }) {
  const Icon = tone === 'good' ? CircleCheck : tone === 'warn' ? TriangleAlert : CircleDashed
  return <span className={`status-pill ${tone}`}><Icon size={14} aria-hidden="true" />{children}</span>
}
