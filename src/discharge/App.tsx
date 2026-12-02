import { useMemo, useReducer, useState } from 'react'
import {
  Activity,
  ArrowRight,
  BedDouble,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Clock3,
  FileText,
  HeartPulse,
  IndianRupee,
  Landmark,
  Loader2,
  Menu,
  Pill,
  Play,
  QrCode,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react'
import {
  ANCHORS,
  CASE,
  dischargeReducer,
  GUIDE_STEPS,
  IMPACT,
  initialState,
  LANES,
  PILOT,
  stageLabel,
  type DischargeAction,
  type DischargeState,
  type LaneId,
  type LaneStatus,
  type Stage,
  type View,
} from './domain/demo'

type Dispatch = React.Dispatch<DischargeAction>

const navItems: Array<{ id: View; label: string; eyebrow: string; icon: typeof Activity }> = [
  { id: 'queue', label: 'Discharge Queue', eyebrow: 'Ward overview', icon: Activity },
  { id: 'case', label: 'Case Clearance', eyebrow: 'Department lanes', icon: ClipboardCheck },
  { id: 'agents', label: 'AI Orchestration', eyebrow: 'Human oversight', icon: Bot },
  { id: 'patient', label: 'Patient Phone', eyebrow: 'Pay & gate pass', icon: Smartphone },
  { id: 'impact', label: 'Impact & Pilot', eyebrow: 'Before / after', icon: TrendingUp },
]

const laneIcon: Record<LaneId, typeof Activity> = {
  procedure: Stethoscope,
  billing: ReceiptText,
  pharmacy: Pill,
  summary: FileText,
  care: HeartPulse,
  insurance: Landmark,
}

const laneTone: Record<LaneStatus, 'neutral' | 'attention' | 'good' | 'ai'> = {
  pending: 'neutral',
  working: 'ai',
  attention: 'attention',
  cleared: 'good',
}

const laneStatusLabel: Record<LaneStatus, string> = {
  pending: 'Queued',
  working: 'Working',
  attention: 'Needs fix',
  cleared: 'Cleared',
}

// Discharge clearance rail stages, in order. queried/escalated map onto the gate.
const railStages: Array<[string, Stage]> = [
  ['Fit for discharge', 'ordered'],
  ['Clearing', 'clearing'],
  ['Doctor gate', 'gate'],
  ['Payment', 'billing'],
  ['Complete', 'complete'],
]

const railIndex = (stage: Stage): number => {
  if (stage === 'queried' || stage === 'escalated') return 2
  return railStages.findIndex(([, id]) => id === stage)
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

function ClearanceRail({ stage }: { stage: Stage }) {
  const current = railIndex(stage)
  return (
    <div className="workflow-rail" aria-label={`Discharge clearance: ${stageLabel[stage]}`}>
      {railStages.map(([label, id], index) => (
        <div className={`rail-step ${index < current ? 'done' : ''} ${index === current ? 'active' : ''}`} key={id}>
          <span className="rail-dot">{index < current ? <Check size={13} /> : index + 1}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function ReceiptsPanel({ state }: { state: DischargeState }) {
  return (
    <section className="panel receipts-panel">
      <SectionTitle eyebrow="AGENT WORK RECEIPTS" title="Every clearance is on the record" description="Append-only in this demo session · not a cryptographically immutable production audit log." />
      <div className="receipt-table">
        <div className="receipt-head"><span>Time</span><span>Actor</span><span>Action & evidence</span><span>Oversight</span></div>
        {state.receipts.slice().reverse().map(receipt => (
          <div className="receipt-row" key={receipt.id}>
            <span>{receipt.time}</span>
            <span><i className={`kind-dot ${receipt.kind}`} />{receipt.actor}</span>
            <span><strong>{receipt.title}</strong><small>{receipt.detail}</small></span>
            <span>{receipt.kind === 'ai' ? <StatusPill status="AI-prepared" tone="ai" /> : <StatusPill status={receipt.kind === 'human' ? 'Human decision' : 'Recorded'} tone={receipt.kind === 'human' ? 'good' : 'neutral'} />}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

// A defined readiness-label set for the ward's other synthetic patients.
const wardQueue = [
  { initials: 'RB', name: 'Anjali Bordoloi', detail: 'Total knee replacement · Ortho C-14', status: 'Clearing now', tone: 'attention' as const, followed: true },
  { initials: 'PN', name: 'Pranab Nath', detail: 'Cataract · Day care · Ophthalmology', status: 'Ready to bill', tone: 'good' as const, followed: false },
  { initials: 'SB', name: 'Sanjib Barua', detail: 'Angioplasty · Cardiology CCU', status: 'Waiting on labs', tone: 'neutral' as const, followed: false },
  { initials: 'MK', name: 'Mitali Kalita', detail: 'C-section · Obstetrics B-07', status: 'TPA pending', tone: 'attention' as const, followed: false },
]

function DischargeQueue({ dispatch, complete }: { dispatch: Dispatch; complete: boolean }) {
  return (
    <div className="page-enter">
      <section className="hero-panel">
        <div className="hero-content">
          <div className="hero-kicker"><Sparkles size={15} /> AI prepares · The doctor decides</div>
          <h1>Discharge Command Center</h1>
          <p>Every department clearance — surgery, billing, pharmacy, summary, post-treatment care, and insurance — in one view. The AI assembles the paperwork; the patient just pays.</p>
          <div className="hero-actions">
            <button className="button light" onClick={() => dispatch({ type: 'NAVIGATE', view: 'case' })}>Open the ready case <ArrowRight size={17} /></button>
            <span><ShieldCheck size={18} /> Synthetic ward · not a live system</span>
          </div>
        </div>
        <div className="hero-orbit" aria-label="Discharge clearance loop">
          <div className="orbit-center"><BedDouble size={26} /><strong>{complete ? 'Freed' : '1'}</strong><span>{complete ? 'bed released' : 'ready today'}</span></div>
          <span className="orbit-node node-one"><Stethoscope size={16} /> Clear</span>
          <span className="orbit-node node-two"><IndianRupee size={16} /> Pay</span>
          <span className="orbit-node node-three"><QrCode size={16} /> Gate pass</span>
        </div>
      </section>

      <div className="metric-grid">
        <article className="metric-card accent"><div className="metric-icon"><BedDouble /></div><div><p>Ward patients</p><strong>18</strong><span>Orthopaedics · synthetic</span></div></article>
        <article className="metric-card"><div className="metric-icon gold"><Clock3 /></div><div><p>Approaching discharge</p><strong>{complete ? '3' : '4'}</strong><span>today · synthetic</span></div></article>
        <article className="metric-card"><div className="metric-icon teal"><Activity /></div><div><p>Avg clearance today</p><strong>{complete ? '48m' : '6–8h'}</strong><span>illustrative figure</span></div></article>
        <article className="metric-card"><div className="metric-icon plum"><Landmark /></div><div><p>Cashless / TPA</p><strong>62%</strong><span>of discharges · illustrative</span></div></article>
      </div>

      <div className="dashboard-grid">
        <section className="panel span-two">
          <SectionTitle eyebrow="DISCHARGE QUEUE" title="Ready to move today" description="Ordered by readiness and blocking clearances — a workflow view, not a clinical priority score." action={<button className="text-button">View ward <ChevronRight size={16} /></button>} />
          {wardQueue.map((patient, index) => (
            <div className={`case-row ${patient.followed ? `featured ${complete ? 'resolved' : ''}` : ''}`} key={patient.name}>
              <div className={`risk-marker ${patient.followed ? '' : 'muted'}`}><span>{String(index + 1).padStart(2, '0')}</span></div>
              <div className="patient-avatar">{patient.initials}</div>
              <div className="case-main">
                <div><strong>{patient.name} <span>· SYNTHETIC</span></strong><StatusPill status={patient.followed && complete ? 'Discharge complete' : patient.status} tone={patient.followed && complete ? 'good' : patient.tone} /></div>
                <p>{patient.detail}</p>
                <small>{patient.followed ? (complete ? 'Bed released · gate pass issued' : 'Six clearances being assembled by AI') : 'Awaiting one or more department clearances'}</small>
              </div>
              <div className="owner"><span>Coordinator</span><strong>{CASE.coordinator}</strong></div>
              {patient.followed
                ? <button className="button primary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'case' })}>Open case <ArrowRight size={16} /></button>
                : <span className="icon-action" aria-hidden="true"><ChevronRight /></span>}
            </div>
          ))}
        </section>

        <section className="panel network-panel">
          <SectionTitle eyebrow="WHY IT MATTERS" title="Discharge is the bottleneck" />
          {[
            ['Paper clearance today', 92], ['Beds held for paperwork', 64], ['Cashless TPA delay', 78], ['Family wait in corridor', 71],
          ].map(([name, value]) => <div className="facility-line" key={name}><div><strong>{name}</strong><span>illustrative</span></div><div className="mini-bar"><i style={{ width: `${value}%` }} /></div><b>{value}%</b></div>)}
          <div className="network-note"><Building2 size={18} /><p><strong>One operating model</strong><span>Figures are synthetic and illustrate the opportunity, not a measured baseline.</span></p></div>
        </section>
      </div>
    </div>
  )
}

function CaseClearance({ state, dispatch }: { state: DischargeState; dispatch: Dispatch }) {
  const cleared = LANES.filter(lane => state.laneStatus[lane.id] === 'cleared').length
  return (
    <div className="page-enter">
      <div className="case-heading">
        <div>
          <button className="back-link" onClick={() => dispatch({ type: 'NAVIGATE', view: 'queue' })}>← Discharge Queue</button>
          <p className="eyebrow">SYNTHETIC CASE · {CASE.facility}</p>
          <h1>{CASE.procedure}</h1>
          <p>{CASE.patient} · {CASE.age} · MRN {CASE.mrn} · {CASE.ward}</p>
        </div>
        <div className="case-heading-actions">
          <StatusPill status={stageLabel[state.stage]} tone={state.stage === 'complete' ? 'good' : state.stage === 'escalated' ? 'attention' : 'attention'} />
          <button className="button secondary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'agents' })}>Open AI orchestration</button>
        </div>
      </div>
      <ClearanceRail stage={state.stage} />
      <div className="case-layout">
        <section className="panel">
          <SectionTitle eyebrow="DEPARTMENT CLEARANCES" title={`${cleared} of 6 clearances complete`} description="Each lane shows the department, the AI agent assembling it, the accountable person, and the evidence." action={<StatusPill status={state.stage === 'ordered' ? 'Not started' : 'AI-assembled'} tone={state.stage === 'ordered' ? 'neutral' : 'ai'} />} />
          <div className="lane-list">
            {LANES.map(lane => {
              const status = state.laneStatus[lane.id]
              const Icon = laneIcon[lane.id]
              return (
                <article className={`lane-card ${status}`} key={lane.id}>
                  <div className="lane-icon"><Icon /></div>
                  <div className="lane-copy">
                    <div><h3>{lane.label}</h3><StatusPill status={laneStatusLabel[status]} tone={laneTone[status]} /></div>
                    <p>{status === 'cleared' ? lane.cleared : lane.pending}</p>
                    <small><UserCheck size={13} /> {lane.person} · via {lane.agent}</small>
                  </div>
                </article>
              )
            })}
          </div>
          {state.stage === 'ordered' && (
            <button className="button primary full large" onClick={() => { dispatch({ type: 'PREPARE' }); dispatch({ type: 'NAVIGATE', view: 'agents' }) }}>Start AI clearance <Sparkles size={16} /></button>
          )}
        </section>
        <aside className="panel case-aside">
          <SectionTitle eyebrow="ACCOUNTABILITY" title="People in the loop" />
          <div className="person-row"><div className="person-avatar berry">NK</div><div><strong>Dr. Nabajit Kalita</strong><span>Orthopaedics · discharge sign-off</span></div><StatusPill status="Decides" tone="attention" /></div>
          <div className="person-row"><div className="person-avatar navy">PG</div><div><strong>{CASE.coordinator}</strong><span>Discharge coordinator · oversight</span></div><StatusPill status="Owner" /></div>
          <div className="person-row"><div className="person-avatar gold">RS</div><div><strong>Rekha Sharma</strong><span>Insurance desk · cashless / TPA</span></div><StatusPill status={state.laneStatus.insurance === 'cleared' ? 'Cleared' : 'Pending'} tone={state.laneStatus.insurance === 'cleared' ? 'good' : 'neutral'} /></div>
          <hr />
          <div className="detail-pairs"><div><span>Patient</span><strong>{CASE.patient}</strong></div><div><span>Procedure</span><strong>Knee replacement</strong></div><div><span>Status</span><strong>{CASE.admitted}</strong></div><div><span>Payer</span><strong>Cashless (TPA)</strong></div></div>
        </aside>
      </div>
      <ReceiptsPanel state={state} />
    </div>
  )
}

function AgentOrchestration({ state, dispatch }: { state: DischargeState; dispatch: Dispatch }) {
  const clearing = state.stage === 'clearing'
  const atGate = state.stage === 'gate' || state.stage === 'queried'
  const allCleared = LANES.every(lane => state.laneStatus[lane.id] === 'cleared')
  // In the guided run the gate is reachable at step 2, but sign-off is the
  // step-3 beat — keep it locked until the guide reaches "the doctor decides".
  const guidedGateLocked = state.guided && state.demoStep < 3
  return (
    <div className="page-enter">
      <SectionTitle eyebrow="AI WORKFLOW ORCHESTRATION" title="Six agents, working in parallel" description="Each agent pulls from a different system at the same time. Clinical sign-off stops at the doctor — the AI never discharges the patient." action={<StatusPill status="No live systems · simulation" tone="ai" />} />
      <ClearanceRail stage={state.stage} />

      {state.stage === 'ordered' && (
        <div className="alert-banner"><CircleAlert /><div><strong>Clearance not started</strong><span>Open the case and start AI clearance to dispatch the agents.</span></div><button className="button secondary" onClick={() => { dispatch({ type: 'PREPARE' }) }}>Dispatch agents</button></div>
      )}

      <div className="agent-grid">
        {LANES.map(lane => {
          const status = state.laneStatus[lane.id]
          const Icon = laneIcon[lane.id]
          return (
            <article className={`agent-tile ${status}`} key={lane.id}>
              <div className="agent-tile-head"><div className="agent-icon"><Icon /></div>{status === 'cleared' ? <CheckCircle2 className="tile-done" /> : status === 'attention' ? <CircleAlert className="tile-flag" /> : status === 'working' ? <Loader2 className="tile-spin" /> : <Clock3 className="tile-idle" />}</div>
              <small>{lane.agent}</small>
              <strong>{lane.label}</strong>
              <span>{status === 'cleared' ? lane.cleared : status === 'attention' ? 'Discrepancy caught — held for correction.' : lane.pending}</span>
              <div className="agent-source">{lane.source}</div>
            </article>
          )
        })}
      </div>

      {clearing && state.laneStatus.billing === 'attention' && (
        <div className="discrepancy-bar">
          <div className="discrepancy-copy"><CircleAlert /><div><strong>Billing discrepancy caught before the TPA saw it</strong><span>The knee implant is billed twice. The AI flagged it and is holding the insurance lane until it is fixed — this is the intelligence, made visible.</span></div></div>
          <button className="button primary" onClick={() => dispatch({ type: 'RESOLVE_DISCREPANCY' })}>Fix & notify billing <ArrowRight size={16} /></button>
        </div>
      )}

      <div className="orchestration-grid">
        <section className="panel tpa-panel">
          <SectionTitle eyebrow="INSURANCE / TPA FAST LANE" title="The slowest clearance, made fast" />
          <p className="tpa-lead">Cashless authorisation is historically where hours are lost. The AI assembles the claim packet and only submits the corrected bill — so the TPA has nothing to query.</p>
          <div className={`tpa-track ${state.laneStatus.insurance === 'cleared' ? 'done' : 'waiting'}`}>
            <div className="tpa-step"><span>{state.discrepancyResolved ? <Check size={13} /> : 1}</span><div><strong>Corrected bill locked</strong><small>Duplicate charge removed before submission</small></div></div>
            <div className="tpa-step"><span>{state.laneStatus.insurance === 'cleared' ? <Check size={13} /> : 2}</span><div><strong>Claim packet assembled &amp; sent</strong><small>Exchanged via NHCX to the TPA</small></div></div>
            <div className="tpa-step"><span>{state.laneStatus.insurance === 'cleared' ? <Check size={13} /> : 3}</span><div><strong>Authorisation tracked</strong><small>Against the IRDAI 3-hour cashless rule</small></div></div>
          </div>
          <small className="tpa-note">Reference: IRDAI 3-hour cashless <em>authorisation</em> rule and NHCX (2024). Final claim <em>settlement</em> is a separate, slower process — not shown as instant here.</small>
        </section>

        <section className={`gate-card ${atGate && allCleared ? 'ready' : ''}`}>
          <div className="gate-top"><div className="ai-badge"><Sparkles /> AI PREPARED</div><span>Doctor decides · not the AI</span></div>
          <h2>{state.stage === 'complete' ? 'Signed & discharged' : state.stage === 'escalated' ? 'Escalated to a person' : state.stage === 'queried' ? 'Revised — please re-review' : atGate ? 'Approve the discharge packet?' : 'Assembling the packet…'}</h2>
          <p className="gate-intro">The doctor reviews the AI-assembled packet — the drafted discharge summary, patient briefing notes, and post-treatment care — then signs off. This is the one human gate.</p>
          <div className="packet-list">
            <div><FileText size={15} /><span>Discharge summary <b>drafted</b></span></div>
            <div><HeartPulse size={15} /><span>Post-treatment care &amp; physiotherapy plan</span></div>
            <div><Stethoscope size={15} /><span>Patient briefing notes for the conversation</span></div>
          </div>
          {state.stage === 'queried' && <div className="gate-revised"><CheckCircle2 size={14} /> Revised after your query — physiotherapy start date added.</div>}
          {atGate && (
            <div className="gate-actions">
              <button className="button danger" disabled={!allCleared || guidedGateLocked} onClick={() => dispatch({ type: 'DOCTOR_QUERY' })}>Return with query</button>
              <button className="button primary" disabled={!allCleared || guidedGateLocked} onClick={() => dispatch(state.guided ? { type: 'GUIDED_APPROVE' } : { type: 'DOCTOR_APPROVE' })}>Sign off &amp; release bill <ArrowRight size={16} /></button>
            </div>
          )}
          {atGate && !allCleared && <small className="gate-lock">Sign-off unlocks once all six lanes clear.</small>}
          {atGate && allCleared && guidedGateLocked && <small className="gate-lock">Advance the guided demo to the doctor's decision to sign off.</small>}
          {state.stage === 'billing' && <button className="button success full large" onClick={() => dispatch({ type: 'NAVIGATE', view: 'patient' })}><Check /> Signed by Dr. Kalita · Open patient phone</button>}
          {state.stage === 'escalated' && <div className="gate-escalation"><CircleAlert /><div><strong>Automated loop stopped by design</strong><p>After a second query the case is routed to {CASE.coordinator} for a person-to-person review — no endless loop.</p></div></div>}
          {state.stage === 'complete' && <div className="gate-escalation done"><CheckCircle2 /><div><strong>Discharge complete</strong><p>Gate pass, summary, and bed release fired automatically after payment.</p></div></div>}
        </section>
      </div>
      <ReceiptsPanel state={state} />
    </div>
  )
}

const bill = [
  ['Room & nursing (3 days)', '₹ 38,000'],
  ['Surgery & OT', '₹ 1,24,000'],
  ['Knee implant', '₹ 62,000'],
  ['Pharmacy & consumables', '₹ 18,400'],
  ['Physiotherapy', '₹ 6,200'],
]

function PatientPhone({ state, dispatch }: { state: DischargeState; dispatch: Dispatch }) {
  const showBill = state.stage === 'billing'
  const done = state.stage === 'complete'
  const escalated = state.stage === 'escalated'
  return (
    <div className="page-enter phone-page">
      <SectionTitle eyebrow="PATIENT EXPERIENCE" title="All the patient does is pay" description="No desk-to-desk paperwork. The bill arrives on the phone; one tap on UPI completes the discharge." action={<StatusPill status="Simulated · no live payment" tone="ai" />} />
      <div className="phone-layout">
        <div className="phone-stage">
          <div className="phone-shell">
            <div className="phone-speaker" />
            <div className="phone-screen">
              <div className="call-header"><strong>Patient app</strong><span>Discharge preview</span></div>

              {!showBill && !done && !escalated && (
                <div className="phone-body preparing">
                  <div className="phone-orb"><Loader2 className="tile-spin" /></div>
                  <p className="assamese">নমস্কাৰ, {CASE.patient.split(' ')[0]}</p>
                  <h3>আপোনাৰ discharge প্ৰস্তুত হৈ আছে</h3>
                  <span>Your discharge is being prepared</span>
                  <div className="phone-hint">No bill yet — the hospital is finishing the clearances. You will be notified when it is ready.</div>
                  <small className="translation-note">Prototype translation · hospital language review required</small>
                </div>
              )}

              {escalated && (
                <div className="phone-body preparing">
                  <div className="phone-orb attention"><CircleAlert /></div>
                  <p className="assamese">এটা মুহূৰ্ত</p>
                  <h3>এজন coordinator ফোন কৰিব</h3>
                  <span>A coordinator will call you shortly</span>
                  <div className="phone-hint">A person is reviewing one item on your discharge. Nothing is needed from you yet.</div>
                  <small className="translation-note">Prototype translation · hospital language review required</small>
                </div>
              )}

              {showBill && (
                <div className="phone-body">
                  <div className="phone-notice"><IndianRupee size={14} /><div><strong>Your discharge is ready</strong><span>Pay the final bill to complete</span></div></div>
                  <div className="bill-card">
                    <p className="bill-title">Final bill <em>· corrected</em></p>
                    {bill.map(([label, amount]) => <div className="bill-line" key={label}><span>{label}</span><b>{amount}</b></div>)}
                    <div className="bill-line strike"><span>Duplicate implant charge</span><b>− ₹ 62,000</b></div>
                    <div className="bill-line total"><span>Payable now</span><b>₹ 2,48,600</b></div>
                    <small>Cashless TPA approved · this is your share</small>
                  </div>
                  <button className="pay-button" onClick={() => dispatch(state.guided ? { type: 'GUIDED_PAY' } : { type: 'PAY' })}><IndianRupee size={15} /> Pay ₹ 2,48,600 with UPI</button>
                  <small className="translation-note">Prototype translation · hospital language review required · simulated payment</small>
                </div>
              )}

              {done && (
                <div className="phone-body">
                  <div className="gate-pass">
                    <div className="qr-frame"><QrCode /></div>
                    <p className="assamese">Discharge সম্পূৰ্ণ</p>
                    <h3>Digital gate pass</h3>
                    <span>Show this at the exit · {CASE.mrn}</span>
                  </div>
                  <div className="summary-card"><FileText size={15} /><div><strong>Discharge summary &amp; care plan</strong><span>Physiotherapy from day 3 · follow-up in 2 weeks · wound care</span></div><Check size={15} /></div>
                  <div className="summary-card"><BedDouble size={15} /><div><strong>Bed released</strong><span>{CASE.ward} freed automatically</span></div><Check size={15} /></div>
                  <small className="translation-note">Prototype translation · hospital language review required</small>
                </div>
              )}

              <div className="call-footer"><ShieldCheck /><span>Assamese-first · pay to complete · no desk visits</span></div>
            </div>
          </div>
        </div>

        <div className="phone-side">
          <div className="patient-safety-banner"><ShieldCheck /><div><strong>The doctor has already signed off</strong><span>Payment never overrides the clinical decision — it only releases the completed paperwork.</span></div></div>
          <div className="phone-steps">
            <div className={`phone-step ${showBill || done ? 'done' : 'active'}`}><span>{showBill || done ? <Check /> : 1}</span><div><strong>Discharge prepared</strong><p>Six clearances assembled and signed off by the doctor.</p></div></div>
            <div className={`phone-step ${showBill ? 'active' : done ? 'done' : ''}`}><span>{done ? <Check /> : 2}</span><div><strong>Pay the final bill</strong><p>One tap on UPI — the corrected, cashless-adjusted amount.</p></div></div>
            <div className={`phone-step ${done ? 'active' : ''}`}><span>3</span><div><strong>Walk out</strong><p>Gate pass, summary, and bed release happen automatically.</p></div></div>
          </div>
          {done && <div className="success-card"><CheckCircle2 /><div><strong>Discharge complete</strong><p>From doctor sign-off to gate pass in minutes — see the impact reveal.</p></div><button className="button primary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'impact' })}>Open impact</button></div>}
        </div>
      </div>
    </div>
  )
}

function ImpactPilot({ state, dispatch }: { state: DischargeState; dispatch: Dispatch }) {
  const complete = state.stage === 'complete'
  if (!complete) {
    return (
      <div className="page-enter">
        <SectionTitle eyebrow="IMPACT & PILOT" title="The reveal lands once the discharge completes" description="Run the flow — clear the lanes, let the doctor sign off, and let the patient pay — to see the before/after." action={<StatusPill status="In progress" tone="attention" />} />
        <div className="impact-teaser">
          <div className="teaser-lock"><TrendingUp /></div>
          <h3>Clearance in progress</h3>
          <p>The before/after impact and the pilot proposal appear here once {CASE.patient}'s discharge is complete.</p>
          <button className="button secondary" onClick={() => dispatch({ type: 'NAVIGATE', view: 'case' })}>Back to case clearance</button>
        </div>
      </div>
    )
  }
  return (
    <div className="page-enter">
      <SectionTitle eyebrow="IMPACT & PILOT" title="Hours become minutes" description="Illustrative synthetic figures for this case, shown beside real industry reference points." action={<StatusPill status="Discharge complete" tone="good" />} />
      <div className="impact-hero">
        <div className="impact-before"><span>{IMPACT.beforeLabel}</span><strong>{IMPACT.before}</strong><small>desk-to-desk paper clearance</small></div>
        <div className="impact-arrow"><ArrowRight /></div>
        <div className="impact-after"><span>{IMPACT.afterLabel}</span><strong>{IMPACT.after}</strong><small>AI-assembled, one human gate</small></div>
      </div>
      <p className="impact-caption">{IMPACT.note}</p>

      <div className="impact-stats">
        {IMPACT.stats.map(stat => <article className={`impact-stat ${stat.tone}`} key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></article>)}
      </div>

      <div className="impact-lower">
        <section className="panel anchors-panel">
          <SectionTitle eyebrow="GROUNDED IN REAL PRACTICE" title="Industry reference points" description="These are external, cited signals — not this demo's own results." />
          <div className="anchor-list">
            {ANCHORS.map(anchor => <div className="anchor-row" key={anchor.claim}><CheckCircle2 size={15} /><div><strong>{anchor.claim}</strong><small>{anchor.source}</small></div></div>)}
          </div>
        </section>
        <section className="pilot-card">
          <div className="pilot-kicker">{PILOT.kicker.toUpperCase()}</div>
          <h2>{PILOT.title}</h2>
          <p>{PILOT.body}</p>
          <div className="pilot-targets">
            {PILOT.targets.map(target => <div key={target}><Check size={14} /><span>{target}</span></div>)}
          </div>
          <button className="button light full large">{PILOT.cta} <ArrowRight /></button>
          <small>{PILOT.disclaimer}</small>
        </section>
      </div>
    </div>
  )
}

export default function App() {
  const [state, dispatch] = useReducer(dischargeReducer, initialState)
  const [menuOpen, setMenuOpen] = useState(false)
  const currentNav = useMemo(() => navItems.find(item => item.id === state.view)!, [state.view])
  const navigate = (view: View) => { dispatch({ type: 'NAVIGATE', view }); setMenuOpen(false) }
  const manualStep = state.guided && !!GUIDE_STEPS[state.demoStep]?.manual

  const page = {
    queue: <DischargeQueue dispatch={dispatch} complete={state.stage === 'complete'} />,
    case: <CaseClearance state={state} dispatch={dispatch} />,
    agents: <AgentOrchestration state={state} dispatch={dispatch} />,
    patient: <PatientPhone state={state} dispatch={dispatch} />,
    impact: <ImpactPilot state={state} dispatch={dispatch} />,
  }[state.view]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand"><div className="brand-product"><span>Discharge</span><strong>Command Center</strong></div></div>
        <nav aria-label="Primary navigation">{navItems.map(item => { const Icon = item.icon; return <button className={state.view === item.id ? 'active' : ''} onClick={() => navigate(item.id)} key={item.id}><Icon /><span><strong>{item.label}</strong><small>{item.eyebrow}</small></span>{state.view === item.id && <i />}</button> })}</nav>
        <div className="sidebar-footer"><div className="trust-card"><ShieldCheck /><div><strong>AI prepares</strong><span>The doctor decides</span></div></div><p>Leadership prototype<br />Synthetic data only</p><p className="demo-credit"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p></div>
      </aside>
      {menuOpen && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X /> : <Menu />}</button><div><span>{currentNav.eyebrow}</span><strong>{currentNav.label}</strong></div></div>
          <div className="top-actions"><div className="synthetic-badge"><span /> Synthetic demo data</div><button className="avatar-button" aria-label="Discharge coordinator profile">DC</button></div>
        </header>
        <div className="main-content">{page}<p className="demo-credit demo-credit-mobile"><a href="https://bekaamchor.com/?utm_source=demo&amp;utm_medium=app&amp;utm_campaign=hospital-control-tower-demos" target="_blank" rel="noopener">Demo with invented data. Built by Kaamchor.</a> · <a href="https://github.com/Kaamchor-Solutions/demos" target="_blank" rel="noopener">More demos</a></p></div>
      </main>
      <div className={`demo-dock ${state.guided ? 'expanded' : ''}`}>
        {!state.guided
          ? <button onClick={() => dispatch({ type: 'START_GUIDE' })}><span className="demo-play"><Play fill="currentColor" /></span><span><small>LEADERSHIP MODE</small><strong>Start guided demo</strong></span><ChevronRight /></button>
          : <div className="guide-panel">
              <div className="guide-progress"><div><span>GUIDED DEMO</span><b>{Math.min(state.demoStep + 1, 7)} / 7</b></div><i><span style={{ width: `${((state.demoStep + 1) / 7) * 100}%` }} /></i></div>
              <div className="guide-copy" aria-live="polite"><strong>{GUIDE_STEPS[state.demoStep].title}</strong><span>{GUIDE_STEPS[state.demoStep].detail}</span></div>
              <div className="guide-actions">
                <button className="button ghost" onClick={() => dispatch({ type: 'RESET' })}>Exit</button>
                <button className="button ghost" disabled={state.demoStep === 0} onClick={() => dispatch({ type: 'PREVIOUS_GUIDE' })}>Back</button>
                {manualStep
                  ? <span className="guide-waiting"><Clock3 size={14} /> {state.demoStep === 3 ? 'Sign off to continue' : 'Pay to continue'}</span>
                  : state.demoStep < 6
                    ? <button className="button primary" onClick={() => dispatch({ type: 'ADVANCE_GUIDE' })}>Next <ArrowRight /></button>
                    : <button className="button success" onClick={() => dispatch({ type: 'RESET' })}><RefreshCw /> Reset demo</button>}
              </div>
            </div>}
      </div>
    </div>
  )
}
