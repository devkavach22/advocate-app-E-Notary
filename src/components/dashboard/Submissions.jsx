import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { acceptSubmission, rejectSubmission } from '../../store/templateSlice';

function Spin() {
  return (
    <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
    </svg>
  );
}

function SubmissionPreviewModal({ sub, onClose }) {
  if (!sub) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-slate-800 font-bold text-base">{sub.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{sub.practiceArea}</span>
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{sub.category}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none shrink-0">✕</button>
        </div>
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100">
          <p className="text-xs text-slate-500 font-medium">Submitted by</p>
          <p className="text-sm text-slate-700 font-semibold">{sub.userId?.fullName}</p>
          <p className="text-xs text-slate-400">{sub.userId?.email} · {sub.userId?.mobile}</p>
        </div>
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-3">
          {sub.filledFields?.map((f) => (
            <div key={f.fieldName} className="border-b border-slate-50 pb-3 last:border-0">
              <p className="text-xs text-slate-400 font-medium">{f.fieldName}</p>
              <p className="text-sm text-slate-800 font-medium mt-0.5">{f.value || '—'}</p>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 border-t border-slate-100 text-xs text-slate-400 text-right">
          {new Date(sub.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

const REJECT_REASONS = [
  'Documents are incomplete. Please upload a valid ID proof and re-submit.',
  'Information provided does not match the supporting documents.',
  'Signature or stamp is missing on the submitted document.',
  'Wrong template used. Please re-submit with the correct form.',
  'Document is expired or not valid.',
  'Illegible document. Please upload a clearer copy.',
  'Other',
];

function RejectModal({ sub, onConfirm, onClose }) {
  const [reason, setReason] = useState('');
  const [custom, setCustom] = useState('');
  const [loading, setLoading] = useState(false);

  if (!sub) return null;
  const finalReason = reason === 'Other' ? custom.trim() : reason;

  const handleConfirm = async () => {
    if (!finalReason) return;
    setLoading(true);
    await onConfirm(finalReason);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-slate-800 font-bold text-sm">Reject Submission</h2>
            <p className="text-slate-400 text-xs mt-0.5 truncate max-w-xs">{sub?.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Reason for rejection <span className="text-red-500">*</span>
            </label>
            <select value={reason} onChange={(e) => { setReason(e.target.value); setCustom(''); }}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition">
              <option value="">Select a reason...</option>
              {REJECT_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {reason === 'Other' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Custom reason</label>
              <textarea rows={3} value={custom} onChange={(e) => setCustom(e.target.value)}
                placeholder="Describe the reason..."
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition resize-none" />
            </div>
          )}
          {finalReason && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              <p className="text-xs text-slate-400 font-medium mb-1">Will be sent as:</p>
              <p className="text-xs text-slate-700">"{finalReason}"</p>
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition">Cancel</button>
          <button onClick={handleConfirm} disabled={!finalReason || loading}
            className="flex-1 py-2.5 text-sm font-semibold rounded-xl bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-40 flex items-center justify-center gap-2">
            {loading && <Spin />}
            Confirm Reject
          </button>
        </div>
      </div>
    </div>
  );
}

const STATUS_STYLE = {
  accepted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected:  'bg-red-50 text-red-600 border-red-200',
  submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  pending:   'bg-amber-50 text-amber-700 border-amber-200',
};

const TABS = [
  { key: 'all',      label: 'All' },
  { key: 'pending',  label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
];

const TAB_ACTIVE = {
  all:      'bg-slate-800 text-white border-slate-800',
  pending:  'bg-amber-400 text-slate-900 border-amber-400',
  accepted: 'bg-emerald-600 text-white border-emerald-600',
  rejected: 'bg-red-600 text-white border-red-600',
};

export default function Submissions({ list, loading }) {
  const dispatch = useDispatch();
  const [previewSub, setPreviewSub] = useState(null);
  const [rejectSub, setRejectSub]   = useState(null);
  const [actioning, setActioning]   = useState({});
  const [filter, setFilter]         = useState('all');

  const handleAccept = async (sub) => {
    setActioning((p) => ({ ...p, [sub._id]: 'accept' }));
    await dispatch(acceptSubmission(sub._id));
    setActioning((p) => ({ ...p, [sub._id]: null }));
  };

  const handleReject = async (reason) => {
    setActioning((p) => ({ ...p, [rejectSub._id]: 'reject' }));
    await dispatch(rejectSubmission({ submissionId: rejectSub._id, reason }));
    setActioning((p) => ({ ...p, [rejectSub._id]: null }));
    setRejectSub(null);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-40 text-slate-400 text-sm">Loading submissions...</div>
  );

  const all = list || [];

  const counts = {
    all:      all.length,
    pending:  all.filter((s) => s.status === 'pending' || s.status === 'submitted').length,
    accepted: all.filter((s) => s.status === 'accepted').length,
    rejected: all.filter((s) => s.status === 'rejected').length,
  };

  const filtered = filter === 'all'
    ? all
    : filter === 'pending'
      ? all.filter((s) => s.status === 'pending' || s.status === 'submitted')
      : all.filter((s) => s.status === filter);

  return (
    <>
      <SubmissionPreviewModal sub={previewSub} onClose={() => setPreviewSub(null)} />
      <RejectModal sub={rejectSub} onClose={() => setRejectSub(null)} onConfirm={handleReject} />

      <div className="space-y-4 w-full">
        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {TABS.map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition
                ${filter === key
                  ? TAB_ACTIVE[key]
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
              {label}
              <span className="ml-1.5 opacity-70">({counts[key]})</span>
            </button>
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 px-6 py-16 text-center text-slate-400 text-sm">
            No {filter === 'all' ? '' : filter} submissions found.
          </div>
        )}

        {/* Cards */}
        {filtered.map((sub) => {
          const isDone = sub.status === 'accepted' || sub.status === 'rejected';
          const isLoading = actioning[sub._id];
          return (
            <div key={sub._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-slate-800 font-semibold text-sm">{sub.title}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{sub.practiceArea}</span>
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{sub.category}</span>
                    <span className={`text-xs border px-2 py-0.5 rounded-lg font-medium ${STATUS_STYLE[sub.status] || STATUS_STYLE.pending}`}>
                      {sub.status}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(sub.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-4 p-3 bg-slate-50 rounded-xl">
                <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold shrink-0">
                  {sub.userId?.fullName?.[0] || '?'}
                </div>
                <div className="min-w-0">
                  <p className="text-slate-700 text-xs font-semibold truncate">{sub.userId?.fullName}</p>
                  <p className="text-slate-400 text-xs">{sub.userId?.email} · {sub.userId?.mobile}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                {sub.filledFields?.slice(0, 4).map((f) => (
                  <div key={f.fieldName} className="bg-slate-50 rounded-lg px-3 py-2">
                    <p className="text-xs text-slate-400 font-medium">{f.fieldName}</p>
                    <p className="text-sm text-slate-700 font-medium mt-0.5 truncate">{f.value || '—'}</p>
                  </div>
                ))}
                {sub.filledFields?.length > 4 && (
                  <div className="bg-slate-50 rounded-lg px-3 py-2 flex items-center justify-center">
                    <p className="text-xs text-slate-400">+{sub.filledFields.length - 4} more fields</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button onClick={() => setPreviewSub(sub)}
                  className="flex-1 text-xs font-medium px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition">
                  Preview
                </button>
                {!isDone ? (
                  <>
                    <button onClick={() => setRejectSub(sub)} disabled={!!isLoading}
                      className="flex-1 text-xs font-semibold px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition disabled:opacity-50 flex items-center justify-center gap-1">
                      {isLoading === 'reject' ? <Spin /> : null}
                      Reject
                    </button>
                    <button onClick={() => handleAccept(sub)} disabled={!!isLoading}
                      className="flex-1 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition disabled:opacity-50 active:scale-95 flex items-center justify-center gap-1">
                      {isLoading === 'accept' ? <Spin /> : null}
                      Accept
                    </button>
                  </>
                ) : (
                  <div className={`flex-1 text-xs font-semibold px-4 py-2 rounded-xl text-center border ${STATUS_STYLE[sub.status]}`}>
                    {sub.status === 'accepted' ? '✓ Accepted' : '✕ Rejected'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
