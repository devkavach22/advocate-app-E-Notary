import { useState } from 'react';
import VideoCall from '../../dashboard/VideoCall';

export default function VideoCallPanel({ cas, onUpdate }) {
  const [showCall, setShowCall] = useState(false);
  const vc = cas.videoCall || {};

  const handleCallDone = (notes) => {
    onUpdate(cas._id, {
      stage: 'video_done',
      videoCall: { ...vc, notes, completedAt: new Date().toISOString() },
    });
    // TODO: dispatch API
  };

  // Check if scheduled call is today/now (within 15 min window)
  const isCallTime = () => {
    if (!vc.date || !vc.time) return false;
    const scheduled = new Date(`${vc.date}T${vc.time}`);
    const diff = (scheduled - new Date()) / 60000;
    return diff <= 15 && diff >= -60;
  };

  const isFutureCall = () => {
    if (!vc.date || !vc.time) return false;
    return new Date(`${vc.date}T${vc.time}`) > new Date(Date.now() + 15 * 60000);
  };

  const isScheduled = vc.date && vc.time && vc.roomId;
  console.log(isScheduled,"isScheduled");
  

  return (
    <div className="space-y-4">

      {/* ── Scheduled future call — reminder banner ── */}
      {isScheduled && isFutureCall() && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-4 space-y-3">
          <div className="flex items-start gap-3">
            <span className="text-2xl shrink-0">📅</span>
            <div>
              <p className="text-sm font-bold text-blue-800">Call Scheduled</p>
              <p className="text-sm text-blue-700 mt-0.5">
                {new Date(`${vc.date}T${vc.time}`).toLocaleString('en-IN', {
                  weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
                {vc.duration && ` · ${vc.duration} min`}
              </p>
              <p className="text-xs text-blue-500 font-mono mt-1">Room: {vc.roomId}</p>
            </div>
          </div>

          {/* User notified badge */}
          {vc.notified && (
            <div className="flex items-center gap-2 bg-white border border-blue-200 rounded-lg px-3 py-2">
              <span className="text-emerald-500 text-sm">✓</span>
              <p className="text-xs text-slate-600">
                <span className="font-semibold">{cas.userName}</span> has been notified about this call.
              </p>
            </div>
          )}

          {/* Countdown */}
          <div className="bg-white border border-blue-200 rounded-lg px-3 py-2 flex items-center gap-2">
            <span className="text-amber-500">⏰</span>
            <p className="text-xs text-slate-600">
              You'll be able to join the call on{' '}
              <span className="font-semibold text-slate-800">
                {new Date(`${vc.date}T${vc.time}`).toLocaleDateString('en-IN', {
                  weekday: 'short', day: '2-digit', month: 'short',
                })}
              </span>
              . Come back then to start the call.
            </p>
          </div>

          <button onClick={() => setShowCall(true)}
            className="w-full py-2 border border-blue-300 text-blue-700 text-xs font-semibold rounded-xl hover:bg-blue-100 transition">
            Reschedule
          </button>
        </div>
      )}

      {/* ── Call time — join now banner ── */}
      {isScheduled && isCallTime() && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-4 space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div>
              <p className="text-sm font-bold text-emerald-800">It's call time!</p>
              <p className="text-xs text-emerald-600">
                Your call with <span className="font-semibold">{cas.userName}</span> is scheduled now.
              </p>
            </div>
          </div>
          <button onClick={() => setShowCall(true)}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition active:scale-95 flex items-center justify-center gap-2">
            🎥 Join Call Now
          </button>
        </div>
      )}

      {/* ── No call scheduled yet ── */}
      {!isScheduled && (
        <div className="space-y-3">
          {vc.notes && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Previous Notes</p>
              <p className="text-sm text-slate-700">{vc.notes}</p>
            </div>
          )}
          <button onClick={() => setShowCall(true)}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl transition active:scale-95 flex items-center justify-center gap-2">
            <span>📅</span> Schedule Video Call
          </button>
        </div>
      )}

      {showCall && (
        <VideoCall cas={cas} onClose={() => setShowCall(false)} onCallDone={handleCallDone} />
      )}
    </div>
  );
}
