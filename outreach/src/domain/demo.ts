import { fixedTimes, languageEvidence } from '../data/scenario'

export type View = 'leadership' | 'signal' | 'field' | 'doctor' | 'referrals'
export type ProcessingState = 'language_ready' | 'waiting_to_upload' | 'uploading' | 'upload_failed' | 'retrying' | 'processing' | 'processing_failed' | 'feedback_ready'
export type LanguageReview = 'required' | 'opened' | 'verified' | 'corrected' | 'rejected' | 'escalated'
export type InterventionStatus = 'prepared' | 'approved' | 'revised' | 'rejected' | 'assigned' | 'completed'
export type ReferralMilestone = 'prepared' | 'clinically_reviewed' | 'patient_contacted' | 'facility_accepted' | 'scheduled' | 'attended' | 'outcome_returned' | 'unable_to_reach' | 'capacity_blocked' | 'declined' | 'escalated'

export interface ReportEvidence {
  sourceMode: 'voice' | 'thin_pipe'
  language: string
  audioLabel: string
  originalTranscript: string
  originalText: string
  englishTranslation: string
  verifiedTranslation: string | null
  confidence: number
  negationAmbiguous: boolean
  missingDetails: string[]
  dangerSign: boolean
  highRisk: boolean
  worsening: boolean
  protocolCurrent: boolean
  corrections: Array<{ actor: string; before: string; after: string; time: string }>
}

export interface Receipt {
  id: string
  actor: string
  title: string
  detail: string
  time: string
  kind: 'ai' | 'human' | 'worker' | 'system'
}

export interface OutreachState {
  view: View
  connectivity: 'online' | 'offline' | 'weak'
  processing: ProcessingState
  languageReview: LanguageReview
  guidanceReady: boolean
  report: ReportEvidence
  signal: { status: 'review_required' | 'clinically_reviewed'; label: 'Possible cluster'; reports: number }
  intervention: { status: InterventionStatus; owner: string; rationale: string; deployed: boolean }
  referral: { milestone: ReferralMilestone; owner: string; nextAction: string; due: string; urgencyReviewed: boolean; alternateFacility: boolean; barrier: string | null }
  receipts: Receipt[]
  guided: boolean
  guideStep: number
}

export type OutreachAction =
  | { type: 'NAVIGATE'; view: View }
  | { type: 'CAPTURE_OFFLINE' }
  | { type: 'RESTORE_CONNECTIVITY' }
  | { type: 'UPLOAD_FAILED' }
  | { type: 'RETRY_UPLOAD' }
  | { type: 'COMPLETE_PROCESSING' }
  | { type: 'PROCESSING_FAILED' }
  | { type: 'RETRY_PROCESSING' }
  | { type: 'SUBMIT_THIN_PIPE' }
  | { type: 'WORKER_CORRECT' }
  | { type: 'OPEN_DOCTOR_REVIEW' }
  | { type: 'DOCTOR_DECISION'; decision: 'approve' | 'correct' | 'reject' | 'escalate' }
  | { type: 'LOAD_SIMPLE_CASE' }
  | { type: 'AI_PREPARE_INTERVENTION' }
  | { type: 'LEADERSHIP_DECISION'; decision: 'approve' | 'revise' | 'reject' }
  | { type: 'DOCTOR_REVIEW_URGENCY' }
  | { type: 'ADVANCE_REFERRAL'; milestone: ReferralMilestone }
  | { type: 'REFERRAL_EXCEPTION'; reason: 'unable_to_reach' | 'capacity_blocked' | 'declined' }
  | { type: 'RECOVER_REFERRAL' }
  | { type: 'RUN_REMINDER' }
  | { type: 'START_GUIDE' }
  | { type: 'ADVANCE_GUIDE' }
  | { type: 'PREVIOUS_GUIDE' }
  | { type: 'EXIT_GUIDE' }
  | { type: 'RESET' }

const baseReport: ReportEvidence = {
  sourceMode: 'voice',
  ...languageEvidence,
  verifiedTranslation: null,
  confidence: 0.58,
  negationAmbiguous: true,
  missingDetails: [],
  dangerSign: false,
  highRisk: false,
  worsening: true,
  protocolCurrent: true,
  corrections: [],
}

const baseReceipts: Receipt[] = [
  { id: 'receipt-1', actor: 'Language Intelligence Agent', title: 'Community report structured', detail: 'Bodo source retained; one consequential phrase requires doctor verification.', time: fixedTimes[0], kind: 'ai' },
  { id: 'receipt-2', actor: 'Safety Policy', title: 'Automatic guidance paused', detail: 'Low confidence and worsening status prevent protocol guidance.', time: fixedTimes[1], kind: 'system' },
]

export const initialState: OutreachState = {
  view: 'leadership',
  connectivity: 'online',
  processing: 'language_ready',
  languageReview: 'required',
  guidanceReady: false,
  report: baseReport,
  signal: { status: 'review_required', label: 'Possible cluster', reports: 9 },
  intervention: { status: 'prepared', owner: 'Awaiting leadership', rationale: 'Targeted fever assessment camp and transport support', deployed: false },
  referral: { milestone: 'prepared', owner: 'Outreach coordination', nextAction: 'Doctor to confirm urgency', due: 'Today · 10:30', urgencyReviewed: false, alternateFacility: false, barrier: null },
  receipts: baseReceipts,
  guided: false,
  guideStep: 0,
}

export function evaluateProtocol(report: ReportEvidence) {
  const blockers: string[] = []
  if (report.confidence < 0.85) blockers.push('language confidence below threshold')
  if (report.negationAmbiguous) blockers.push('clinically consequential ambiguity')
  if (report.missingDetails.length) blockers.push(`missing ${report.missingDetails.join(', ')}`)
  if (report.dangerSign) blockers.push('danger sign present')
  if (report.highRisk) blockers.push('high-risk patient category')
  if (report.worsening) blockers.push('condition reported as worsening')
  if (!report.protocolCurrent) blockers.push('protocol version is stale')
  return { eligible: blockers.length === 0, blockers }
}

const appendReceipt = (state: OutreachState, receipt: Omit<Receipt, 'id' | 'time'>): Receipt[] => [
  ...state.receipts,
  { ...receipt, id: `receipt-${state.receipts.length + 1}`, time: fixedTimes[Math.min(state.receipts.length, fixedTimes.length - 1)] },
]

const allowedReferralNext: Partial<Record<ReferralMilestone, ReferralMilestone[]>> = {
  clinically_reviewed: ['patient_contacted'],
  patient_contacted: ['facility_accepted'],
  facility_accepted: ['scheduled'],
  scheduled: ['attended'],
  attended: ['outcome_returned'],
}

function guidedStateAt(step: number): OutreachState {
  let state: OutreachState = { ...initialState, report: { ...initialState.report, corrections: [] }, receipts: [...baseReceipts], guided: true, guideStep: 0 }
  for (let current = 1; current <= step; current += 1) {
    if (current === 1) state = { ...state, view: 'signal', guideStep: current }
    if (current === 2) state = { ...state, view: 'doctor', languageReview: 'opened', guideStep: current }
    if (current === 3) {
      state = outreachReducer(state, { type: 'DOCTOR_DECISION', decision: 'correct' })
      state = { ...state, view: 'leadership', guideStep: current }
    }
    if (current === 4) {
      state = outreachReducer(state, { type: 'LEADERSHIP_DECISION', decision: 'approve' })
      state = { ...state, view: 'referrals', guideStep: current }
    }
    if (current === 5) {
      state = outreachReducer(state, { type: 'DOCTOR_REVIEW_URGENCY' })
      for (const milestone of ['patient_contacted', 'facility_accepted', 'scheduled'] as ReferralMilestone[]) state = outreachReducer(state, { type: 'ADVANCE_REFERRAL', milestone })
      state = { ...state, guideStep: current }
    }
    if (current === 6) {
      state = outreachReducer(state, { type: 'ADVANCE_REFERRAL', milestone: 'attended' })
      state = outreachReducer(state, { type: 'ADVANCE_REFERRAL', milestone: 'outcome_returned' })
      state = { ...state, view: 'leadership', intervention: { ...state.intervention, status: 'completed' }, guideStep: current }
    }
  }
  return state
}

export function outreachReducer(state: OutreachState, action: OutreachAction): OutreachState {
  switch (action.type) {
    case 'NAVIGATE': return { ...state, view: action.view }
    case 'CAPTURE_OFFLINE': return { ...state, view: 'field', connectivity: 'offline', processing: 'waiting_to_upload', guidanceReady: false, receipts: appendReceipt(state, { actor: 'SwasthyaMitra Rina', title: 'Report saved on device', detail: 'Waiting to upload; no guidance has been generated.', kind: 'worker' }) }
    case 'RESTORE_CONNECTIVITY':
      if (state.processing !== 'waiting_to_upload') return state
      return { ...state, connectivity: 'online', processing: 'uploading', receipts: appendReceipt(state, { actor: 'Upload Queue', title: 'Connectivity restored', detail: 'The original report is uploading once.', kind: 'system' }) }
    case 'UPLOAD_FAILED':
      if (state.processing !== 'uploading') return state
      return { ...state, processing: 'upload_failed', receipts: appendReceipt(state, { actor: 'Upload Queue', title: 'Upload failed safely', detail: 'Original report retained for retry.', kind: 'system' }) }
    case 'RETRY_UPLOAD':
      if (state.processing !== 'upload_failed') return state
      return { ...state, processing: 'retrying', receipts: appendReceipt(state, { actor: 'Upload Queue', title: 'Upload retry started', detail: 'Retrying the same report without duplication.', kind: 'system' }) }
    case 'COMPLETE_PROCESSING':
      if (!['uploading', 'retrying', 'processing'].includes(state.processing)) return state
      return { ...state, processing: 'language_ready', languageReview: 'required', receipts: appendReceipt(state, { actor: 'Language Intelligence Agent', title: 'Language evidence ready', detail: 'Source, transcript, and English interpretation linked for review.', kind: 'ai' }) }
    case 'PROCESSING_FAILED': return { ...state, processing: 'processing_failed', guidanceReady: false, receipts: appendReceipt(state, { actor: 'Language Intelligence Agent', title: 'Processing failed safely', detail: 'Original evidence retained; retry is available.', kind: 'system' }) }
    case 'RETRY_PROCESSING':
      if (state.processing !== 'processing_failed') return state
      return { ...state, processing: 'retrying', receipts: appendReceipt(state, { actor: 'Language Intelligence Agent', title: 'Processing retry started', detail: 'Retrying from retained evidence.', kind: 'system' }) }
    case 'SUBMIT_THIN_PIPE': return { ...state, view: 'field', connectivity: 'weak', processing: 'language_ready', languageReview: 'required', guidanceReady: false, report: { ...state.report, sourceMode: 'thin_pipe', audioLabel: 'No audio · thin-pipe text', originalText: languageEvidence.originalText }, receipts: appendReceipt(state, { actor: 'SwasthyaMitra Rina', title: 'Thin-pipe report received', detail: 'Roman transliteration retained and routed through standard safety gates.', kind: 'worker' }) }
    case 'WORKER_CORRECT': return { ...state, report: { ...state.report, corrections: [...state.report.corrections, { actor: 'SwasthyaMitra Rina', before: 'tham san', after: 'tham din', time: fixedTimes[2] }] }, receipts: appendReceipt(state, { actor: 'SwasthyaMitra Rina', title: 'Obvious wording corrected', detail: 'Original model transcript preserved; clinical meaning still awaits doctor.', kind: 'worker' }) }
    case 'OPEN_DOCTOR_REVIEW': return { ...state, view: 'doctor', languageReview: 'opened' }
    case 'DOCTOR_DECISION': {
      const status = action.decision === 'approve' ? 'verified' : action.decision === 'correct' ? 'corrected' : action.decision === 'reject' ? 'rejected' : 'escalated'
      const accepted = ['approve', 'correct'].includes(action.decision)
      return { ...state, languageReview: status, signal: accepted ? { ...state.signal, status: 'clinically_reviewed' } : state.signal, report: action.decision === 'correct' ? { ...state.report, verifiedTranslation: languageEvidence.verifiedTranslation, corrections: [...state.report.corrections, { actor: 'Dr. Anupama Basumatary', before: state.report.englishTranslation, after: languageEvidence.verifiedTranslation, time: fixedTimes[3] }] } : state.report, receipts: appendReceipt(state, { actor: 'Dr. Anupama Basumatary', title: `Language interpretation ${status}`, detail: accepted ? 'Consequential meaning verified with rationale and source evidence.' : 'Automation remains paused and a named escalation owner is required.', kind: 'human' }) }
    }
    case 'LOAD_SIMPLE_CASE': {
      const report = { ...state.report, confidence: 0.96, negationAmbiguous: false, missingDetails: [], dangerSign: false, highRisk: false, worsening: false, protocolCurrent: true }
      return { ...state, view: 'doctor', report, languageReview: 'verified', guidanceReady: evaluateProtocol(report).eligible, receipts: appendReceipt(state, { actor: 'Protocol Gate', title: 'Demo pathway eligibility satisfied', detail: 'Non-actionable placeholder and follow-up structure are ready; hospital clinical copy is not loaded.', kind: 'system' }) }
    }
    case 'AI_PREPARE_INTERVENTION': return { ...state, intervention: { ...state.intervention, status: 'prepared', deployed: false }, receipts: appendReceipt(state, { actor: 'Resource Planning Agent', title: 'Response proposal prepared', detail: 'Evidence, expected operational benefit, owner requirement, and measure attached.', kind: 'ai' }) }
    case 'LEADERSHIP_DECISION': {
      const status = action.decision === 'approve' ? 'approved' : action.decision === 'revise' ? 'revised' : 'rejected'
      return { ...state, intervention: { ...state.intervention, status, owner: action.decision === 'approve' ? 'Dr. N. Boro · Outreach Lead' : 'Leadership review', deployed: action.decision === 'approve' }, receipts: appendReceipt(state, { actor: 'Leadership preview', title: `Resource proposal ${status}`, detail: action.decision === 'approve' ? 'Owner assigned; targeted response may proceed.' : 'Original AI draft retained with decision rationale.', kind: 'human' }) }
    }
    case 'DOCTOR_REVIEW_URGENCY': return { ...state, referral: { ...state.referral, milestone: 'clinically_reviewed', urgencyReviewed: true, nextAction: 'Contact patient and confirm access needs', due: 'Today · 11:00' }, receipts: appendReceipt(state, { actor: 'Dr. Anupama Basumatary', title: 'Referral urgency reviewed', detail: 'Clinical boundary and suitable hospital service confirmed.', kind: 'human' }) }
    case 'ADVANCE_REFERRAL': {
      if (action.milestone === 'clinically_reviewed') return state
      if (!(allowedReferralNext[state.referral.milestone] ?? []).includes(action.milestone)) return state
      const terminal = action.milestone === 'outcome_returned'
      return { ...state, referral: { ...state.referral, milestone: action.milestone, owner: terminal ? 'SwasthyaMitra Rina' : 'Referral coordinator', nextAction: terminal ? 'Community follow-up in 48 hours' : 'Advance the next referral milestone', due: terminal ? '22 Jul · 09:00' : 'Today · 15:00', barrier: null }, receipts: appendReceipt(state, { actor: terminal ? 'Facility handoff' : 'Referral Coordination Agent', title: `Referral ${action.milestone.replaceAll('_', ' ')}`, detail: terminal ? 'Attendance and handoff returned to the worker and aggregate intelligence.' : 'Milestone recorded with one owner and next action.', kind: terminal ? 'human' : 'system' }) }
    }
    case 'REFERRAL_EXCEPTION': return { ...state, referral: { ...state.referral, milestone: action.reason, owner: 'Mina Deka · Referral Desk', nextAction: action.reason === 'capacity_blocked' ? 'Offer alternate hospital facility' : action.reason === 'unable_to_reach' ? 'Retry through SwasthyaMitra' : 'Document choice and follow-up', due: 'Today · 16:00', barrier: action.reason }, receipts: appendReceipt(state, { actor: 'Referral Coordination Agent', title: `Referral exception: ${action.reason.replaceAll('_', ' ')}`, detail: 'Case remains unresolved with a named recovery action.', kind: 'system' }) }
    case 'RECOVER_REFERRAL':
      if (!['capacity_blocked', 'unable_to_reach'].includes(state.referral.milestone)) return state
      return { ...state, referral: { ...state.referral, milestone: 'facility_accepted', alternateFacility: true, barrier: null, owner: 'Mina Deka · Referral Desk', nextAction: 'Schedule alternate facility', due: 'Today · 17:00' }, receipts: appendReceipt(state, { actor: 'Mina Deka · Referral Desk', title: 'Alternate facility accepted', detail: 'Existing referral progressed without duplication.', kind: 'human' }) }
    case 'RUN_REMINDER': return { ...state, receipts: appendReceipt(state, { actor: 'Approved Follow-up Rule', title: 'Routine reminder prepared', detail: 'Administrative reminder only; no new clinical content.', kind: 'system' }) }
    case 'START_GUIDE': return guidedStateAt(0)
    case 'ADVANCE_GUIDE': return guidedStateAt(Math.min(state.guideStep + 1, 6))
    case 'PREVIOUS_GUIDE': return guidedStateAt(Math.max(state.guideStep - 1, 0))
    case 'EXIT_GUIDE': return initialState
    case 'RESET': return initialState
  }
}
