import { describe, expect, it } from 'vitest'
import { evaluateProtocol, initialState, outreachReducer } from './demo'

describe('outreach collaborative-intelligence lifecycle', () => {
  it('keeps offline work queued until connectivity and processing explicitly complete', () => {
    let state = outreachReducer(initialState, { type: 'CAPTURE_OFFLINE' })
    expect(state.processing).toBe('waiting_to_upload')
    expect(state.guidanceReady).toBe(false)

    state = outreachReducer(state, { type: 'RESTORE_CONNECTIVITY' })
    expect(state.processing).toBe('uploading')
    state = outreachReducer(state, { type: 'UPLOAD_FAILED' })
    expect(state.processing).toBe('upload_failed')
    state = outreachReducer(state, { type: 'RETRY_UPLOAD' })
    expect(state.processing).toBe('retrying')
    state = outreachReducer(state, { type: 'COMPLETE_PROCESSING' })
    expect(state.processing).toBe('language_ready')
  })

  it('preserves Roman transliteration through the same doctor-review gate', () => {
    const state = outreachReducer(initialState, { type: 'SUBMIT_THIN_PIPE' })
    expect(state.report.sourceMode).toBe('thin_pipe')
    expect(state.report.originalText).toMatch(/jor/i)
    expect(state.report.englishTranslation).toMatch(/fever/i)
    expect(state.languageReview).toBe('required')
    expect(state.guidanceReady).toBe(false)
  })

  it.each([
    ['low confidence', { confidence: 0.58 }],
    ['negation ambiguity', { negationAmbiguous: true }],
    ['missing detail', { missingDetails: ['duration'] }],
    ['danger sign', { dangerSign: true }],
    ['high risk', { highRisk: true }],
    ['worsening', { worsening: true }],
    ['stale protocol', { protocolCurrent: false }],
  ])('blocks protocol guidance for %s', (_label, override) => {
    expect(evaluateProtocol({ ...initialState.report, ...override })).toEqual(expect.objectContaining({ eligible: false }))
  })

  it('allows only a complete uncomplicated current-protocol fixture', () => {
    const result = evaluateProtocol({
      ...initialState.report,
      confidence: 0.96,
      negationAmbiguous: false,
      missingDetails: [],
      dangerSign: false,
      highRisk: false,
      worsening: false,
      protocolCurrent: true,
    })
    expect(result).toEqual({ eligible: true, blockers: [] })
  })

  it('retains model evidence when a doctor corrects consequential meaning', () => {
    let state = outreachReducer(initialState, { type: 'OPEN_DOCTOR_REVIEW' })
    state = outreachReducer(state, { type: 'DOCTOR_DECISION', decision: 'correct' })
    expect(state.languageReview).toBe('corrected')
    expect(state.report.originalTranscript).toContain('gwsw')
    expect(state.report.verifiedTranslation).toMatch(/three days/i)
    expect(state.receipts.at(-1)).toEqual(expect.objectContaining({ actor: expect.stringContaining('Dr.'), kind: 'human' }))
  })

  it('does not permit AI proposals to deploy resources or review clinical urgency', () => {
    let state = outreachReducer(initialState, { type: 'AI_PREPARE_INTERVENTION' })
    expect(state.intervention.status).toBe('prepared')
    expect(state.referral.milestone).toBe('prepared')

    state = outreachReducer(state, { type: 'LEADERSHIP_DECISION', decision: 'approve' })
    expect(state.intervention.status).toBe('approved')
    state = outreachReducer(state, { type: 'ADVANCE_REFERRAL', milestone: 'clinically_reviewed' })
    expect(state.referral.milestone).toBe('prepared')
    state = outreachReducer(state, { type: 'DOCTOR_REVIEW_URGENCY' })
    expect(state.referral.milestone).toBe('clinically_reviewed')
  })

  it('keeps referral exceptions owned and recoverable', () => {
    let state = outreachReducer(initialState, { type: 'DOCTOR_REVIEW_URGENCY' })
    state = outreachReducer(state, { type: 'ADVANCE_REFERRAL', milestone: 'patient_contacted' })
    state = outreachReducer(state, { type: 'REFERRAL_EXCEPTION', reason: 'capacity_blocked' })
    expect(state.referral).toEqual(expect.objectContaining({ milestone: 'capacity_blocked', owner: expect.any(String), nextAction: expect.any(String), due: expect.any(String) }))
    state = outreachReducer(state, { type: 'RECOVER_REFERRAL' })
    expect(state.referral.milestone).toBe('facility_accepted')
    expect(state.referral.alternateFacility).toBe(true)
  })

  it('replays guided state deterministically and resets exactly', () => {
    let state = outreachReducer(initialState, { type: 'START_GUIDE' })
    state = outreachReducer(state, { type: 'ADVANCE_GUIDE' })
    state = outreachReducer(state, { type: 'ADVANCE_GUIDE' })
    const secondStep = state
    state = outreachReducer(state, { type: 'ADVANCE_GUIDE' })
    state = outreachReducer(state, { type: 'PREVIOUS_GUIDE' })
    expect(state).toEqual(secondStep)
    expect(outreachReducer(state, { type: 'RESET' })).toEqual(initialState)
  })
})
