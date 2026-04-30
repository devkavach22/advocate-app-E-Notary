import { useState } from 'react';

export default function NotaryPanel({ cas, onUpdate }) {
  const [docFile,   setDocFile]   = useState(null);
  const [uploading, setUploading] = useState(false);
  const done = cas.notarized;

  const handleUpload = () => {
    if (!docFile) return;
    setUploading(true);
    // TODO: upload API
    setTimeout(() => {
      setUploading(false);
      onUpdate(cas._id, { notarized: true, stage: 'completed', finalDocUrl: URL.createObjectURL(docFile) });
    }, 1000);
  };

  if (done) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-6 text-center space-y-2">
        <p className="text-3xl">🏁</p>
        <p className="text-emerald-700 font-bold text-sm">Case Completed</p>
        <p className="text-emerald-600 text-xs">Notarized document uploaded and case is closed.</p>
        {cas.finalDocUrl && (
          <a href={cas.finalDocUrl} target="_blank" rel="noreferrer"
            className="inline-block mt-2 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition">
            Download Final Document
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Upload the notarized / stamped final document to complete the case.</p>

      <label className={`flex items-center gap-3 border-2 border-dashed rounded-xl px-4 py-4 cursor-pointer transition
        ${docFile ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-slate-400 bg-slate-50'}`}>
        <span className="text-2xl">📎</span>
        <div>
          <p className={`text-sm font-medium ${docFile ? 'text-emerald-700' : 'text-slate-500'}`}>
            {docFile ? `✓ ${docFile.name}` : 'Click to upload notarized document'}
          </p>
          <p className="text-xs text-slate-400">PDF, JPG, PNG · max 10MB</p>
        </div>
        <input type="file" className="hidden" accept=".pdf,image/*"
          onChange={(e) => setDocFile(e.target.files[0] || null)} />
      </label>

      <button onClick={handleUpload} disabled={!docFile || uploading}
        className="w-full py-2.5 bg-slate-800 text-white text-sm font-semibold rounded-xl hover:bg-slate-700
          transition active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2">
        {uploading && (
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
        )}
        {uploading ? 'Uploading...' : 'Upload & Complete Case'}
      </button>
    </div>
  );
}
