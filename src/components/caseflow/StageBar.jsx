import { STAGES, STAGE_ORDER } from './constants';

export default function StageBar({ current }) {
  const ci = STAGE_ORDER.indexOf(current);
  return (
    <div className="flex items-center overflow-x-auto pb-1">
      {STAGES.map((s, i) => {
        const done   = i < ci;
        const active = i === ci;
        return (
          <div key={s.key} className="flex items-center shrink-0">
            <div className="flex flex-col items-center">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition
                ${done   ? 'bg-emerald-500 border-emerald-500 text-white'
                : active ? 'bg-slate-800 border-slate-800 text-white'
                :          'bg-white border-slate-200 text-slate-300'}`}>
                {done ? '✓' : s.icon}
              </div>
              <p className={`text-xs mt-1 whitespace-nowrap
                ${active ? 'text-slate-800 font-semibold' : done ? 'text-emerald-600' : 'text-slate-300'}`}>
                {s.label}
              </p>
            </div>
            {i < STAGES.length - 1 && (
              <div className={`h-0.5 w-8 mx-1 mb-4 ${i < ci ? 'bg-emerald-400' : 'bg-slate-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
