import { useReducer } from 'react'
import { GuidedDemoDock } from './components/GuidedDemoDock'
import { OutreachShell } from './components/OutreachShell'
import { initialState, outreachReducer } from './domain/demo'
import { DoctorReview } from './views/DoctorReview'
import { FieldCapture } from './views/FieldCapture'
import { LeadershipCockpit } from './views/LeadershipCockpit'
import { ReferralOperations } from './views/ReferralOperations'
import { SignalWorkspace } from './views/SignalWorkspace'

export default function OutreachApp() {
  const [state, dispatch] = useReducer(outreachReducer, initialState)
  return <OutreachShell state={state} dispatch={dispatch}>
    <div inert={state.guided ? true : undefined}>
      {state.view === 'leadership' && <LeadershipCockpit state={state} dispatch={dispatch} />}
      {state.view === 'signal' && <SignalWorkspace dispatch={dispatch} />}
      {state.view === 'field' && <FieldCapture state={state} dispatch={dispatch} />}
      {state.view === 'doctor' && <DoctorReview state={state} dispatch={dispatch} />}
      {state.view === 'referrals' && <ReferralOperations state={state} dispatch={dispatch} />}
    </div>
    <GuidedDemoDock state={state} dispatch={dispatch} />
  </OutreachShell>
}
