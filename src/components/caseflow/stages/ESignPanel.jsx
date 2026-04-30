import { useState } from 'react';

const SIGNERS = [
  { key: 'advocateSigned', label: 'Advocate Signature', desc: 'Your digital signature on the document' },
  { key: 'witnessSigned',  label: 'Witness Signature',  desc: 'Witness has signed the document' },
  { key: 'userSigned',     label: 'User Signature',     desc: 'User has e-signed the document' },
];

export default function ESignPanel({ cas, onUpdate }) {
  const [esign, setEsign] = useState(cas.esign);

  const toggle = (key) => {
    const updated = { ...esign, [key]: !esign[key] };
    setEsign(updated);
    onUpdate(cas._id, { esign: updated });
    // TODO: dispatch API
  };

  const allSigned = SIGNERS.every((s) => esign[s.key]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">All parties must sign before proceeding to notarization.</p>

      <div className="space-y-3">
        {SIGNERS.map((s) => (
          <div key={s.key} className={`flex items-center justify-between p-4 rounded-xl border transition
            ${esign[s.key] ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
            <div>
              <p className="text-sm font-semibold text-slate-800">{s.label}</p>
              <p className="text-xs text-slate-400">{s.desc}</p>
            </div>
            <button onClick={() => toggle(s.key)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition
                ${esign[s.key] ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
              {esign[s.key] ? '✓ Signed' : 'Mark Signed'}
            </button>
          </div>
        ))}
      </div>

      {allSigned && (
        <button onClick={() => onUpdate(cas._id, { stage: 'notary' })}
          className="w-full py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition active:scale-95">
          All Signed → Proceed to Notary
        </button>
      )}
    </div>
  );
}
