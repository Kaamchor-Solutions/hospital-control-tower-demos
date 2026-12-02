import type { OutreachState } from './demo'

export const processingLabel = (state: OutreachState) => {
  if (state.guidanceReady) return 'Approved demo pathway ready'
  if (['verified', 'corrected'].includes(state.languageReview)) return 'Language feedback ready'
  return ({
  language_ready: 'Doctor review required',
  waiting_to_upload: 'Waiting to upload',
  uploading: 'Uploading',
  upload_failed: 'Upload failed',
  retrying: 'Retrying',
  processing: 'Processing',
  processing_failed: 'Processing failed',
  feedback_ready: 'Feedback ready',
  }[state.processing])
}

export const referralProgress = (state: OutreachState) => {
  if (state.referral.milestone === 'outcome_returned') return 100
  if (['facility_accepted', 'scheduled', 'attended'].includes(state.referral.milestone)) return 78
  return state.referral.milestone === 'prepared' ? 24 : 48
}

export const leadershipMetrics = (state: OutreachState) => ({
  signals: state.signal.status === 'clinically_reviewed' ? 2 : 3,
  referralsClosed: state.referral.milestone === 'outcome_returned' ? 84 : 81,
  doctorQueue: ['verified', 'corrected'].includes(state.languageReview) ? 5 : 6,
  peopleReached: state.referral.milestone === 'outcome_returned' ? 1264 : 1241,
})
