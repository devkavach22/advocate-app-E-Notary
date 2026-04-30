import StageBar from './StageBar';
import VideoCallPanel    from './stages/VideoCallPanel';
import RequirementsPanel from './stages/RequirementsPanel';
import ReVerifyPanel     from './stages/ReVerifyPanel';
import ESignPanel        from './stages/ESignPanel';
import NotaryPanel       from './stages/NotaryPanel';

const PANELS = {
  video_scheduled: VideoCallPanel,
  video_done:      RequirementsPanel,
  docs_required:   RequirementsPanel,
  re_verify:       ReVerifyPanel,
  esign:           ESignPanel,
  notary:          NotaryPanel,
  completed:       NotaryPanel,
};

export default function CaseModal({ cas, onClose, onUpdate }) {
  if (!cas) return null;

  const Panel = PANELS[cas.stage];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-slate-800 font-bold text-base">{cas.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{cas.practiceArea}</span>
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">{cas.category}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none shrink-0">✕</button>
        </div>

        {/* Stage bar */}
        <div className="px-6 py-4 border-b border-slate-100 overflow-x-auto">
          <StageBar current={cas.stage} />
        </div>

        {/* User info */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold shrink-0">
            {cas.userName[0]}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">{cas.userName}</p>
            <p className="text-xs text-slate-400">{cas.userEmail} · +91 {cas.userMobile}</p>
          </div>
        </div>

        {/* Active stage panel */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {Panel
            ? <Panel cas={cas} onUpdate={onUpdate} />
            : <p className="text-slate-400 text-sm text-center py-8">No actions required at this stage.</p>
          }
        </div>
      </div>
    </div>
  );
}
