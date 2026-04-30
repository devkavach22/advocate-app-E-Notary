import { useState } from 'react';

const MOCK_APPLICATIONS = [
  {
    _id: '1', title: 'Mutual Divorce Agreement', practiceArea: 'Family Law', category: 'Divorce',
    status: 'pending',
    createdAt: '2026-03-10T10:30:00Z',
    user: { name: 'Rahul Sharma', email: 'rahul@example.com', mobile: '9876543210' },
    filledFields: [
      { label: 'Petitioner Name', value: 'Rahul Sharma' },
      { label: 'Respondent Name', value: 'Priya Sharma' },
      { label: 'Marriage Date', value: '2018-05-12' },
      { label: 'Reason', value: 'Mutual consent and irreconcilable differences' },
    ],
  },
  {
    _id: '2', title: 'Property Sale Agreement', practiceArea: 'Property Law', category: 'Sale Deed',
    status: 'approved',
    createdAt: '2026-03-08T14:00:00Z',
    user: { name: 'Anita Verma', email: 'anita@example.com', mobile: '9123456789' },
    filledFields: [
      { label: 'Seller Name', value: 'Anita Verma' },
      { label: 'Buyer Name', value: 'Suresh Kumar' },
      { label: 'Property Address', value: '12, MG Road, Bangalore' },
      { label: 'Sale Amount', value: '₹45,00,000' },
    ],
    notarizedDoc: null,
  },
  {
    _id: '3', title: 'Affidavit of Identity', practiceArea: 'General', category: 'Affidavit',
    status: 'rejected',
    createdAt: '2026-03-05T09:15:00Z',
    user: { name: 'Mohan Das', email: 'mohan@example.com', mobile: '9988776655' },
    filledFields: [
      { label: 'Full Name', value: 'Mohan Das' },
      { label: 'Father Name', value: 'Ram Das' },
      { label: 'Address', value: 'Sector 12, Noida' },
    ],
    remarks: 'Documents are incomplete. Please resubmit with valid ID proof.',
  },
];

const STATUS_STYLES = {
  pending:  'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
};

function ApplicationDetailModal({ app, onClose, onApprove, onReject }) {
  const [remarks, setRemarks]   = useState('');
  const [uploading, setUploading] = useState(false);
  const [docFile, setDocFile]   = useState(null);
  const [action, setAction]     = useState(null); // 'approve' | 'reject'

  if (!app) return null;

  const handleApprove = () => {
    setAction('approve');
    onApprove(app._id, remarks, docFile);
  };

  const handleReject = () => {
    if (!remarks.trim()) return;
    setAction('reject');
    onReject(app._id, remarks);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-slate-800 font-bold text-base">{app.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{app.practiceArea}</span>
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{app.category}</span>
              <span className={`text-xs border px-2 py-0.5 rounded-lg font-medium ${STATUS_STYLES[app.status]}`}>
                {app.status}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none shrink-0">✕</button>
        </div>

        {/* User info */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100">
          <p className="text-xs text-slate-400 font-medium mb-0.5">Submitted by</p>
          <p className="text-sm text-slate-800 font-semibold">{app.user.name}</p>
          <p className="text-xs text-slate-400">{app.user.email} · +91 {app.user.mobile}</p>
        </div>

        {/* Filled fields */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Filled Fields</p>
          {app.filledFields.map((f) => (
            <div key={f.label} className="bg-slate-50 rounded-xl px-4 py-3">
              <p className="text-xs text-slate-400 font-medium">{f.label}</p>
              <p className="text-sm text-slate-800 font-medium mt-0.5">{f.value || '—'}</p>
            </div>
          ))}

          {/* Existing remarks */}
          {app.remarks && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
              <p className="text-xs text-red-400 font-medium mb-0.5">Previous Remarks</p>
              <p className="text-sm text-red-700">{app.remarks}</p>
            </div>
          )}

          {/* Actions — only for pending */}
          {app.status === 'pending' && (
            <div className="space-y-3 pt-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Actions</p>

              {/* Upload notarized doc */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Upload Notarized / Stamped Document
                </label>
                <label className={`flex items-center gap-3 border-2 border-dashed rounded-xl px-4 py-3 cursor-pointer transition
                  ${docFile ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-slate-400 bg-slate-50'}`}>
                  <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className={`text-sm ${docFile ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                    {docFile ? `✓ ${docFile.name}` : 'Click to upload · PDF, JPG, PNG · max 10MB'}
                  </span>
                  <input type="file" className="hidden" accept=".pdf,image/*"
                    onChange={(e) => setDocFile(e.target.files[0] || null)} />
                </label>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Remarks <span className="text-slate-400 text-xs font-normal">(required for rejection)</span>
                </label>
                <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add remarks or notes for the applicant..."
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 transition resize-none" />
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        {app.status === 'pending' && (
          <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
            <button onClick={handleReject} disabled={!remarks.trim()}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl border border-red-200 text-red-600
                hover:bg-red-50 transition disabled:opacity-40 disabled:cursor-not-allowed">
              Reject
            </button>
            <button onClick={handleApprove}
              className="flex-1 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 text-white
                hover:bg-slate-700 transition active:scale-95">
              Approve
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Applications() {
  const [apps, setApps]         = useState(MOCK_APPLICATIONS);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter]     = useState('all');

  const handleApprove = (id, remarks, docFile) => {
    setApps((p) => p.map((a) => a._id === id ? { ...a, status: 'approved', remarks } : a));
    setSelected(null);
    // TODO: dispatch API action
  };

  const handleReject = (id, remarks) => {
    setApps((p) => p.map((a) => a._id === id ? { ...a, status: 'rejected', remarks } : a));
    setSelected(null);
    // TODO: dispatch API action
  };

  const filtered = filter === 'all' ? apps : apps.filter((a) => a.status === filter);

  const counts = {
    all: apps.length,
    pending: apps.filter((a) => a.status === 'pending').length,
    approved: apps.filter((a) => a.status === 'approved').length,
    rejected: apps.filter((a) => a.status === 'rejected').length,
  };

  return (
    <>
      <ApplicationDetailModal
        app={selected}
        onClose={() => setSelected(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      <div className="w-full space-y-4">
        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold border transition capitalize
                ${filter === f
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
              {f} <span className="ml-1 opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 px-6 py-16 text-center text-slate-400 text-sm">
            No applications found.
          </div>
        )}

        {filtered.map((app) => (
          <div key={app._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <h3 className="text-slate-800 font-semibold text-sm">{app.title}</h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{app.practiceArea}</span>
                  <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{app.category}</span>
                  <span className={`text-xs border px-2 py-0.5 rounded-lg font-medium ${STATUS_STYLES[app.status]}`}>
                    {app.status}
                  </span>
                </div>
              </div>
              <span className="text-xs text-slate-400 shrink-0">
                {new Date(app.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>

            {/* User row */}
            <div className="flex items-center gap-2 mb-4 p-3 bg-slate-50 rounded-xl">
              <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold shrink-0">
                {app.user.name[0]}
              </div>
              <div className="min-w-0">
                <p className="text-slate-700 text-xs font-semibold">{app.user.name}</p>
                <p className="text-slate-400 text-xs">{app.user.email} · +91 {app.user.mobile}</p>
              </div>
            </div>

            {/* Fields preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              {app.filledFields.slice(0, 4).map((f) => (
                <div key={f.label} className="bg-slate-50 rounded-lg px-3 py-2">
                  <p className="text-xs text-slate-400">{f.label}</p>
                  <p className="text-xs text-slate-700 font-medium truncate">{f.value}</p>
                </div>
              ))}
            </div>

            {/* Remarks if rejected */}
            {app.remarks && app.status === 'rejected' && (
              <div className="mb-3 px-3 py-2 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-xs text-red-400 font-medium">Remarks</p>
                <p className="text-xs text-red-700 mt-0.5">{app.remarks}</p>
              </div>
            )}

            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button onClick={() => setSelected(app)}
                className="flex-1 text-xs font-semibold py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition">
                View Details
              </button>
              {app.status === 'pending' && (
                <button onClick={() => setSelected(app)}
                  className="flex-1 text-xs font-semibold py-2 rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition active:scale-95">
                  Review
                </button>
              )}
              {app.status === 'approved' && !app.notarizedDoc && (
                <button onClick={() => setSelected(app)}
                  className="flex-1 text-xs font-semibold py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition active:scale-95">
                  Upload Document
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
