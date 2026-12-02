import { Activity, BriefcaseMedical, House, Languages, Route, Sparkles } from 'lucide-react'
import type { OutreachAction, OutreachState, View } from '../domain/demo'

const items: Array<{ view: View; label: string; icon: typeof House }> = [
  { view: 'leadership', label: 'Leadership', icon: House },
  { view: 'signal', label: 'Signal evidence', icon: Activity },
  { view: 'field', label: 'Field preview', icon: Languages },
  { view: 'doctor', label: 'Doctor review', icon: BriefcaseMedical },
  { view: 'referrals', label: 'Referral operations', icon: Route },
]

export function OutreachShell({ state, dispatch, children }: { state: OutreachState; dispatch: React.Dispatch<OutreachAction>; children: React.ReactNode }) {
  return (
    <div className={`outreach-app ${state.guided ? 'guided-active' : ''}`}>
      <aside className="sidebar">
        <div className="brand"><div><strong>Collaborative<br />Intelligence</strong><small>Medical Outreach</small></div></div>
        <nav aria-label="Role and workspace previews">
          {items.map(({ view, label, icon: Icon }) => <button key={view} disabled={state.guided} className={state.view === view ? 'active' : ''} onClick={() => dispatch({ type: 'NAVIGATE', view })}><Icon size={18} />{label}</button>)}
        </nav>
        <div className="pilot-note"><Sparkles size={18} /><strong>20-worker pilot concept</strong><span>Assamese + Bodo · network AI</span></div>
        <p className="demo-credit sidebar-credit"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p>
      </aside>
      <div className="app-frame">
        <header className="topbar"><div><span className="eyebrow">SwasthyaMitra · capability mockup</span><h1>SwasthyaMitra Collaborative Intelligence</h1></div><div className="top-meta"><span className="live-dot">Demo ready</span><span>18 Jul 2026 · Synthetic</span></div></header>
        <div className="mobile-nav" aria-label="Mobile workspace navigation">{items.map(({ view, label }) => <button key={view} disabled={state.guided} className={state.view === view ? 'active' : ''} onClick={() => dispatch({ type: 'NAVIGATE', view })}>{label}</button>)}</div>
        <main id="main-content">{children}</main>
        <footer>Illustrative capability prototype · No live patient data, diagnosis, telephony, messaging, model, or hospital integration<p className="demo-credit"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p></footer>
      </div>
    </div>
  )
}
