import { demoReducer, initialState } from './demo'

describe('consent demo lifecycle', () => {
  it('closes the golden evidence loop only after human and patient checkpoints', () => {
    let state = demoReducer(initialState, { type: 'PREPARE' })
    expect(state.stage).toBe('awaiting')

    state = demoReducer(state, { type: 'APPROVE' })
    expect(state.stage).toBe('patient')

    state = demoReducer(state, { type: 'VERIFY_ID', passed: true })
    state = demoReducer(state, { type: 'TEACH_BACK', outcome: 'understood' })
    expect(state.stage).toBe('clinician')

    state = demoReducer(state, { type: 'VALIDATE' })
    expect(state.stage).toBe('complete')
    expect(state.receipts.at(-1)?.actor).toContain('Dr. R. Barua')
  })

  it('reveals nothing and escalates when identity fails', () => {
    let state = demoReducer(initialState, { type: 'PREPARE' })
    state = demoReducer(state, { type: 'APPROVE' })
    state = demoReducer(state, { type: 'VERIFY_ID', passed: false })

    expect(state.stage).toBe('escalated')
    expect(state.identityVerified).toBe(false)
    expect(state.receipts.at(-1)?.detail).toMatch(/no procedure information disclosed/i)
  })

  it('requires distinct template approvals and blocks an active stale journey', () => {
    let state = demoReducer(initialState, { type: 'PREPARE' })
    state = demoReducer(state, { type: 'APPROVE_TEMPLATE', role: 'clinical' })
    state = demoReducer(state, { type: 'PUBLISH_TEMPLATE' })

    expect(state.templateVersion).toBe('v3.2')

    state = demoReducer(state, { type: 'APPROVE_TEMPLATE', role: 'legal' })
    state = demoReducer(state, { type: 'PUBLISH_TEMPLATE' })

    expect(state.templateVersion).toBe('v3.3')
    expect(state.stage).toBe('blocked')
    expect(state.staleJourney).toBe(true)

    state = demoReducer(state, { type: 'PREPARE' })
    expect(state.stage).toBe('awaiting')
    expect(state.staleJourney).toBe(false)
    expect(state.receipts.at(-1)?.detail).toContain('v3.3')
  })

  it('replays deterministic state when the guided demo goes back', () => {
    let state = demoReducer(initialState, { type: 'START_GUIDE' })
    state = demoReducer(state, { type: 'ADVANCE_GUIDE' })
    state = demoReducer(state, { type: 'ADVANCE_GUIDE' })

    expect(state.view).toBe('automation')
    expect(state.stage).toBe('awaiting')

    state = demoReducer(state, { type: 'PREVIOUS_GUIDE' })
    expect(state.view).toBe('case')
    expect(state.stage).toBe('detected')
    expect(state.demoStep).toBe(1)
  })

  it('restores the exact initial fixture on reset', () => {
    const changed = demoReducer(initialState, { type: 'PREPARE' })
    expect(demoReducer(changed, { type: 'RESET' })).toEqual(initialState)
  })
})
