import { ChevronLeft, ChevronRight, Play, RotateCcw, X } from 'lucide-react'
import type { OutreachAction, OutreachState } from '../domain/demo'

const labels = ['Start with the leadership signal', 'Inspect source evidence', 'Authorized doctor verifies meaning', 'Leadership governs the response', 'Referral is coordinated', 'Outcome returns to intelligence', 'Story complete']

export function GuidedDemoDock({ state, dispatch }: { state: OutreachState; dispatch: React.Dispatch<OutreachAction> }) {
  if (!state.guided) return <button className="guide-launch" onClick={() => dispatch({ type: 'START_GUIDE' })}><Play size={16} fill="currentColor" /> Start guided story</button>
  return <section className="guide-dock" aria-label="Guided leadership demo"><div><span>GUIDED STORY · {state.guideStep + 1} / 7</span><strong>{labels[state.guideStep]}</strong></div><div className="guide-actions"><button aria-label="Previous guided step" disabled={state.guideStep === 0} onClick={() => dispatch({ type: 'PREVIOUS_GUIDE' })}><ChevronLeft /></button><button onClick={() => dispatch({ type: 'ADVANCE_GUIDE' })} disabled={state.guideStep === 6}>Next <ChevronRight /></button><button aria-label="Reset demo" onClick={() => dispatch({ type: 'RESET' })}><RotateCcw /></button><button aria-label="Exit guided story" onClick={() => dispatch({ type: 'EXIT_GUIDE' })}><X /></button></div></section>
}
