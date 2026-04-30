import { useState } from 'react';

export default function RequirementsPanel({ cas, onUpdate }) {
  const [req,   setReq]   = useState(cas.requirements || '');
  const [saved, setSaved] = useState(false);

  const save = () => {
    onUpdate(cas._id, { requirements: req });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    // TODO: dispatch API
  };

  const advance = () => onUpdate(cas._id, { stage: 're_verify', requirements: req });

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
          Document Requirements for User
        </label>
        <textarea rows={5} value={req} onChange={(e) => setReq(e.target.value)}
          placeholder={'List documents needed:\n1) Original sale deed\n2) NOC from society'}
          className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300 resize-none" />
        <p className="text-xs text-slate-400 mt-1">This will be sent to the user as a notification.</p>
      </div>

      {cas.userDocs?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">User Uploaded Documents</p>
          <div className="space-y-2">
            {cas.userDocs.map((d, i) => (
              <div key={i} className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                <span>📄</span>
                <span className="text-sm text-slate-700 flex-1 truncate">{d.name}</span>
                <a href={d.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 font-medium hover:underline">View</a>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={save}
          className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition">
          {saved ? '✓ Saved' : 'Save Requirements'}
        </button>
        {cas.userDocs?.length > 0 && (
          <button onClick={advance}
            className="px-4 py-2 bg-slate-800 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition active:scale-95">
            Proceed to Re-verification →
          </button>
        )}
      </div>
    </div>
  );
}
