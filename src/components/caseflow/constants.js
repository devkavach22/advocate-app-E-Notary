export const STAGES = [
  { key: 'accepted',        label: 'Accepted',          icon: '✓'  },
  { key: 'video_scheduled', label: 'Video Scheduled',   icon: '📅' },
  { key: 'video_done',      label: 'Consultation Done', icon: '🎥' },
  { key: 'docs_required',   label: 'Docs Required',     icon: '📄' },
  { key: 're_verify',       label: 'Re-verification',   icon: '🔍' },
  { key: 'esign',           label: 'E-Sign',            icon: '✍️' },
  { key: 'notary',          label: 'Notary',            icon: '🔏' },
  { key: 'completed',       label: 'Completed',         icon: '🏁' },
];

export const STAGE_ORDER = STAGES.map((s) => s.key);

export const STAGE_BADGE = {
  video_scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  video_done:      'bg-purple-50 text-purple-700 border-purple-200',
  docs_required:   'bg-amber-50 text-amber-700 border-amber-200',
  re_verify:       'bg-orange-50 text-orange-700 border-orange-200',
  esign:           'bg-indigo-50 text-indigo-700 border-indigo-200',
  notary:          'bg-slate-100 text-slate-700 border-slate-200',
  completed:       'bg-emerald-50 text-emerald-700 border-emerald-200',
  accepted:        'bg-teal-50 text-teal-700 border-teal-200',
};

export const STAGE_FILTERS = [
  'all', 'video_scheduled', 'video_done', 'docs_required',
  're_verify', 'esign', 'notary', 'completed',
];

console.log(STAGE_FILTERS,"stagefilters");


export const MOCK_CASES = [
  {
    _id: 'c1', submissionId: '69dc74c5ca2f7611ebc95af5',
    title: 'Criminal Bail Application Draft',
    practiceArea: 'Criminal', category: 'Cyber Crime',
    userName: 'LADOLA HEMANSHI ASHOKBHAI',
    userEmail: 'hemanshi@example.com', userMobile: '9876543210',
    acceptDate: '2026-04-13', stage: 'video_scheduled',
    videoCall: {}, requirements: '', userDocs: [],
    esign: { advocateSigned: false, witnessSigned: false, userSigned: false },
    notarized: false, finalDocUrl: '',
  },
  // {
  //   _id: 'c2', submissionId: '69d8fc0522ed099a9c9bcb3f',
  //   title: 'Property Sale Agreement',
  //   practiceArea: 'Property Law', category: 'Sale Deed',
  //   userName: 'Rahul Sharma',
  //   userEmail: 'rahul@example.com', userMobile: '9123456789',
  //   acceptDate: '2026-04-10', stage: 'docs_required',
  //   videoCall: { notes: 'Discussed property boundaries.' },
  //   requirements: 'Please upload: 1) Original sale deed 2) NOC from society',
  //   userDocs: [],
  //   esign: { advocateSigned: false, witnessSigned: false, userSigned: false },
  //   notarized: false, finalDocUrl: '',
  // },
  // {
  //   _id: 'c3', submissionId: '69d8fab222ed099a9c9bcb0e',
  //   title: 'Mutual Divorce Agreement',
  //   practiceArea: 'Family Law', category: 'Divorce',
  //   userName: 'Priya Mehta',
  //   userEmail: 'priya@example.com', userMobile: '9988776655',
  //   acceptDate: '2026-04-10', stage: 'esign',
  //   videoCall: { notes: 'Both parties agreed on terms.' },
  //   requirements: 'All documents verified.',
  //   userDocs: [{ name: 'marriage_certificate.pdf', url: '#' }, { name: 'id_proof.pdf', url: '#' }],
  //   esign: { advocateSigned: true, witnessSigned: false, userSigned: false },
  //   notarized: false, finalDocUrl: '',
  // },
];
