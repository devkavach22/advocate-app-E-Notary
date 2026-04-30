import { useState } from 'react';

export default function ReVerifyPanel({ cas, onUpdate }) {
  const [note, setNote] = useState('');

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Review documents uploaded by the user and verify they meet requirements.</p>

      {cas.userDocs?.length > 0 ? (
        <div className="space-y-2">
          {cas.userDocs.map((d, i) => (
            <div key={i} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
              <span>📄</span>
              <span className="text-sm text-slate-700 flex-1 truncate">{d.name}</span>
              <a href={d.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 font-medium hover:underline">View</a>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          Waiting for user to upload documents...
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
          Notes (if requesting more docs)
        </label>
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)}
          placeholder="Describe what additional documents are needed..."
          className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 resize-none" />
      </div>

      <div className="flex gap-2">
        <button onClick={() => onUpdate(cas._id, { stage: 'docs_required', requirements: note })}
          disabled={!note.trim()}
          className="px-4 py-2 border border-amber-300 text-amber-700 text-sm font-semibold rounded-xl hover:bg-amber-50 transition disabled:opacity-40">
          Request More Docs
        </button>
        <button onClick={() => onUpdate(cas._id, { stage: 'esign' })}
          className="px-4 py-2 bg-slate-800 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition active:scale-95">
          Docs Verified → Proceed to E-Sign
        </button>
      </div>
    </div>
  );
}
