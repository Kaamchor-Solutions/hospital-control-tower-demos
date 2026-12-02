export type View = 'tower' | 'case' | 'automation' | 'voice' | 'templates' | 'evidence'
export type Stage = 'detected' | 'awaiting' | 'patient' | 'clinician' | 'complete' | 'escalated' | 'blocked'

export interface Receipt {
  id: string
  actor: string
  title: string
  detail: string
  time: string
  kind: 'ai' | 'human' | 'patient' | 'system'
}

export interface DemoState {
  view: View
  stage: Stage
  guided: boolean
  demoStep: number
  identityVerified: boolean | null
  clinicalQuestion: boolean
  clinicalApproved: boolean
  legalApproved: boolean
  templateVersion: 'v3.2' | 'v3.3'
  staleJourney: boolean
  receipts: Receipt[]
}

export type DemoAction =
  | { type: 'NAVIGATE'; view: View }
  | { type: 'START_GUIDE' }
  | { type: 'ADVANCE_GUIDE' }
  | { type: 'PREVIOUS_GUIDE' }
  | { type: 'PREPARE' }
  | { type: 'APPROVE' }
  | { type: 'REJECT' }
  | { type: 'VERIFY_ID'; passed: boolean }
  | { type: 'TEACH_BACK'; outcome: 'understood' | 'question' }
  | { type: 'RESOLVE_QUESTION' }
  | { type: 'VALIDATE' }
  | { type: 'APPROVE_TEMPLATE'; role: 'clinical' | 'legal' }
  | { type: 'PUBLISH_TEMPLATE' }
  | { type: 'RESET' }

const baseReceipts: Receipt[] = [
  {
    id: 'r1',
    actor: 'Document Intelligence Agent',
    title: 'Consent gap detected',
    detail: 'Alternative treatment evidence is not linked to the signed form.',
    time: '09:12',
    kind: 'ai',
  },
  {
    id: 'r2',
    actor: 'Policy Engine',
    title: 'High-risk pathway applied',
    detail: 'Human approval required before any patient preparation.',
    time: '09:12',
    kind: 'system',
  },
]

export const initialState: DemoState = {
  view: 'tower',
  stage: 'detected',
  guided: false,
  demoStep: 0,
  identityVerified: null,
  clinicalQuestion: false,
  clinicalApproved: false,
  legalApproved: false,
  templateVersion: 'v3.2',
  staleJourney: false,
  receipts: baseReceipts,
}

const addReceipt = (state: DemoState, receipt: Omit<Receipt, 'id'>): Receipt[] => [
  ...state.receipts,
  { ...receipt, id: `r${state.receipts.length + 1}` },
]

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, view: action.view }
    case 'START_GUIDE':
      return { ...initialState, guided: true, demoStep: 0 }
    case 'ADVANCE_GUIDE': {
      const step = Math.min(state.demoStep + 1, 6)
      if (state.demoStep === 0) return { ...state, view: 'case', demoStep: step }
      if (state.demoStep === 1) return demoReducer({ ...state, view: 'automation', demoStep: step }, { type: 'PREPARE' })
      if (state.demoStep === 2) return demoReducer({ ...state, view: 'voice', demoStep: step }, { type: 'APPROVE' })
      if (state.demoStep === 3) return demoReducer({ ...state, demoStep: step }, { type: 'VERIFY_ID', passed: true })
      if (state.demoStep === 4) return demoReducer({ ...state, view: 'case', demoStep: step }, { type: 'TEACH_BACK', outcome: 'understood' })
      if (state.demoStep === 5) return demoReducer({ ...state, view: 'evidence', demoStep: step }, { type: 'VALIDATE' })
      return state
    }
    case 'PREVIOUS_GUIDE': {
      const targetStep = Math.max(state.demoStep - 1, 0)
      let replayedState = { ...initialState, guided: true }
      for (let index = 0; index < targetStep; index += 1) {
        replayedState = demoReducer(replayedState, { type: 'ADVANCE_GUIDE' })
      }
      return replayedState
    }
    case 'PREPARE':
      if (!['detected', 'escalated', 'blocked'].includes(state.stage)) return state
      return {
        ...state,
        stage: 'awaiting',
        staleJourney: false,
        receipts: addReceipt(state, {
          actor: 'Consent Copilot',
          title: 'Remediation packet prepared',
          detail: `Assamese script ${state.templateVersion}, callback task, and clinician review checkpoint assembled.`,
          time: '09:14',
          kind: 'ai',
        }),
      }
    case 'APPROVE':
      if (state.stage !== 'awaiting') return state
      return {
        ...state,
        stage: 'patient',
        receipts: addReceipt(state, {
          actor: 'Ananya Das · Quality & Safety',
          title: 'Patient preparation approved',
          detail: 'Approved script v3.2 for one identity-verified Assamese preparation call.',
          time: '09:16',
          kind: 'human',
        }),
      }
    case 'REJECT':
      if (state.stage !== 'awaiting') return state
      return {
        ...state,
        stage: 'escalated',
        receipts: addReceipt(state, {
          actor: 'Ananya Das · Quality & Safety',
          title: 'AI recommendation rejected',
          detail: 'Clinical wording requires specialist review before patient contact.',
          time: '09:16',
          kind: 'human',
        }),
      }
    case 'VERIFY_ID':
      if (state.stage !== 'patient') return state
      if (!action.passed) {
        return {
          ...state,
          identityVerified: false,
          stage: 'escalated',
          receipts: addReceipt(state, {
            actor: 'Voice Preparation Agent',
            title: 'Identity check stopped safely',
            detail: 'No procedure information disclosed. Human callback created.',
            time: '09:20',
            kind: 'system',
          }),
        }
      }
      return {
        ...state,
        identityVerified: true,
        receipts: addReceipt(state, {
          actor: 'Patient journey',
          title: 'Minimum identity check completed',
          detail: 'Approved Assamese script unlocked; no clinical advice enabled.',
          time: '09:20',
          kind: 'patient',
        }),
      }
    case 'TEACH_BACK':
      if (state.stage !== 'patient' || !state.identityVerified) return state
      if (action.outcome === 'question') {
        return {
          ...state,
          clinicalQuestion: true,
          stage: 'escalated',
          receipts: addReceipt(state, {
            actor: 'Patient journey',
            title: 'Clinical question escalated',
            detail: '“What happens if I delay the procedure?” routed to Dr. Barua.',
            time: '09:24',
            kind: 'patient',
          }),
        }
      }
      return {
        ...state,
        stage: 'clinician',
        receipts: addReceipt(state, {
          actor: 'Patient journey',
          title: 'Teach-back checkpoint recorded',
          detail: 'Patient explained the purpose and next step in their own words.',
          time: '09:24',
          kind: 'patient',
        }),
      }
    case 'RESOLVE_QUESTION':
      if (!state.clinicalQuestion) return state
      return {
        ...state,
        clinicalQuestion: false,
        stage: 'clinician',
        receipts: addReceipt(state, {
          actor: 'Dr. R. Barua · Neurosurgery',
          title: 'Clinical question answered',
          detail: 'Patient contacted directly; discussion documented for final review.',
          time: '09:38',
          kind: 'human',
        }),
      }
    case 'VALIDATE':
      if (state.stage !== 'clinician') return state
      return {
        ...state,
        stage: 'complete',
        receipts: addReceipt(state, {
          actor: 'Dr. R. Barua · Neurosurgery',
          title: 'Clinical consent conversation validated',
          detail: 'Final decision remains with patient and clinician; evidence packet closed.',
          time: '09:42',
          kind: 'human',
        }),
      }
    case 'APPROVE_TEMPLATE':
      return action.role === 'clinical'
        ? { ...state, clinicalApproved: true }
        : { ...state, legalApproved: true }
    case 'PUBLISH_TEMPLATE':
      if (!state.clinicalApproved || !state.legalApproved) return state
      return {
        ...state,
        templateVersion: 'v3.3',
        staleJourney: state.stage !== 'complete',
        stage: state.stage !== 'complete' ? 'blocked' : state.stage,
        receipts: addReceipt(state, {
          actor: 'Template Governance',
          title: 'Neurosurgery template v3.3 published',
          detail: 'Clinical and Legal Compliance approvals recorded separately.',
          time: '10:05',
          kind: 'human',
        }),
      }
    case 'RESET':
      return initialState
  }
}

export const stageLabel: Record<Stage, string> = {
  detected: 'Needs attention',
  awaiting: 'Awaiting approval',
  patient: 'Patient preparation',
  clinician: 'Clinician review',
  complete: 'Evidence complete',
  escalated: 'Escalated',
  blocked: 'Blocked · version changed',
}
