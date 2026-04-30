import { useState, useRef, useEffect } from 'react';

function generateRoomId() {
  return 'room-' + Math.random().toString(36).slice(2, 8) + '-' + Date.now().toString(36);
}

// Control button (mic/camera/etc)
function ControlBtn({ on, onIcon, offIcon, onClick, danger }) {
  return (
    <button onClick={onClick}
      className={`w-12 h-12 rounded-full flex items-center justify-center text-lg transition active:scale-95
        ${danger
          ? 'bg-red-500 hover:bg-red-600 text-white'
          : on
            ? 'bg-slate-700 hover:bg-slate-600 text-white'
            : 'bg-slate-200 hover:bg-slate-300 text-slate-500'}`}>
      {on ? onIcon : offIcon}
    </button>
  );
}

// Single video tile
function VideoTile({ label, muted, videoOff, isLocal, stream }) {
  const ref = useRef();
  useEffect(() => {
    if (ref.current && stream) ref.current.srcObject = stream;
  }, [stream]);

  return (
    <div className="relative bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center aspect-video">
      {videoOff || !stream ? (
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full bg-slate-600 flex items-center justify-center text-white text-2xl font-bold">
            {label?.[0]?.toUpperCase() || '?'}
          </div>
          <p className="text-slate-400 text-xs">Camera off</p>
        </div>
      ) : (
        <video ref={ref} autoPlay playsInline muted={isLocal} className="w-full h-full object-cover" />
      )}
      <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
        <span className="bg-black/50 text-white text-xs px-2 py-0.5 rounded-lg">{label}</span>
        {muted && <span className="bg-red-500/80 text-white text-xs px-1.5 py-0.5 rounded-lg">Muted</span>}
      </div>
    </div>
  );
}

// Pre-call setup screen
function PreCallScreen({ roomId, userName, onJoin, onCancel }) {
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-5">
        <div className="text-center">
          <h2 className="text-white font-bold text-xl">Ready to join?</h2>
          <p className="text-slate-400 text-sm mt-1">Room: <span className="text-slate-300 font-mono">{roomId}</span></p>
        </div>

        <div className="relative bg-slate-800 rounded-2xl overflow-hidden aspect-video flex items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-full bg-slate-600 flex items-center justify-center text-white text-3xl font-bold">
              {userName?.[0]?.toUpperCase() || 'A'}
            </div>
            <p className="text-slate-400 text-sm">{cam ? 'Camera preview' : 'Camera off'}</p>
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-3">
            <ControlBtn on={mic} onIcon="Mic On" offIcon="Mic Off" onClick={() => setMic(!mic)} />
            <ControlBtn on={cam} onIcon="Cam On" offIcon="Cam Off" onClick={() => setCam(!cam)} />
          </div>
        </div>

        <div className="flex justify-center gap-6 text-sm">
          <span className={mic ? 'text-emerald-400' : 'text-red-400'}>{mic ? 'Mic on' : 'Mic off'}</span>
          <span className={cam ? 'text-emerald-400' : 'text-red-400'}>{cam ? 'Camera on' : 'Camera off'}</span>
        </div>

        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-3 border border-slate-600 text-slate-300 font-semibold rounded-xl hover:bg-slate-800 transition">
            Cancel
          </button>
          <button onClick={() => onJoin({ mic, cam })}
            className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition active:scale-95">
            Join Now
          </button>
        </div>
      </div>
    </div>
  );
}

// In-call screen
function InCallScreen({ roomId, localUser, remoteUser, onEnd }) {
  const [mic,          setMic]          = useState(true);
  const [cam,          setCam]          = useState(true);
  const [chat,         setChat]         = useState(false);
  const [messages,     setMessages]     = useState([
    { from: 'System', text: 'Call started. Waiting for participant to join...', time: new Date() },
  ]);
  const [msgInput,     setMsgInput]     = useState('');
  const [duration,     setDuration]     = useState(0);
  const [remoteJoined, setRemoteJoined] = useState(false); // TODO: set via socket event

  useEffect(() => {
    const t = setInterval(() => setDuration((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const sendMsg = () => {
    if (!msgInput.trim()) return;
    setMessages((p) => [...p, { from: localUser, text: msgInput.trim(), time: new Date() }]);
    setMsgInput('');
    // TODO: emit via socket
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col">

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-white text-sm font-semibold">Live · {fmt(duration)}</span>
          <span className="text-slate-400 text-xs font-mono">{roomId}</span>
        </div>
        <span className={`text-xs px-2 py-1 rounded-lg font-medium
          ${remoteJoined ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
          {remoteJoined ? 'Participant joined' : 'Waiting for participant...'}
        </span>
      </div>

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        <div className={`flex-1 p-4 grid gap-3 ${remoteJoined ? 'grid-cols-2' : 'grid-cols-1'} content-center`}>
          <VideoTile label={`${localUser} (You)`} muted={!mic} videoOff={!cam} isLocal stream={null} />
          {remoteJoined
            ? <VideoTile label={remoteUser} muted={false} videoOff={false} isLocal={false} stream={null} />
            : (
              <div className="flex items-center justify-center">
                <div className="text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-slate-700 flex items-center justify-center mx-auto">
                    <svg className="animate-spin w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  </div>
                  <p className="text-slate-400 text-sm">Waiting for {remoteUser} to join...</p>
                </div>
              </div>
            )
          }
        </div>

        {/* Chat sidebar */}
        {chat && (
          <div className="w-72 bg-slate-800 border-l border-slate-700 flex flex-col">
            <div className="px-4 py-3 border-b border-slate-700">
              <p className="text-white text-sm font-semibold">Chat</p>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {messages.map((m, i) => (
                <div key={i}>
                  {m.from === 'System' ? (
                    <p className="text-slate-500 text-xs text-center">{m.text}</p>
                  ) : (
                    <div className={`flex flex-col ${m.from === localUser ? 'items-end' : 'items-start'}`}>
                      <span className="text-slate-400 text-xs mb-0.5">{m.from}</span>
                      <div className={`px-3 py-2 rounded-xl text-sm max-w-[90%]
                        ${m.from === localUser ? 'bg-slate-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                        {m.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-700 flex gap-2">
              <input value={msgInput} onChange={(e) => setMsgInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMsg()}
                placeholder="Type a message..."
                className="flex-1 bg-slate-700 text-white text-sm rounded-xl px-3 py-2 focus:outline-none placeholder-slate-400" />
              <button onClick={sendMsg}
                className="w-9 h-9 bg-slate-600 hover:bg-slate-500 rounded-xl flex items-center justify-center text-white transition text-sm">
                Send
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-slate-800 border-t border-slate-700 px-6 py-4 flex items-center justify-center gap-4">
        <ControlBtn on={mic}  onIcon="Mic"    offIcon="Muted"  onClick={() => setMic(!mic)} />
        <ControlBtn on={cam}  onIcon="Camera" offIcon="No Cam" onClick={() => setCam(!cam)} />
        <ControlBtn on={chat} onIcon="Chat"   offIcon="Chat"   onClick={() => setChat(!chat)} />
        <button onClick={() => onEnd(duration)}
          className="w-14 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-bold flex items-center justify-center transition active:scale-95 ml-4">
          End
        </button>
      </div>
    </div>
  );
}

// Post-call notes screen
function PostCallScreen({ duration, onSave, onDiscard }) {
  const [notes, setNotes] = useState('');
  const fmt = (s) => `${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-2xl w-full max-w-md p-6 space-y-5">
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-white font-bold text-lg">Call Ended</h2>
          <p className="text-slate-400 text-sm mt-1">Duration: {fmt(duration)}</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Consultation Notes
          </label>
          <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Summary of discussion, action items, documents required, next steps..."
            className="w-full bg-slate-700 text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-500 resize-none placeholder-slate-500" />
        </div>

        <div className="flex gap-3">
          <button onClick={onDiscard}
            className="flex-1 py-2.5 border border-slate-600 text-slate-300 font-semibold rounded-xl hover:bg-slate-700 transition text-sm">
            Discard
          </button>
          <button onClick={() => onSave(notes)}
            className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition active:scale-95 text-sm">
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
}

// Main VideoCall component
// Props: cas, onClose, onCallDone(notes)
export default function VideoCall({ cas, onClose, onCallDone }) {
  const [screen,       setScreen]       = useState('schedule');
  const [roomId,       setRoomId]       = useState(cas?.videoCall?.roomId   || '');
  const [date,         setDate]         = useState(cas?.videoCall?.date     || '');
  const [time,         setTime]         = useState(cas?.videoCall?.time     || '');
  const [duration,     setDuration]     = useState(cas?.videoCall?.duration || '30');
  const [callDuration, setCallDuration] = useState(0);

  const today = new Date().toISOString().split('T')[0];

  const isCallTime = () => {
    if (!date || !time) return false;
    const diff = (new Date(`${date}T${time}`) - new Date()) / 60000;
    return diff <= 15 && diff >= -60;
  };

  const isFuture = () => {
    if (!date || !time) return false;
    return new Date(`${date}T${time}`) > new Date(Date.now() + 15 * 60000);
  };

  console.log(isFuture,"isFuture");
  console.log(isCallTime,"isCallTime");
  
  

  if (screen === 'schedule') {
    const isReady = date && time && roomId;
    const callNow = isReady && isCallTime();
    const future  = isReady && isFuture();

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>

          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-slate-800 font-bold text-base">Schedule Video Call</h2>
              <p className="text-slate-400 text-xs mt-0.5 truncate max-w-xs">{cas?.title}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="px-6 py-5 space-y-4">
            {/* User info */}
            <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
              <div className="w-9 h-9 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm shrink-0">
                {cas?.userName?.[0]}
              </div>
              <div>
                <p className="text-slate-800 text-sm font-semibold">{cas?.userName}</p>
                <p className="text-slate-400 text-xs">{cas?.userEmail}</p>
              </div>
            </div>

            {/* Room ID */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Room ID</label>
              <div className="flex gap-2">
                <input value={roomId} readOnly placeholder="Click Generate to create a room"
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm bg-slate-50 text-slate-700 font-mono" />
                <button onClick={() => setRoomId(generateRoomId())}
                  className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl hover:bg-slate-700 transition shrink-0">
                  Generate
                </button>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  Date <span className="text-red-400">*</span>
                </label>
                <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  Time <span className="text-red-400">*</span>
                </label>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-300" />
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Duration</label>
              <div className="flex gap-2 flex-wrap">
                {['15', '30', '45', '60', '90'].map((d) => (
                  <button key={d} onClick={() => setDuration(d)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition
                      ${duration === d
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}`}>
                    {d} min
                  </button>
                ))}
              </div>
            </div>

            {/* Future call info */}
            {future && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 space-y-1">
                <p className="text-sm font-semibold text-blue-800">
                  {new Date(`${date}T${time}`).toLocaleString('en-IN', {
                    weekday: 'long', day: '2-digit', month: 'short',
                    year: 'numeric', hour: '2-digit', minute: '2-digit',
                  })} · {duration} min
                </p>
                <p className="text-xs text-blue-600">
                  User will be notified immediately. You can join on the scheduled date.
                </p>
              </div>
            )}

            {/* Call time banner */}
            {callNow && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <p className="text-sm font-semibold text-emerald-700">It is call time — you can join now.</p>
                <p className="text-xs text-emerald-600 mt-0.5">The user has been notified to join.</p>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-slate-100 flex gap-3">
            <button onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 transition">
              Cancel
            </button>

            {future && (
              <button onClick={() => {
                  // TODO: POST /cases/:id/schedule-call { date, time, duration, roomId }
                  onClose();
                }}
                disabled={!isReady}
                className="flex-1 py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition disabled:opacity-40 active:scale-95">
                Save & Notify User
              </button>
            )}

            {callNow && (
              <button onClick={() => setScreen('preCall')}
                className="flex-1 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition active:scale-95">
                Join Call Now
              </button>
            )}

            {!future && !callNow && (
              <button disabled
                className="flex-1 py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-xl opacity-40">
                Fill all fields
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'preCall') {
    return (
      <PreCallScreen
        roomId={roomId}
        userName="Advocate"
        onJoin={() => setScreen('inCall')}
        onCancel={() => setScreen('schedule')}
      />
    );
  }

  if (screen === 'inCall') {
    return (
      <InCallScreen
        roomId={roomId}
        localUser="Advocate"
        remoteUser={cas?.userName || 'User'}
        onEnd={(dur) => { setCallDuration(dur || 0); setScreen('postCall'); }}
      />
    );
  }

  if (screen === 'postCall') {
    return (
      <PostCallScreen
        duration={callDuration}
        onSave={(notes) => { onCallDone?.(notes); onClose(); }}
        onDiscard={onClose}
      />
    );
  }

  return null;
}
