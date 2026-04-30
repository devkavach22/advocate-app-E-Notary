import { useRef, useState, useCallback } from 'react';

/**
 * PhotoCapture — upload a photo OR take a live selfie
 * Props:
 *   value    File|null
 *   onChange (File) => void
 *   error    string
 */
export default function PhotoCapture({ value, onChange, error }) {
  const fileRef = useRef();
  const videoRef = useRef();
  const canvasRef = useRef();

  const [mode, setMode] = useState('idle'); // idle | camera | preview
  const [stream, setStream] = useState(null);
  const [preview, setPreview] = useState(value ? URL.createObjectURL(value) : null);

  // ── Open webcam ───────────────────────────────────────
  const openCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      setStream(s);
      setMode('camera');
      // attach stream after DOM updates
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play();
        }
      }, 100);
    } catch {
      alert('Camera access denied or not available.');
    }
  };

  // ── Stop webcam ───────────────────────────────────────
  const stopCamera = useCallback(() => {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
  }, [stream]);

  // ── Capture frame ─────────────────────────────────────
  const capture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
      setPreview(URL.createObjectURL(blob));
      onChange(file);
      stopCamera();
      setMode('preview');
    }, 'image/jpeg', 0.92);
  };

  // ── File upload ───────────────────────────────────────
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onChange(file);
    setMode('preview');
  };

  // ── Remove photo ──────────────────────────────────────
  const remove = () => {
    stopCamera();
    setPreview(null);
    onChange(null);
    setMode('idle');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Profile Photo <span className="text-red-500">*</span>
      </label>

      {/* ── IDLE: choose upload or camera ── */}
      {mode === 'idle' && (
        <div className={`border-2 border-dashed rounded-xl p-5 text-center transition
          ${error ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-gray-50'}`}>
          <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <p className="text-xs text-gray-500 mb-3">Upload a photo or take a live selfie</p>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => fileRef.current.click()}
              className="flex items-center gap-1.5 border border-blue-300 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg text-xs font-medium transition">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Upload Photo
            </button>
            <button type="button" onClick={openCamera}
              className="flex items-center gap-1.5 border border-green-300 text-green-600 hover:bg-green-50 px-4 py-2 rounded-lg text-xs font-medium transition">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Take Selfie
            </button>
          </div>
        </div>
      )}

      {/* ── CAMERA: live webcam feed ── */}
      {mode === 'camera' && (
        <div className="border-2 border-green-400 rounded-xl overflow-hidden bg-black">
          <div className="relative">
            <video ref={videoRef} autoPlay playsInline muted
              className="w-full max-h-64 object-cover" />
            {/* face guide overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-36 h-44 border-2 border-white/60 rounded-full" />
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-gray-900">
            <button type="button" onClick={() => { stopCamera(); setMode('idle'); }}
              className="flex-1 border border-gray-500 text-gray-300 hover:bg-gray-700 py-2 rounded-lg text-xs transition">
              Cancel
            </button>
            <button type="button" onClick={capture}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="3" strokeWidth={2} />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
              Capture
            </button>
          </div>
        </div>
      )}

      {/* ── PREVIEW: show captured/uploaded photo ── */}
      {mode === 'preview' && preview && (
        <div className="border-2 border-green-400 rounded-xl overflow-hidden">
          <div className="relative">
            <img src={preview} alt="Profile" className="w-full max-h-64 object-cover" />
            <div className="absolute top-2 right-2">
              <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">✓ Photo set</span>
            </div>
          </div>
          <div className="flex gap-3 p-3 bg-gray-50 border-t border-gray-100">
            <button type="button" onClick={remove}
              className="flex-1 border border-red-300 text-red-500 hover:bg-red-50 py-2 rounded-lg text-xs transition">
              Remove
            </button>
            <button type="button" onClick={() => { remove(); setTimeout(openCamera, 100); }}
              className="flex-1 border border-green-300 text-green-600 hover:bg-green-50 py-2 rounded-lg text-xs transition">
              Retake
            </button>
            <button type="button" onClick={() => { remove(); setTimeout(() => fileRef.current.click(), 100); }}
              className="flex-1 border border-blue-300 text-blue-600 hover:bg-blue-50 py-2 rounded-lg text-xs transition">
              Re-upload
            </button>
          </div>
        </div>
      )}

      {/* hidden canvas for capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* hidden file input */}
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
        className="hidden" onChange={handleFile} />

      {error && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><span>⚠</span>{error}</p>}
      <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP · max 5MB · clear face photo required</p>
    </div>
  );
}
