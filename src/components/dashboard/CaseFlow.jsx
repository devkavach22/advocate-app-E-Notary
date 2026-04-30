import { useState } from 'react';
import CaseCard  from '../caseflow/CaseCard';
import CaseModal from '../caseflow/CaseModal';
import { MOCK_CASES, STAGE_FILTERS } from '../caseflow/constants';

export default function CaseFlow() {
  const [cases,    setCases]    = useState(MOCK_CASES);
  const [selected, setSelected] = useState(null);
  const [filter,   setFilter]   = useState('all');

  const updateCase = (id, patch) => {
    setCases((p) => p.map((c) => c._id === id ? { ...c, ...patch } : c));
    setSelected((prev) => prev?._id === id ? { ...prev, ...patch } : prev);
    // TODO: dispatch API call
  };

  const filtered = filter === 'all' ? cases : cases.filter((c) => c.stage === filter);
 
  console.log(selected,"selected");
  

  return (
    <>
      <CaseModal cas={selected} onClose={() => setSelected(null)} onUpdate={updateCase} />

      <div className="max-w-4xl space-y-4">
        {/* Filter tabs */}
        <div className="flex gap-2 flex-wrap">
          {STAGE_FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition capitalize
                ${filter === f
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
              {f.replace(/_/g, ' ')}
              <span className="ml-1 opacity-60">
                ({f === 'all' ? cases.length : cases.filter((c) => c.stage === f).length})
              </span>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 px-6 py-16 text-center text-slate-400 text-sm">
            No cases at this stage.
          </div>
        )}

        {filtered.map((cas) => (
          <CaseCard key={cas._id} cas={cas} onManage={setSelected} />
        ))}
      </div>
    </>
  );
}
