// Discharge Command Center — deterministic demo domain.
// Self-contained: no imports from src/domain (the consent demo). Mirrors that
// reducer's discipline — every action carries a stage precondition and invalid
// transitions return the existing state unchanged.

export type View = 'queue' | 'case' | 'agents' | 'patient' | 'impact'

// Directional stage machine (KTD3):
//   ordered → clearing → gate → billing → complete
// with `queried` (one bounded loop back to gate) and `escalated` (terminal safe
// state) branches. `released` collapses into `complete`: payment fires the
// automatic releases, so there is no separate persisted stage between them.
export type Stage =
  | 'ordered'
  | 'clearing'
  | 'gate'
  | 'queried'
  | 'billing'
  | 'complete'
  | 'escalated'

export type LaneId = 'procedure' | 'billing' | 'pharmacy' | 'summary' | 'care' | 'insurance'
export type LaneStatus = 'pending' | 'working' | 'attention' | 'cleared'

export interface Lane {
  id: LaneId
  label: string
  department: string
  person: string
  agent: string
  source: string
  pending: string
  cleared: string
}

export interface Receipt {
  id: string
  actor: string
  title: string
  detail: string
  time: string
  kind: 'ai' | 'human' | 'patient' | 'system'
}

export interface DischargeState {
  view: View
  stage: Stage
  guided: boolean
  demoStep: number
  laneStatus: Record<LaneId, LaneStatus>
  discrepancyResolved: boolean
  packetRevised: boolean
  queryCount: number
  paid: boolean
  receipts: Receipt[]
}

export type DischargeAction =
  | { type: 'NAVIGATE'; view: View }
  | { type: 'START_GUIDE' }
  | { type: 'ADVANCE_GUIDE' }
  | { type: 'PREVIOUS_GUIDE' }
  | { type: 'PREPARE' }
  | { type: 'RESOLVE_DISCREPANCY' }
  | { type: 'DOCTOR_APPROVE' }
  | { type: 'DOCTOR_QUERY' }
  | { type: 'PAY' }
  // Guided variants: the human action also advances the guided step, so the
  // presenter's own click drives the demo forward at the gate and payment.
  | { type: 'GUIDED_APPROVE' }
  | { type: 'GUIDED_PAY' }
  | { type: 'RESET' }

// The followed synthetic case. All identities and figures are invented.
export const CASE = {
  patient: 'Anjali Bordoloi',
  age: 58,
  mrn: 'DEMO-DIS-4172',
  procedure: 'Total knee replacement (right)',
  ward: 'Orthopaedics · Bed C-14',
  facility: 'Riverside campus',
  admitted: 'Post-op day 3 · medically fit for discharge',
  coordinator: 'Priyanka Gogoi',
} as const

// Six clearance lanes (R2), in case-view order. Each is driven by one named
// agent (R4). Lane metadata is static; per-lane status lives in state.laneStatus.
export const LANES: Lane[] = [
  {
    id: 'procedure',
    label: 'Procedure department',
    department: 'Orthopaedics OT',
    person: 'Dr. Nabajit Kalita · Orthopaedics',
    agent: 'ERP Records Agent',
    source: 'HIS / ERP · post-op labs',
    pending: 'Confirming the procedure is closed and post-op orders are complete.',
    cleared: 'Procedure closed; post-op orders and cleared labs linked from the ERP.',
  },
  {
    id: 'billing',
    label: 'Counselling & billing',
    department: 'Billing desk',
    person: 'Pallabi Deka · Billing',
    agent: 'Billing Consolidation Agent',
    source: 'Billing / ERP charge master',
    pending: 'Consolidating OT, ward, implant, and pharmacy charges into one bill.',
    cleared: 'Final bill consolidated; duplicate implant charge caught and corrected.',
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    department: 'Pharmacy',
    person: 'Hemanta Nath · Pharmacy',
    agent: 'Pharmacy Reconciliation Agent',
    source: 'Pharmacy dispensing log',
    pending: 'Reconciling take-home medicines and crediting unused items.',
    cleared: 'Take-home medicines dispensed; unused items credited back to the bill.',
  },
  {
    id: 'summary',
    label: 'Discharge summary',
    department: 'Treating unit',
    person: 'Dr. Nabajit Kalita · Orthopaedics',
    agent: 'Summary Drafting Agent',
    source: 'Case sheet / clinician notes',
    pending: 'Drafting the discharge summary from the case sheet for doctor review.',
    cleared: 'Discharge summary drafted from the case sheet, staged for doctor sign-off.',
  },
  {
    id: 'care',
    label: 'Post-treatment care',
    department: 'Ward nursing',
    person: 'Sister Mary Toppo · Ward nursing',
    agent: 'Care Plan Agent',
    source: 'Clinical pathway',
    pending: 'Assembling follow-up, physiotherapy, and wound-care instructions.',
    cleared: 'Follow-up appointment, physiotherapy plan, and wound-care instructions prepared.',
  },
  {
    id: 'insurance',
    label: 'Insurance / TPA',
    department: 'Insurance desk',
    person: 'Rekha Sharma · Insurance desk',
    agent: 'TPA Claim Agent',
    source: 'TPA / NHCX exchange',
    pending: 'Waiting on the corrected bill before finalising the cashless claim.',
    cleared: 'Cashless claim packet assembled; final authorisation tracked via NHCX.',
  },
]

// KTD6 — three labelled content layers. Synthetic case figures.
export const IMPACT = {
  beforeLabel: 'Today · paper clearance',
  before: '6–8 hours',
  afterLabel: 'With orchestration',
  after: '42 minutes',
  note: 'Illustrative synthetic figures for this case — validate against hospital baseline data.',
  stats: [
    { value: '42 min', label: 'Clearance time (from 6–8 hrs)', tone: 'headline' as const },
    { value: '4×', label: 'Faster bed turnover on this ward', tone: 'plain' as const },
    { value: '~₹9L', label: 'Illustrative revenue per freed bed / month', tone: 'plain' as const },
    { value: '1 gate', label: 'Human decision retained (doctor sign-off)', tone: 'plain' as const },
  ],
}

// Industry reference points, cited with sources. Kept modest and honest.
export const ANCHORS = [
  {
    claim: 'Cashless discharge authorisation within 3 hours is the regulatory bar.',
    source: 'IRDAI Master Circular on Health Insurance, 2024 (authorisation, not settlement).',
  },
  {
    claim: 'Standardised claims exchange between hospitals, TPAs, and insurers is live.',
    source: 'NHCX (National Health Claims Exchange), ABDM, 2024.',
  },
  {
    claim: 'AI discharge coordination has cut ancillary delays in real deployments.',
    source: 'Qventus / OhioHealth; Hartford HealthCare reported ~5% length-of-stay reduction with clinician rounding.',
  },
  {
    claim: 'AI-drafted discharge summaries have been found safe and reduced clinician burden.',
    source: 'Stanford MedAgentBrief, JAMA Network Open, 2026.',
  },
]

export const PILOT = {
  kicker: 'Leadership decision',
  title: 'Start with one ward. Prove the value.',
  body: 'A focused discovery and pilot can validate the real clearance flow, integrate with the current ERP, billing, and lab systems, and measure before/after discharge times on one ward — before any production commitment.',
  targets: [
    'Validate the true department sign-off flow and baseline hours',
    'Integrate ERP, billing, pharmacy, lab, and TPA data feeds',
    'Pilot on one ward with measured before/after clearance times',
  ],
  cta: 'Approve focused discovery + pilot',
  disclaimer: 'Illustrative targets · validate with hospital baseline data',
}

// KTD4 — guided demo step copy. Steps 3 and 4 are presenter-clicked
// (doctor sign-off, patient payment); the rest advance automatically.
export const GUIDE_STEPS: Array<{ title: string; detail: string; manual?: boolean }> = [
  { title: 'A ward ready to move', detail: 'Start with the discharge queue — one high-attention case the AI has been preparing.' },
  { title: 'Six clearances, one screen', detail: 'Every department sign-off becomes a visible lane the agents drive to green.' },
  { title: 'Agents work in parallel', detail: 'Watch the lanes clear together — and a billing discrepancy caught and fixed before the TPA sees it.' },
  { title: 'The doctor decides', detail: 'AI prepares the packet; the treating doctor signs off. This is the one human gate.', manual: true },
  { title: 'All the patient does is pay', detail: 'The bill lands on the phone. One tap on UPI, and the paperwork is done.', manual: true },
  { title: 'Discharge completes itself', detail: 'Gate pass, discharge summary, and bed release fire automatically after payment.' },
  { title: 'Hours become minutes', detail: 'The before/after reveal — and a focused discovery-and-pilot proposal for this hospital.' },
]

const initialLaneStatus: Record<LaneId, LaneStatus> = {
  procedure: 'pending',
  billing: 'pending',
  pharmacy: 'pending',
  summary: 'pending',
  care: 'pending',
  insurance: 'pending',
}

const baseReceipts: Receipt[] = [
  {
    id: 'd1',
    actor: 'Discharge Orchestrator',
    title: 'Fit-for-discharge order received',
    detail: `${CASE.patient} · ${CASE.procedure}. Six department clearances required.`,
    time: '11:02',
    kind: 'system',
  },
]

export const initialState: DischargeState = {
  view: 'queue',
  stage: 'ordered',
  guided: false,
  demoStep: 0,
  laneStatus: initialLaneStatus,
  discrepancyResolved: false,
  packetRevised: false,
  queryCount: 0,
  paid: false,
  receipts: baseReceipts,
}

const addReceipts = (state: DischargeState, entries: Array<Omit<Receipt, 'id'>>): Receipt[] => {
  let next = state.receipts
  for (const entry of entries) {
    next = [...next, { ...entry, id: `d${next.length + 1}` }]
  }
  return next
}

const allCleared = (laneStatus: Record<LaneId, LaneStatus>): boolean =>
  LANES.every(lane => laneStatus[lane.id] === 'cleared')

export function dischargeReducer(state: DischargeState, action: DischargeAction): DischargeState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, view: action.view }

    case 'START_GUIDE':
      return { ...initialState, guided: true, demoStep: 0 }

    case 'ADVANCE_GUIDE':
      // Only the automatic beats advance via the guide button. Steps 3 and 4
      // wait for the presenter's own click on Approve / Pay (see guidedNext).
      if (state.demoStep === 3 || state.demoStep === 4) return state
      return guidedNext(state)

    case 'PREVIOUS_GUIDE': {
      const targetStep = Math.max(state.demoStep - 1, 0)
      let replayed: DischargeState = { ...initialState, guided: true }
      for (let index = 0; index < targetStep; index += 1) {
        replayed = guidedNext(replayed)
      }
      return replayed
    }

    case 'PREPARE': {
      if (state.stage !== 'ordered') return state
      return {
        ...state,
        stage: 'clearing',
        laneStatus: {
          procedure: 'cleared',
          pharmacy: 'cleared',
          summary: 'cleared',
          care: 'cleared',
          billing: 'attention',
          insurance: 'working',
        },
        receipts: addReceipts(state, [
          { actor: 'Discharge Orchestrator', title: 'Six agents dispatched in parallel', detail: 'ERP, billing, pharmacy, summary, care-plan, and TPA agents pulling in parallel.', time: '11:03', kind: 'system' },
          { actor: 'ERP Records Agent', title: 'Procedure department cleared', detail: 'Procedure closed; post-op orders and labs linked from the ERP.', time: '11:03', kind: 'ai' },
          { actor: 'Pharmacy Reconciliation Agent', title: 'Pharmacy cleared', detail: 'Take-home medicines dispensed; unused items credited back.', time: '11:03', kind: 'ai' },
          { actor: 'Summary Drafting Agent', title: 'Discharge summary drafted', detail: 'Assembled from the case sheet, staged for doctor sign-off.', time: '11:03', kind: 'ai' },
          { actor: 'Care Plan Agent', title: 'Post-treatment care prepared', detail: 'Follow-up, physiotherapy, and wound-care instructions assembled.', time: '11:03', kind: 'ai' },
          { actor: 'Billing Consolidation Agent', title: 'Billing discrepancy detected', detail: 'Knee implant appears twice on the consolidated bill — held for correction.', time: '11:04', kind: 'ai' },
        ]),
      }
    }

    case 'RESOLVE_DISCREPANCY': {
      // TPA lane can only clear once the billing discrepancy is resolved (KTD3).
      if (state.stage !== 'clearing' || state.laneStatus.billing !== 'attention') return state
      const laneStatus: Record<LaneId, LaneStatus> = { ...state.laneStatus, billing: 'cleared', insurance: 'cleared' }
      return {
        ...state,
        stage: allCleared(laneStatus) ? 'gate' : 'clearing',
        laneStatus,
        discrepancyResolved: true,
        receipts: addReceipts(state, [
          { actor: 'Billing Consolidation Agent', title: 'Duplicate charge removed', detail: 'Duplicate knee-implant line removed; Pallabi Deka (Billing) notified to confirm.', time: '11:04', kind: 'ai' },
          { actor: 'TPA Claim Agent', title: 'Insurance / TPA cleared', detail: 'Corrected cashless claim assembled; authorisation tracked via NHCX.', time: '11:05', kind: 'ai' },
        ]),
      }
    }

    case 'DOCTOR_APPROVE': {
      if (state.stage !== 'gate' && state.stage !== 'queried') return state
      if (!allCleared(state.laneStatus)) return state
      return {
        ...state,
        stage: 'billing',
        receipts: addReceipts(state, [
          { actor: 'Dr. Nabajit Kalita · Orthopaedics', title: 'Discharge packet signed off', detail: 'Summary, patient briefing, and post-treatment care reviewed and approved.', time: '11:07', kind: 'human' },
        ]),
      }
    }

    case 'DOCTOR_QUERY': {
      if (state.stage !== 'gate' && state.stage !== 'queried') return state
      if (state.queryCount === 0) {
        // First query: agents revise and re-present, staying at the gate.
        return {
          ...state,
          stage: 'queried',
          queryCount: 1,
          packetRevised: true,
          receipts: addReceipts(state, [
            { actor: 'Dr. Nabajit Kalita · Orthopaedics', title: 'Packet returned with a query', detail: 'Requested the physiotherapy start date be added to the summary.', time: '11:07', kind: 'human' },
            { actor: 'Summary Drafting Agent', title: 'Packet revised and re-presented', detail: 'Physiotherapy start date added; summary re-staged for sign-off.', time: '11:08', kind: 'ai' },
          ]),
        }
      }
      // Second query: escalate to the discharge coordinator, no further loop.
      return {
        ...state,
        stage: 'escalated',
        queryCount: 2,
        receipts: addReceipts(state, [
          { actor: 'Dr. Nabajit Kalita · Orthopaedics', title: 'Second query raised', detail: 'Packet returned again; automated loop stopped by design.', time: '11:09', kind: 'human' },
          { actor: 'Discharge Orchestrator', title: 'Escalated to discharge coordinator', detail: `Routed to ${CASE.coordinator} for a person-to-person review.`, time: '11:09', kind: 'system' },
        ]),
      }
    }

    case 'PAY': {
      if (state.stage !== 'billing' || state.paid) return state
      return {
        ...state,
        stage: 'complete',
        paid: true,
        receipts: addReceipts(state, [
          { actor: `${CASE.patient} · patient`, title: 'Bill paid via UPI', detail: 'Simulated one-tap UPI payment of the corrected final bill.', time: '11:12', kind: 'patient' },
          { actor: 'Discharge Orchestrator', title: 'Digital gate pass issued', detail: 'QR gate pass released to the patient phone automatically.', time: '11:12', kind: 'system' },
          { actor: 'Discharge Orchestrator', title: 'Discharge summary released', detail: 'Signed summary and post-treatment care shared to the patient.', time: '11:12', kind: 'system' },
          { actor: 'Discharge Orchestrator', title: 'Bed released', detail: `${CASE.ward} freed for the next admission.`, time: '11:12', kind: 'system' },
        ]),
      }
    }

    case 'GUIDED_APPROVE':
      return guidedDoctorApprove(state)

    case 'GUIDED_PAY':
      return guidedPay(state)

    case 'RESET':
      return initialState
  }
}

// One canonical guided step along the golden path (auto beats + the canonical
// human choices: approve, then pay — never the query safe branch). Shared by
// ADVANCE_GUIDE and PREVIOUS_GUIDE so replay is deterministic.
function guidedNext(state: DischargeState): DischargeState {
  switch (state.demoStep) {
    case 0:
      return dischargeReducer({ ...state, view: 'case', demoStep: 1 }, { type: 'PREPARE' })
    case 1:
      return dischargeReducer({ ...state, view: 'agents', demoStep: 2 }, { type: 'RESOLVE_DISCREPANCY' })
    case 2:
      return { ...state, view: 'agents', demoStep: 3 }
    case 3:
      return dischargeReducer({ ...state, view: 'patient', demoStep: 4 }, { type: 'DOCTOR_APPROVE' })
    case 4:
      return dischargeReducer({ ...state, demoStep: 5 }, { type: 'PAY' })
    case 5:
      return { ...state, view: 'impact', demoStep: 6 }
    default:
      return state
  }
}

// Presenter-driven human actions advance the guided step themselves, so the
// audience watches a person decide rather than an auto-play. The App dispatches
// these instead of ADVANCE_GUIDE at the gate and payment beats.
export function guidedDoctorApprove(state: DischargeState): DischargeState {
  const approved = dischargeReducer(state, { type: 'DOCTOR_APPROVE' })
  if (approved === state) return state
  // Force the guide to the payment beat whenever sign-off lands during the
  // guided run. Tolerant of an early click (the gate is reachable at step 2),
  // so the step counter can never fall behind the underlying stage.
  return state.guided && state.demoStep < 4
    ? { ...approved, view: 'patient', demoStep: 4 }
    : approved
}

export function guidedPay(state: DischargeState): DischargeState {
  const paid = dischargeReducer(state, { type: 'PAY' })
  if (paid === state) return state
  return state.guided && state.demoStep < 5 ? { ...paid, demoStep: 5 } : paid
}

export const stageLabel: Record<Stage, string> = {
  ordered: 'Fit for discharge',
  clearing: 'Clearances in progress',
  gate: 'Awaiting doctor sign-off',
  queried: 'Revised · re-review',
  billing: 'Awaiting payment',
  complete: 'Discharge complete',
  escalated: 'Escalated to coordinator',
}
