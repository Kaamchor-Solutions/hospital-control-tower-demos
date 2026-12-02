export const languageEvidence = {
  language: 'Bodo · Udalguri variety',
  audioLabel: 'SM-0207-community-report.m4a · 00:47 · simulated',
  originalTranscript: 'gwsw jwrabw, tham san nifrai. Angni mwjang nangou bungdeng.',
  originalText: 'Gwsw jor, tham dinor pora. Bhal nohoi buli koise.',
  englishTranslation: 'Fever is present; duration may be three days. The person says they are not improving.',
  verifiedTranslation: 'Fever for three days and not improving. Doctor review is required before urgency is set.',
}

export const fixedTimes = ['08:41', '08:42', '08:44', '08:47', '08:51', '09:02', '09:16', '09:34', '10:05', '11:20']

export const communities = [
  { name: 'Rowta cluster', district: 'Udalguri', reports: 9, language: 'Bodo', trend: '+38%', confidence: 'Reviewed' },
  { name: 'Boko river belt', district: 'Kamrup Rural', reports: 6, language: 'Assamese', trend: '+21%', confidence: 'Review due' },
  { name: 'Tamulpur villages', district: 'Tamulpur', reports: 4, language: 'Bodo', trend: 'Stable', confidence: 'Reviewed' },
]

export const leakageReasons = [
  { label: 'Transport barrier', value: 7 },
  { label: 'Capacity blocked', value: 5 },
  { label: 'Unable to reach', value: 4 },
  { label: 'Affordability concern', value: 3 },
  { label: 'Patient choice', value: 2 },
]
