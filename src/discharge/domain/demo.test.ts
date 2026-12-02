import {
  dischargeReducer,
  guidedDoctorApprove,
  guidedPay,
  initialState,
  LANES,
  type DischargeState,
} from './demo'

const goldenPath = (): DischargeState => {
  let state = dischargeReducer(initialState, { type: 'PREPARE' })
  state = dischargeReducer(state, { type: 'RESOLVE_DISCREPANCY' })
  state = dischargeReducer(state, { type: 'DOCTOR_APPROVE' })
  state = dischargeReducer(state, { type: 'PAY' })
  return state
}

// Drive the guided demo exactly as the UI does: auto beats advance via
// ADVANCE_GUIDE, but the doctor sign-off (step 3) and payment (step 4) are the
// presenter's own clicks.
const runGuidedTo = (targetStep: number): DischargeState => {
  let state = dischargeReducer(initialState, { type: 'START_GUIDE' })
  while (state.demoStep < targetStep) {
    if (state.demoStep === 3) state = guidedDoctorApprove(state)
    else if (state.demoStep === 4) state = guidedPay(state)
    else state = dischargeReducer(state, { type: 'ADVANCE_GUIDE' })
  }
  return state
}

describe('discharge demo lifecycle', () => {
  it('runs the golden path from order to a completed discharge', () => {
    const state = goldenPath()
    expect(state.stage).toBe('complete')
    expect(state.paid).toBe(true)
    expect(LANES.every(lane => state.laneStatus[lane.id] === 'cleared')).toBe(true)
  })

  it('keeps the patient phone in preparing state until the bill is due (AE1)', () => {
    let state = dischargeReducer(initialState, { type: 'PREPARE' })
    state = dischargeReducer(state, { type: 'RESOLVE_DISCREPANCY' })

    // All six lanes are cleared, but the doctor has not signed off yet.
    expect(LANES.every(lane => state.laneStatus[lane.id] === 'cleared')).toBe(true)
    expect(state.stage).toBe('gate')
    expect(state.paid).toBe(false)
    // No billing/complete stage means the phone has no bill to show.
    expect(['billing', 'complete']).not.toContain(state.stage)
  })

  it('fires gate pass, summary, and bed release automatically after payment (AE2)', () => {
    let state = dischargeReducer(initialState, { type: 'PREPARE' })
    state = dischargeReducer(state, { type: 'RESOLVE_DISCREPANCY' })
    state = dischargeReducer(state, { type: 'DOCTOR_APPROVE' })
    expect(state.stage).toBe('billing')

    state = dischargeReducer(state, { type: 'PAY' })
    expect(state.stage).toBe('complete')
    const titles = state.receipts.map(r => r.title)
    expect(titles).toContain('Digital gate pass issued')
    expect(titles).toContain('Discharge summary released')
    expect(titles).toContain('Bed released')
  })

  it('resolves the billing discrepancy before the TPA lane can clear (AE3)', () => {
    // Attempting to resolve before the discrepancy surfaces is a no-op: the
    // TPA lane cannot clear early.
    const early = dischargeReducer(initialState, { type: 'RESOLVE_DISCREPANCY' })
    expect(early).toBe(initialState)
    expect(early.laneStatus.insurance).toBe('pending')

    const prepared = dischargeReducer(initialState, { type: 'PREPARE' })
    expect(prepared.laneStatus.billing).toBe('attention')
    expect(prepared.laneStatus.insurance).toBe('working')

    const resolved = dischargeReducer(prepared, { type: 'RESOLVE_DISCREPANCY' })
    expect(resolved.laneStatus.billing).toBe('cleared')
    expect(resolved.laneStatus.insurance).toBe('cleared')
    expect(resolved.discrepancyResolved).toBe(true)
    const titles = resolved.receipts.map(r => r.title)
    expect(titles).toContain('Billing discrepancy detected')
    expect(titles).toContain('Duplicate charge removed')
    expect(titles).toContain('Insurance / TPA cleared')
  })

  it('loops the doctor query once, then escalates on the second query (AE5)', () => {
    let state = dischargeReducer(initialState, { type: 'PREPARE' })
    state = dischargeReducer(state, { type: 'RESOLVE_DISCREPANCY' })
    expect(state.stage).toBe('gate')

    // First query: revised and re-presented, still reviewable at the gate.
    state = dischargeReducer(state, { type: 'DOCTOR_QUERY' })
    expect(state.stage).toBe('queried')
    expect(state.queryCount).toBe(1)
    expect(state.packetRevised).toBe(true)
    expect(state.receipts.map(r => r.title)).toContain('Packet revised and re-presented')

    // The doctor could still approve the revised packet.
    const approvedBranch = dischargeReducer(state, { type: 'DOCTOR_APPROVE' })
    expect(approvedBranch.stage).toBe('billing')

    // Second query escalates instead of looping again.
    const escalated = dischargeReducer(state, { type: 'DOCTOR_QUERY' })
    expect(escalated.stage).toBe('escalated')
    expect(escalated.receipts.at(-1)?.title).toBe('Escalated to discharge coordinator')

    // No further automatic loop from the escalated state.
    expect(dischargeReducer(escalated, { type: 'DOCTOR_QUERY' })).toBe(escalated)
  })

  it('gates the completed state behind the full flow (AE6)', () => {
    let state = dischargeReducer(initialState, { type: 'PREPARE' })
    state = dischargeReducer(state, { type: 'RESOLVE_DISCREPANCY' })
    expect(state.stage).not.toBe('complete')

    state = dischargeReducer(state, { type: 'DOCTOR_APPROVE' })
    expect(state.stage).not.toBe('complete')

    state = dischargeReducer(state, { type: 'PAY' })
    expect(state.stage).toBe('complete')
  })

  it('restores the exact initial fixture on reset from every stage (AE4, AE7)', () => {
    const prepared = dischargeReducer(initialState, { type: 'PREPARE' })
    const gate = dischargeReducer(prepared, { type: 'RESOLVE_DISCREPANCY' })
    const queried = dischargeReducer(gate, { type: 'DOCTOR_QUERY' })
    const billing = dischargeReducer(gate, { type: 'DOCTOR_APPROVE' })
    const complete = dischargeReducer(billing, { type: 'PAY' })
    const escalated = dischargeReducer(
      dischargeReducer(gate, { type: 'DOCTOR_QUERY' }),
      { type: 'DOCTOR_QUERY' },
    )

    for (const state of [prepared, gate, queried, billing, complete, escalated]) {
      expect(dischargeReducer(state, { type: 'RESET' })).toEqual(initialState)
    }
  })

  it('replays the guided demo deterministically forward and backward (AE4, AE7)', () => {
    const first = runGuidedTo(6)
    const second = runGuidedTo(6)
    expect(first).toEqual(second)
    expect(first.stage).toBe('complete')
    expect(first.view).toBe('impact')
    expect(first.demoStep).toBe(6)

    // Stepping back replays from the initial fixture, not by undoing in place.
    const back = dischargeReducer(first, { type: 'PREVIOUS_GUIDE' })
    expect(back.demoStep).toBe(5)
    expect(back).toEqual(runGuidedTo(5))
  })

  it('keeps the guided step counter in lockstep even if sign-off lands early', () => {
    // The gate is reachable at guided step 2 (RESOLVE clears every lane). A
    // presenter who signs off there must not strand the guide counter.
    let state = dischargeReducer(initialState, { type: 'START_GUIDE' })
    state = dischargeReducer(state, { type: 'ADVANCE_GUIDE' }) // step 1: PREPARE
    state = dischargeReducer(state, { type: 'ADVANCE_GUIDE' }) // step 2: RESOLVE → gate
    expect(state.demoStep).toBe(2)
    expect(state.stage).toBe('gate')

    // Sign off at step 2 — the guide jumps forward to the payment beat.
    const approved = dischargeReducer(state, { type: 'GUIDED_APPROVE' })
    expect(approved.stage).toBe('billing')
    expect(approved.demoStep).toBe(4)
    expect(approved.view).toBe('patient')

    // Paying then advances to the releases beat, never stranding the counter.
    const paid = dischargeReducer(approved, { type: 'GUIDED_PAY' })
    expect(paid.stage).toBe('complete')
    expect(paid.demoStep).toBe(5)
  })

  it('enforces stage-ordered guards (KTD2)', () => {
    const prepared = dischargeReducer(initialState, { type: 'PREPARE' })
    const gate = dischargeReducer(prepared, { type: 'RESOLVE_DISCREPANCY' })

    // Pay before the doctor approves is a no-op.
    expect(dischargeReducer(gate, { type: 'PAY' })).toBe(gate)

    // Approve before all lanes are cleared is a no-op.
    expect(dischargeReducer(prepared, { type: 'DOCTOR_APPROVE' })).toBe(prepared)

    // Double approve is a no-op.
    const billing = dischargeReducer(gate, { type: 'DOCTOR_APPROVE' })
    expect(dischargeReducer(billing, { type: 'DOCTOR_APPROVE' })).toBe(billing)

    // Double pay is a no-op.
    const complete = dischargeReducer(billing, { type: 'PAY' })
    expect(dischargeReducer(complete, { type: 'PAY' })).toBe(complete)
  })

  it('keeps receipts append-only with sequential ids across the golden path', () => {
    const state = goldenPath()
    state.receipts.forEach((receipt, index) => {
      expect(receipt.id).toBe(`d${index + 1}`)
    })
    // The order never rewrites earlier entries.
    expect(state.receipts[0].title).toBe('Fit-for-discharge order received')
    expect(state.receipts.length).toBeGreaterThan(10)
  })
})
