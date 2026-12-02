import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import {
  Activity,
  ArrowRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileSearch,
  Headphones,
  Languages,
  LockKeyhole,
  Menu,
  MessageSquareText,
  Mic2,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react'
import { demoReducer, initialState, stageLabel, type View } from './domain/demo'

const navItems: Array<{ id: View; label: string; eyebrow: string; icon: typeof Activity }> = [
  { id: 'tower', label: 'Control Tower', eyebrow: 'Executive view', icon: Activity },
  { id: 'case', label: 'Case Journey', eyebrow: 'Clinical evidence', icon: ClipboardCheck },
  { id: 'automation', label: 'AI Workflows', eyebrow: 'Human oversight', icon: Bot },
  { id: 'voice', label: 'Voice Experience', eyebrow: 'Patient preparation', icon: Headphones },
  { id: 'templates', label: 'Templates', eyebrow: 'Dual governance', icon: FileCheck2 },
  { id: 'evidence', label: 'Evidence', eyebrow: 'Search & retrieval', icon: FileSearch },
]

const stages = [
  ['Detected', 'detected'],
  ['AI prepared', 'awaiting'],
  ['Patient prep', 'patient'],
  ['Clinician review', 'clinician'],
  ['Evidence complete', 'complete'],
] as const

const stageIndex = (stage: string) => {
  if (stage === 'escalated') return 2
  if (stage === 'blocked') return 2
  return stages.findIndex(([, id]) => id === stage)
}

function StatusPill({ status, tone = 'neutral' }: { status: string; tone?: 'neutral' | 'attention' | 'good' | 'ai' }) {
  return <span className={`status-pill ${tone}`} role="status" aria-live="polite"><span aria-hidden="true" />{status}</span>
}

function SectionTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="section-title">
      <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{description && <p className="section-copy">{description}</p>}</div>
      {action}
    </div>
  )
}

function WorkflowRail({ stage }: { stage: string }) {
  const current = stageIndex(stage)
  return (
    <div className="workflow-rail" aria-label={`Consent lifecycle: ${stageLabel[stage as keyof typeof stageLabel]}`}>
      {stages.map(([label, id], index) => (
        <div className={`rail-step ${index < current ? 'done' : ''} ${index === current ? 'active' : ''}`} key={id}>
          <span className="rail-dot">{index < current ? <Check size={13} /> : index + 1}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function Tower({ onNavigate, complete }: { onNavigate: (view: View) => void; complete: boolean }) {
  return (
    <div className="page-enter">
      <section className="hero-panel">
        <div className="hero-content">
          <div className="hero-kicker"><Sparkles size={15} /> AI prepares · People decide</div>
          <h1>Consent Control Tower</h1>
          <p>One view across patient understanding, clinical validation, document governance, and legal evidence—before a case becomes a day-of-procedure problem.</p>
          <div className="hero-actions">
            <button className="button light" onClick={() => onNavigate('case')}>Review highest-risk case <ArrowRight size={17} /></button>
            <span><ShieldCheck size={18} /> Workflow readiness, not a legal verdict</span>
          </div>
        </div>
        <div className="hero-orbit" aria-label="Closed consent evidence loop">
          <div className="orbit-center"><ShieldCheck size={28} /><strong>{complete ? 'Closed' : 'Live'}</strong><span>evidence loop</span></div>
          <span className="orbit-node node-one"><FileSearch size={16} /> Detect</span>
          <span className="orbit-node node-two"><Bot size={16} /> Prepare</span>
          <span className="orbit-node node-three"><UserCheck size={16} /> Approve</span>
        </div>
      </section>

      <div className="metric-grid">
        <article className="metric-card accent"><div className="metric-icon"><CircleAlert /></div><div><p>Cases needing action</p><strong>{complete ? '6' : '7'}</strong><span>2 high priority · synthetic</span></div></article>
        <article className="metric-card"><div className="metric-icon gold"><Clock3 /></div><div><p>Approaching procedure</p><strong>12</strong><span>within the next 48 hours</span></div></article>
        <article className="metric-card"><div className="metric-icon teal"><FileCheck2 /></div><div><p>Evidence complete</p><strong>{complete ? '95%' : '94%'}</strong><span>workflow readiness indicator</span></div></article>
        <article className="metric-card"><div className="metric-icon plum"><Languages /></div><div><p>Language support</p><strong>4</strong><span>Assamese-first preparation</span></div></article>
      </div>

      <div className="dashboard-grid">
        <section className="panel span-two">
          <SectionTitle eyebrow="PRIORITY QUEUE" title="Needs action now" description="Ordered by clinical risk, timing, and missing evidence—not a legal-compliance score." action={<button className="text-button">View all 7 <ChevronRight size={16} /></button>} />
          <div className={`case-row featured ${complete ? 'resolved' : ''}`}>
            <div className="risk-marker"><span>01</span></div>
            <div className="patient-avatar">AR</div>
            <div className="case-main"><div><strong>Arun Roy <span>· SYNTHETIC</span></strong><StatusPill status={complete ? 'Evidence complete' : 'High priority'} tone={complete ? 'good' : 'attention'} /></div><p>Craniotomy · Riverside · Tomorrow, 08:30</p><small>{complete ? 'Evidence bundle closed by Dr. Barua' : 'Alternatives discussion not linked to signed form'}</small></div>
            <div className="owner"><span>Accountable owner</span><strong>{complete ? 'Clinical Records' : 'Quality & Safety'}</strong></div>
            <button className="button primary" onClick={() => onNavigate(complete ? 'evidence' : 'case')}>{complete ? 'View evidence' : 'Review case'} <ArrowRight size={16} /></button>
          </div>
          <div className="case-row"><div className="risk-marker muted"><span>02</span></div><div className="patient-avatar blue">MB</div><div className="case-main"><div><strong>Maya Bora <span>· SYNTHETIC</span></strong><StatusPill status="Needs attention" /></div><p>Cardiac catheterisation · City Centre · 21 Jul</p><small>Interpreter acknowledgement awaiting witness</small></div><div className="owner"><span>Accountable owner</span><strong>Ward coordinator</strong></div><button className="icon-action" aria-label="Open Maya Bora case"><ChevronRight /></button></div>
          <div className="case-row"><div className="risk-marker muted"><span>03</span></div><div className="patient-avatar green">HJ</div><div className="case-main"><div><strong>H. Jain <span>· SYNTHETIC</span></strong><StatusPill status="Ready" tone="good" /></div><p>Endoscopy · North Bank · 22 Jul</p><small>Patient preparation and clinician confirmation complete</small></div><div className="owner"><span>Accountable owner</span><strong>Evidence complete</strong></div><button className="icon-action" aria-label="Open H Jain case"><ChevronRight /></button></div>
        </section>

        <section className="panel network-panel">
          <SectionTitle eyebrow="NETWORK SIGNAL" title="Readiness by facility" />
          {[
            ['Riverside', 92, 4], ['City Centre', 96, 2], ['North Bank', 88, 6], ['Eastgate', 94, 3],
          ].map(([name, value, action]) => <div className="facility-line" key={name}><div><strong>{name}</strong><span>{action} need action</span></div><div className="mini-bar"><i style={{ width: `${value}%` }} /></div><b>{value}%</b></div>)}
          <div className="network-note"><Building2 size={18} /><p><strong>One operating model</strong><span>Facility figures are synthetic and demonstrate future network visibility.</span></p></div>
        </section>
      </div>
    </div>
  )
}

function CaseJourney({ state, dispatch }: { state: typeof initialState; dispatch: React.Dispatch<Parameters<typeof demoReducer>[1]> }) {
  const gaps = [
    { title: 'Alternatives discussion', detail: 'Conversation noted, but evidence is not linked to the signed form.', severity: 'High', source: 'Form v3.2 · section 5' },
    { title: 'Assamese explanation', detail: 'Patient language is known; approved preparation has not yet run.', severity: 'Medium', source: 'Language preference · ADT' },
    { title: 'Clinician confirmation', detail: 'Final validation is required after patient questions are resolved.', severity: 'Required', source: 'High-risk pathway · QPS-07' },
  ]
  return (
    <div className="page-enter">
      <div className="case-heading">
        <div><button className="back-link" onClick={() => dispatch({ type: 'NAVIGATE', view: 'tower' })}>← Control Tower</button><p className="eyebrow">SYNTHETIC CASE · RIVERSIDE CAMPUS</p><h1>Neurosurgery consent journey</h1><p>Arun Roy · MRN DEMO-2048 · Craniotomy · Tomorrow, 08:30</p></div>
        <div className="case-heading-actions"><StatusPill status={stageLabel[state.stage]} tone={state.stage === 'complete' ? 'good' : 'attention'} /><button className="button secondary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'evidence' })}>Open evidence bundle</button></div>
      </div>
      <WorkflowRail stage={state.stage} />
      {state.staleJourney && <div className="alert-banner"><CircleAlert /><div><strong>Journey paused: template v3.3 is now active</strong><span>Quality review is required before any follow-up continues. Existing v3.2 evidence is preserved.</span></div><button className="button secondary" onClick={() => dispatch({ type: 'PREPARE' })}>Review change</button></div>}
      <div className="case-layout">
        <section className="panel">
          <SectionTitle eyebrow="AI GAP ANALYSIS" title="3 evidence gaps need attention" description="Each flag shows what was checked, why it matters, and who decides next." action={<StatusPill status="AI-prepared" tone="ai" />} />
          <div className="gap-list">
            {gaps.map((gap, index) => <article className="gap-card" key={gap.title}><div className={`gap-number n${index}`}>0{index + 1}</div><div className="gap-copy"><div><h3>{gap.title}</h3><span className="severity">{gap.severity}</span></div><p>{gap.detail}</p><small><FileSearch size={14} /> Evidence checked: {gap.source}</small></div><button className="icon-action" aria-label={`Open ${gap.title}`}><ChevronRight /></button></article>)}
          </div>
          <div className="ai-explain"><Bot /><div><strong>Why this case is prioritised</strong><p>Procedure timing, high-risk policy, and an unlinked alternatives discussion create a preventable evidence gap. This is a workflow recommendation—not a legal verdict.</p></div></div>
        </section>
        <aside className="panel case-aside">
          <SectionTitle eyebrow="ACCOUNTABILITY" title="People in the loop" />
          <div className="person-row"><div className="person-avatar berry">AD</div><div><strong>Ananya Das</strong><span>Quality & Patient Safety · current owner</span></div><StatusPill status="Review" tone="attention" /></div>
          <div className="person-row"><div className="person-avatar navy">RB</div><div><strong>Dr. R. Barua</strong><span>Neurosurgery · final clinical validation</span></div><StatusPill status="Required" /></div>
          <div className="person-row"><div className="person-avatar gold">LC</div><div><strong>Legal Compliance</strong><span>Template v3.2 policy approval</span></div><StatusPill status="Approved" tone="good" /></div>
          <hr />
          <div className="detail-pairs"><div><span>Patient language</span><strong>Assamese</strong></div><div><span>Consent purpose</span><strong>Clinical treatment</strong></div><div><span>Template</span><strong>Neurosurgery v3.2</strong></div><div><span>Last checked</span><strong>09:12 today</strong></div></div>
          {state.stage === 'detected' && <button className="button primary full" onClick={() => { dispatch({ type: 'PREPARE' }); dispatch({ type: 'NAVIGATE', view: 'automation' }) }}>Prepare response with AI <Sparkles size={16} /></button>}
          {state.clinicalQuestion && <button className="button primary full" onClick={() => dispatch({ type: 'RESOLVE_QUESTION' })}>Record clinician response</button>}
          {state.stage === 'clinician' && <button className="button primary full" onClick={() => dispatch({ type: 'VALIDATE' })}>Validate clinical conversation <Check size={16} /></button>}
          {state.stage === 'complete' && <button className="button success full" onClick={() => dispatch({ type: 'NAVIGATE', view: 'evidence' })}>Review closed evidence loop <ArrowRight size={16} /></button>}
        </aside>
      </div>
    </div>
  )
}

function Automation({ state, dispatch }: { state: typeof initialState; dispatch: React.Dispatch<Parameters<typeof demoReducer>[1]> }) {
  const ready = state.stage === 'awaiting'
  return (
    <div className="page-enter">
      <SectionTitle eyebrow="AI WORKFLOW ORCHESTRATION" title="Automation with visible human control" description="Agents prepare and coordinate work in the background. Clinical content and exceptions stop at named approval gates." action={<StatusPill status="No live calls · simulation" tone="ai" />} />
      <WorkflowRail stage={state.stage} />
      <div className="automation-grid">
        <section className="panel agent-map">
          <div className="map-header"><div><p className="eyebrow">ACTIVE RUN · WF-2048</p><h3>High-risk consent remediation</h3></div><span className="pulse-label"><i /> {ready ? 'Waiting for you' : 'Workflow active'}</span></div>
          <div className="rule-run"><CheckCircle2 /><div><strong>Routine reminder completed under pre-approved rule</strong><span>No clinical content · simulated SMS task · no human approval required</span></div><StatusPill status="Auto-run" tone="good" /></div>
          <div className="agent-chain">
            <article className="agent-node complete-node"><div className="agent-icon"><FileSearch /></div><div><small>DOCUMENT AGENT</small><strong>Gap analysis complete</strong><span>3 findings · sources attached</span></div><CheckCircle2 /></article>
            <div className="chain-line"><span>+2 sec</span></div>
            <article className="agent-node complete-node"><div className="agent-icon"><MessageSquareText /></div><div><small>CONTENT AGENT</small><strong>Assamese packet drafted</strong><span>Script v3.2 · plain-language rules</span></div><CheckCircle2 /></article>
            <div className="chain-line"><span>+4 sec</span></div>
            <article className={`agent-node ${ready ? 'active-node' : ''}`}><div className="agent-icon"><UserCheck /></div><div><small>HUMAN GATE</small><strong>Quality approval</strong><span>Clinical wording · patient contact</span></div>{ready ? <Clock3 /> : <CheckCircle2 />}</article>
            <div className="chain-line muted"><span>after approval</span></div>
            <article className="agent-node disabled-node"><div className="agent-icon"><Mic2 /></div><div><small>VOICE AGENT</small><strong>Patient preparation</strong><span>Identity check · approved script · teach-back</span></div><LockKeyhole /></article>
          </div>
        </section>
        <section className="approval-card">
          <div className="approval-top"><div className="ai-badge"><Sparkles /> AI PREPARED</div><span>Confidence: supported by 4 sources</span></div>
          <h2>{ready ? 'Approve patient preparation?' : state.stage === 'patient' ? 'Preparation approved' : 'Prepare remediation packet'}</h2>
          <p className="approval-intro">One Assamese preparation call using Legal + Clinical approved script v3.2, followed by a clinician task if understanding is incomplete.</p>
          <div className="content-preview"><div className="preview-head"><Languages /><div><strong>Approved-content preview</strong><span>Assamese · v3.2 · 2m 10s</span></div></div><p>“নমস্কাৰ। মই চিকিৎসালয়ৰ স্বয়ংক্ৰিয় সহায়ক। এইটো চিকিৎসকৰ পৰামৰ্শ নহয়…”</p><small>Hello. I am the hospital's automated assistant. This is not medical advice…</small></div>
          <div className="control-list"><div><Check /><span>Minimum identity check before disclosure</span></div><div><Check /><span>Clinical questions pause and route to Dr. Barua</span></div><div><Check /><span>Append-only demo receipt after every action</span></div></div>
          <div className="source-strip"><span>Sources</span><b>Form v3.2</b><b>QPS-07</b><b>Clinical approval</b><b>Legal approval</b></div>
          {state.stage === 'detected' && <button className="button primary full large" onClick={() => dispatch({ type: 'PREPARE' })}>Run AI preparation <Sparkles /></button>}
          {ready && <div className="approval-actions"><button className="button danger" onClick={() => dispatch({ type: 'REJECT' })}>Reject & escalate</button><button className="button primary" onClick={() => dispatch({ type: 'APPROVE' })}>Approve preparation <ArrowRight /></button></div>}
          {state.stage === 'patient' && <button className="button success full large" onClick={() => dispatch({ type: 'NAVIGATE', view: 'voice' })}><Check /> Approved by Ananya · Open patient preview</button>}
        </section>
      </div>
      <section className="panel receipts-panel"><SectionTitle eyebrow="AGENT WORK RECEIPTS" title="Every handoff is reviewable" description="Append-only in this demo session · not a cryptographically immutable production audit log." /><div className="receipt-table"><div className="receipt-head"><span>Time</span><span>Actor</span><span>Action & evidence</span><span>Oversight</span></div>{state.receipts.slice().reverse().map(r => <div className="receipt-row" key={r.id}><span>{r.time}</span><span><i className={`kind-dot ${r.kind}`} />{r.actor}</span><span><strong>{r.title}</strong><small>{r.detail}</small></span><span>{r.kind === 'ai' ? <StatusPill status="Reviewable" tone="ai" /> : <StatusPill status={r.kind === 'human' ? 'Human decision' : 'Recorded'} tone={r.kind === 'human' ? 'good' : 'neutral'} />}</span></div>)}</div></section>
    </div>
  )
}

function VoiceExperience({ state, dispatch }: { state: typeof initialState; dispatch: React.Dispatch<Parameters<typeof demoReducer>[1]> }) {
  const [speaking, setSpeaking] = useState(false)
  const fallbackTimer = useRef<number | null>(null)
  const canReveal = state.identityVerified === true
  const stopVoice = () => {
    if (fallbackTimer.current !== null) {
      window.clearTimeout(fallbackTimer.current)
      fallbackTimer.current = null
    }
    window.speechSynthesis?.cancel()
    setSpeaking(false)
  }
  const playVoice = () => {
    if (speaking) { stopVoice(); return }
    const voices = window.speechSynthesis?.getVoices?.() ?? []
    const localAssamese = voices.find(v => v.localService && v.lang.toLowerCase().startsWith('as'))
    if (!localAssamese) {
      setSpeaking(true)
      fallbackTimer.current = window.setTimeout(() => {
        fallbackTimer.current = null
        setSpeaking(false)
      }, 1800)
      return
    }
    const utterance = new SpeechSynthesisUtterance('নমস্কাৰ। মই চিকিৎসালয়ৰ স্বয়ংক্ৰিয় সহায়ক।')
    utterance.voice = localAssamese
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }
  useEffect(() => () => {
    if (fallbackTimer.current !== null) window.clearTimeout(fallbackTimer.current)
    window.speechSynthesis?.cancel()
  }, [])
  return (
    <div className="page-enter voice-page">
      <SectionTitle eyebrow="PATIENT EXPERIENCE PREVIEW" title="Assamese-first preparation, before the bedside" description="A controlled voice journey can explain approved information, check understanding, and route questions—while the clinician remains responsible for final consent." action={<div className="language-tabs"><button className="active">অসমীয়া</button><button>বাংলা</button><button>हिन्दी</button><button>English</button></div>} />
      <div className="voice-layout">
        <div className="phone-stage">
          <div className="phone-shell">
            <div className="phone-speaker" />
            <div className="phone-screen">
              <div className="call-header"><strong>Patient preview</strong><span>Secure · identity-gated</span></div>
              <div className="voice-identity"><div className="voice-orb"><Mic2 />{speaking && <span className="orb-pulse" />}</div><p className="assamese">নমস্কাৰ, অৰুণ</p><h3>{canReveal ? 'অস্ত্ৰোপচাৰৰ আগৰ প্ৰস্তুতি' : 'প্ৰথমে আপোনাৰ পৰিচয় নিশ্চিত কৰোঁ'}</h3><span>{canReveal ? 'Pre-procedure preparation' : 'Let us verify your identity first'}</span></div>
              {!canReveal ? <div className="identity-box"><LockKeyhole /><strong>No clinical details yet</strong><p>Confirm a minimum synthetic identity check to unlock the approved script.</p><button className="button primary full" onClick={() => dispatch({ type: 'VERIFY_ID', passed: true })}>Confirm identity</button><button className="button ghost full" onClick={() => dispatch({ type: 'VERIFY_ID', passed: false })}>I cannot verify</button></div> : <div className="transcript-box"><div className="transcript-meta"><StatusPill status="AI voice simulation" tone="ai" /><span>Script v3.2</span></div><p className="assamese large">“এই সহায়কজনে কেৱল অনুমোদিত তথ্য বুজাই দিব। চিকিৎসা সম্পৰ্কীয় সিদ্ধান্ত আপোনাৰ আৰু চিকিৎসকৰ মাজত হ'ব।”</p><p>This assistant will explain only approved information. Medical decisions remain between you and your clinician.</p><div className="waveform" aria-hidden="true">{Array.from({ length: 24 }).map((_, i) => <i key={i} style={{ height: `${10 + ((i * 17) % 28)}px` }} />)}</div><button className="play-button" onClick={playVoice}>{speaking ? <X /> : <Play fill="currentColor" />} {speaking ? 'Stop voice preview' : 'Play local voice preview'}</button><small className="translation-note">Prototype translation · hospital language review required</small></div>}
              <div className="call-footer"><ShieldCheck /><span>Identity-gated · approved script · human escalation</span></div>
            </div>
          </div>
        </div>
        <div className="voice-controls-panel">
          <div className="patient-safety-banner"><ShieldCheck /><div><strong>Clinical safety boundary active</strong><span>The assistant cannot diagnose, recommend, or capture final consent.</span></div></div>
          <div className="voice-step-list">
            <div className={`voice-step ${state.identityVerified !== null ? 'done' : 'active'}`}><span>{state.identityVerified ? <Check /> : 1}</span><div><strong>Minimum identity check</strong><p>Reveal no procedure details until the patient is verified.</p></div></div>
            <div className={`voice-step ${canReveal ? 'active' : ''}`}><span>2</span><div><strong>Approved explanation</strong><p>Assamese transcript with disclosure, purpose, and route to a person.</p></div></div>
            <div className="voice-step"><span>3</span><div><strong>Teach-back checkpoint</strong><p>Understanding is recorded as a structured outcome, not assumed from playback.</p></div></div>
          </div>
          {state.identityVerified === false && <div className="escalation-card"><CircleAlert /><div><strong>Identity not verified</strong><p>No clinical information was disclosed. A human callback task has been created.</p></div></div>}
          {canReveal && state.stage === 'patient' && <div className="teachback"><p className="eyebrow">TEACH-BACK</p><h3>What did the patient tell us?</h3><button onClick={() => dispatch({ type: 'TEACH_BACK', outcome: 'understood' })}><CheckCircle2 /><span><strong>Explained in own words</strong><small>Proceed to clinician validation</small></span><ChevronRight /></button><button onClick={() => dispatch({ type: 'TEACH_BACK', outcome: 'question' })}><MessageSquareText /><span><strong>Has a clinical question</strong><small>Pause and route to Dr. Barua</small></span><ChevronRight /></button></div>}
          {state.stage === 'clinician' && <div className="success-card"><CheckCircle2 /><div><strong>Preparation complete</strong><p>Teach-back recorded. The clinician now owns the final conversation and decision.</p></div><button className="button primary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'case' })}>Open clinician task</button></div>}
        </div>
      </div>
    </div>
  )
}

function Templates({ state, dispatch }: { state: typeof initialState; dispatch: React.Dispatch<Parameters<typeof demoReducer>[1]> }) {
  return (
    <div className="page-enter">
      <SectionTitle eyebrow="DOCUMENT INTELLIGENCE & GOVERNANCE" title="From scattered forms to one governed standard" description="AI finds possible gaps. Clinical and Legal Compliance reviewers independently decide what becomes an approved template." action={<button className="button secondary"><FileSearch /> Import form simulation</button>} />
      <div className="template-summary"><div><FileCheck2 /><p><strong>Neurosurgery informed consent</strong><span>Active v{state.templateVersion === 'v3.2' ? '3.2' : '3.3'} · Clinical treatment consent</span></p></div><StatusPill status={state.templateVersion === 'v3.3' ? 'v3.3 published' : 'v3.3 under review'} tone={state.templateVersion === 'v3.3' ? 'good' : 'attention'} /></div>
      <div className="consent-scope"><strong>Prototype scope</strong><span className="active">Clinical informed consent · interactive</span><span>Privacy & data sharing · future</span><span>Research consent · future</span></div>
      <div className="compare-grid">
        <section className="document-card legacy-doc"><div className="doc-header"><div><span>LEGACY IMPORT</span><h3>Neuro_Consent_Final_2.pdf</h3></div><StatusPill status="Unstructured" /></div><div className="paper"><div className="paper-title">CONSENT FOR SURGERY</div><p>I hereby consent to the operation described by the treating physician...</p><div className="paper-lines" /><p>Risks have been explained to me and I have had the opportunity to ask questions...</p><div className="paper-highlight missing">Alternatives: ____________________<span><CircleAlert /> AI: specific evidence not found</span></div><div className="paper-lines short" /><div className="signature-line"><span>Patient signature</span><span>Date</span></div></div></section>
        <section className="document-card governed-doc"><div className="doc-header"><div><span>GOVERNED DRAFT · v3.3</span><h3>Neurosurgery consent pathway</h3></div><StatusPill status="AI-assisted review" tone="ai" /></div><div className="coverage-list">{[
          ['Procedure & purpose', 'Structured and plain-language', true], ['Expected benefits', 'Clinical owner verified', true], ['Material risks', 'Procedure-specific · 8 items', true], ['Reasonable alternatives', 'Added from clinical pathway', true], ['Consequences of refusal', 'Requires final clinical approval', false], ['Questions & teach-back', 'Voice and bedside evidence linked', true], ['Interpreter / witness', 'Conditional workflow included', true],
        ].map(([title, detail, ok]) => <div className="coverage-row" key={String(title)}><span className={ok ? 'covered' : 'review'}>{ok ? <Check /> : <Clock3 />}</span><div><strong>{title}</strong><small>{detail}</small></div><StatusPill status={ok ? 'Covered' : 'Review'} tone={ok ? 'good' : 'attention'} /></div>)}</div></section>
      </div>
      <div className="governance-grid">
        <section className="panel"><SectionTitle eyebrow="FOUR-EYES CONTROL" title="Two approvals to publish" description="Medical accuracy and legal/policy alignment remain separate decisions." /><div className="approval-matrix"><div className="reviewer-card"><div className="person-avatar navy">RB</div><div><span>CLINICAL OWNER</span><strong>Dr. R. Barua</strong><small>Medical accuracy · risks · alternatives</small></div>{state.clinicalApproved ? <StatusPill status="Approved" tone="good" /> : <button className="button secondary" onClick={() => dispatch({ type: 'APPROVE_TEMPLATE', role: 'clinical' })}>Approve</button>}</div><div className="reviewer-card"><div className="person-avatar gold">LC</div><div><span>LEGAL COMPLIANCE</span><strong>Policy Review Team</strong><small>Legal language · policy · version controls</small></div>{state.legalApproved ? <StatusPill status="Approved" tone="good" /> : <button className="button secondary" onClick={() => dispatch({ type: 'APPROVE_TEMPLATE', role: 'legal' })}>Approve</button>}</div></div><button className="button primary full large" disabled={!state.clinicalApproved || !state.legalApproved || state.templateVersion === 'v3.3'} onClick={() => dispatch({ type: 'PUBLISH_TEMPLATE' })}>{state.templateVersion === 'v3.3' ? 'v3.3 published' : 'Publish governed v3.3'} <ArrowRight /></button></section>
        <section className="panel"><SectionTitle eyebrow="VERSION HISTORY" title="Every change stays traceable" /><div className="version-timeline"><div className="version active"><span>v3.3</span><div><strong>{state.templateVersion === 'v3.3' ? 'Published' : 'Under dual review'}</strong><p>Structured alternatives · voice teach-back linkage</p><small>Clinical: {state.clinicalApproved ? 'approved' : 'pending'} · Legal: {state.legalApproved ? 'approved' : 'pending'}</small></div></div><div className="version"><span>v3.2</span><div><strong>Current production reference</strong><p>Approved 12 Jun · 42 synthetic journeys</p><small>Evidence remains attached after supersession</small></div></div><div className="version"><span>v3.1</span><div><strong>Superseded</strong><p>Archived with full history</p></div></div></div></section>
      </div>
    </div>
  )
}

function Evidence({ state }: { state: typeof initialState }) {
  const complete = state.stage === 'complete'
  return (
    <div className="page-enter">
      <SectionTitle eyebrow="EVIDENCE & RETRIEVAL" title="Find the complete story—not just the signed page" description="Search links the form, conversation, language support, approvals, exceptions, and clinician outcome in one reviewable record." action={<button className="button secondary">Print review bundle</button>} />
      <div className="evidence-search"><Search /><input aria-label="Search synthetic evidence" defaultValue="Arun Roy · neurosurgery" /><kbd>⌘ K</kbd><button className="button primary">Search</button></div>
      <div className="evidence-layout">
        <section className="panel evidence-main"><div className="bundle-header"><div><div className={`bundle-seal ${complete ? 'closed' : ''}`}>{complete ? <CheckCircle2 /> : <Clock3 />}</div><div><p className="eyebrow">CASE EVIDENCE BUNDLE · DEMO-2048</p><h2>{complete ? 'Evidence loop closed' : 'Evidence assembly in progress'}</h2><span>Craniotomy · Template v3.2 · Assamese · Riverside campus</span></div></div><StatusPill status={complete ? 'Evidence complete' : stageLabel[state.stage]} tone={complete ? 'good' : 'attention'} /></div><div className="bundle-disclaimer"><ShieldCheck /><span>This bundle supports human review. It does not determine that consent is legally valid.</span></div><div className="evidence-timeline">{state.receipts.map((receipt, index) => <article key={receipt.id}><div className={`event-icon ${receipt.kind}`}>{receipt.kind === 'ai' ? <Bot /> : receipt.kind === 'human' ? <UserCheck /> : receipt.kind === 'patient' ? <Languages /> : <ShieldCheck />}</div><div className="event-line"><span>{receipt.time}</span><i /></div><div className="event-copy"><div><strong>{receipt.title}</strong><StatusPill status={receipt.kind === 'ai' ? 'AI-prepared' : receipt.kind === 'human' ? 'Human decision' : 'Recorded'} tone={receipt.kind === 'ai' ? 'ai' : receipt.kind === 'human' ? 'good' : 'neutral'} /></div><p>{receipt.detail}</p><small>{receipt.actor} · Receipt {String(index + 1).padStart(2, '0')}</small></div></article>)}</div></section>
        <aside className="evidence-aside"><section className="panel completeness"><p className="eyebrow">BUNDLE CONTENTS</p>{[
          ['Form & version', true], ['AI gap rationale', true], ['Quality approval', state.stage !== 'detected' && state.stage !== 'awaiting'], ['Patient preparation', state.identityVerified === true], ['Teach-back outcome', ['clinician', 'complete'].includes(state.stage)], ['Clinician validation', complete],
        ].map(([label, ok]) => <div key={String(label)}><span className={ok ? 'yes' : 'no'}>{ok ? <Check /> : '—'}</span><strong>{label}</strong><small>{ok ? 'Attached' : 'Pending'}</small></div>)}</section><section className="pilot-card"><div className="pilot-kicker">LEADERSHIP DECISION</div><h2>Start with one pathway. Prove the value.</h2><p>A focused discovery and pilot can validate workflow, approved content, language experience, and measurable outcomes before any production commitment.</p><div className="pilot-targets"><div><strong>&lt; 2 min</strong><span>Illustrative retrieval target</span></div><div><strong>−30%</strong><span>Illustrative rework target</span></div><div><strong>100%</strong><span>Human-gated high-risk actions</span></div></div><button className="button light full large">Approve focused discovery + pilot <ArrowRight /></button><small>Illustrative targets · validate with hospital baseline data</small></section></aside>
      </div>
    </div>
  )
}

export default function App() {
  const [state, dispatch] = useReducer(demoReducer, initialState)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const currentNav = useMemo(() => navItems.find(item => item.id === state.view)!, [state.view])
  const navigate = (view: View) => { dispatch({ type: 'NAVIGATE', view }); setMenuOpen(false) }
  const page = {
    tower: <Tower onNavigate={navigate} complete={state.stage === 'complete'} />,
    case: <CaseJourney state={state} dispatch={dispatch} />,
    automation: <Automation state={state} dispatch={dispatch} />,
    voice: <VoiceExperience state={state} dispatch={dispatch} />,
    templates: <Templates state={state} dispatch={dispatch} />,
    evidence: <Evidence state={state} />,
  }[state.view]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-product"><span>Consent</span><strong>Control Tower</strong></div></div>
        <nav aria-label="Primary navigation">{navItems.map(item => { const Icon = item.icon; return <button className={state.view === item.id ? 'active' : ''} onClick={() => navigate(item.id)} key={item.id}><Icon /><span><strong>{item.label}</strong><small>{item.eyebrow}</small></span>{state.view === item.id && <i />}</button> })}</nav>
        <div className="sidebar-footer"><div className="trust-card"><ShieldCheck /><div><strong>AI prepares</strong><span>People decide</span></div></div><p>Leadership prototype<br />Synthetic data only</p><p className="demo-credit"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p></div>
      </aside>
      {menuOpen && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-shell">
        <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open menu">{menuOpen ? <X /> : <Menu />}</button><div><span>{currentNav.eyebrow}</span><strong>{currentNav.label}</strong></div></div><div className="top-actions"><button className="global-search" aria-label="Search cases, evidence, and versions" onClick={() => setSearchOpen(!searchOpen)}><Search /><span>Search cases, evidence, versions…</span><kbd>⌘ K</kbd></button><div className="synthetic-badge"><span /> Synthetic demo data</div><button className="avatar-button" aria-label="Quality and Patient Safety profile">QS</button></div></header>
        {searchOpen && <div className="search-popover"><div className="search-field"><Search /><input autoFocus placeholder="Search synthetic cases, forms, or evidence" aria-label="Universal synthetic search" /><button onClick={() => setSearchOpen(false)} aria-label="Close search"><X /></button></div><div className="search-facets" aria-label="Available search filters"><span>Procedure</span><span>Facility</span><span>Clinician</span><span>Template</span><span>Risk</span><span>Date</span></div><p>Suggested result</p><button onClick={() => { navigate('case'); setSearchOpen(false) }}><div className="patient-avatar">AR</div><span><strong>Arun Roy · Craniotomy</strong><small>Riverside · Dr. Barua · v3.2 · High risk · Tomorrow</small></span><ChevronRight /></button></div>}
        <div className="main-content">{page}<p className="demo-credit demo-credit-mobile"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p></div>
      </main>
      <div className={`demo-dock ${state.guided ? 'expanded' : ''}`}>
        {!state.guided ? <button onClick={() => dispatch({ type: 'START_GUIDE' })}><span className="demo-play"><Play fill="currentColor" /></span><span><small>LEADERSHIP MODE</small><strong>Start guided demo</strong></span><ChevronRight /></button> : <div className="guide-panel"><div className="guide-progress"><div><span>GUIDED DEMO</span><b>{Math.min(state.demoStep + 1, 7)} / 7</b></div><i><span style={{ width: `${((state.demoStep + 1) / 7) * 100}%` }} /></i></div><div className="guide-copy" aria-live="polite"><strong>{['Spot the network risk', 'Open the evidence gap', 'Let AI prepare the response', 'Approve the patient journey', 'Verify before disclosure', 'Return final judgment to the clinician', 'Show the closed evidence loop'][state.demoStep]}</strong><span>{['Start with the prioritised case—not a generic dashboard.', 'Show exactly what is missing and why it was flagged.', 'Every source, draft, and policy rule remains visible.', 'Quality approves before any patient-facing clinical content.', 'No identity, no disclosure. The safe branch is built in.', 'Teach-back prepares; only the clinician validates.', 'End with retrieval, accountability, and a focused pilot.'][state.demoStep]}</span></div><div className="guide-actions"><button className="button ghost" onClick={() => dispatch({ type: 'RESET' })}>Exit</button><button className="button ghost" disabled={state.demoStep === 0} onClick={() => dispatch({ type: 'PREVIOUS_GUIDE' })}>Back</button>{state.demoStep < 6 ? <button className="button primary" onClick={() => dispatch({ type: 'ADVANCE_GUIDE' })}>Next <ArrowRight /></button> : <button className="button success" onClick={() => dispatch({ type: 'RESET' })}><RefreshCw /> Reset demo</button>}</div></div>}
      </div>
    </div>
  )
}
