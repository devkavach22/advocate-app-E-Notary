import StageBar from './StageBar';
import { STAGE_BADGE } from './constants';

export default function CaseCard({ cas, onManage }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <h3 className="text-slate-800 font-semibold text-sm">{cas.title}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{cas.practiceArea}</span>
            <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{cas.category}</span>
            <span className={`text-xs border px-2 py-0.5 rounded-lg font-medium capitalize ${STAGE_BADGE[cas.stage]}`}>
              {cas.stage.replace(/_/g, ' ')}
            </span>
          </div>
        </div>
        <span className="text-xs text-slate-400 shrink-0">Accepted {cas.acceptDate}</span>
      </div>

      <div className="flex items-center gap-2 mb-4 p-3 bg-slate-50 rounded-xl">
        <div className="w-7 h-7 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold shrink-0">
          {cas.userName[0]}
        </div>
        <div>
          <p className="text-slate-700 text-xs font-semibold">{cas.userName}</p>
          <p className="text-slate-400 text-xs">{cas.userEmail}</p>
        </div>
      </div>

      <div className="mb-4 overflow-x-auto">
        <StageBar current={cas.stage} />
      </div>

      <button onClick={() => onManage(cas)}
        className="w-full py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl hover:bg-slate-700 transition active:scale-95">
        Manage Case →
      </button>
    </div>
  );
}
