import { useState, useRef, useEffect } from 'react';

/**
 * Multi-select dropdown for practice areas.
 * Props:
 *   options   – [{ group, areas[] }] (grouped) OR ['string', ...] (flat)
 *   selected  – string[] of selected area names
 *   onChange  – (selected: string[]) => void
 *   error     – string
 *   loading   – bool
 */
export default function PracticeAreaSelect({ options = [], selected = [], onChange, error, loading }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Normalise: grouped array → [{ group, areas }], flat → [{ group: null, areas }]
  const isGrouped = options.length > 0 && typeof options[0] === 'object' && Array.isArray(options[0].areas);
  const groups = isGrouped
    ? options
    : [{ group: null, areas: options.map((o) => (typeof o === 'string' ? o : o.name || o._id)) }];

  const toggle = (area) => {
    const next = selected.includes(area)
      ? selected.filter((s) => s !== area)
      : [...selected, area];
    onChange(next);
  };

  const removeTag = (area, e) => {
    e.stopPropagation();
    onChange(selected.filter((s) => s !== area));
  };

  const q = search.toLowerCase();
  const filteredGroups = groups
    .map((g) => ({ ...g, areas: g.areas.filter((a) => a.toLowerCase().includes(q)) }))
    .filter((g) => g.areas.length > 0);

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <div
        onClick={() => setOpen((p) => !p)}
        className={`min-h-[42px] w-full border rounded-lg px-3 py-2 text-sm cursor-pointer flex flex-wrap gap-1.5 items-center transition
          ${error ? 'border-red-400 bg-red-50' : open ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-300 bg-white hover:border-blue-400'}`}
      >
        {loading ? (
          <span className="text-gray-400 text-xs flex items-center gap-1">
            <svg className="animate-spin w-3 h-3" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Loading...
          </span>
        ) : selected.length === 0 ? (
          <span className="text-gray-400">Select practice areas...</span>
        ) : (
          selected.map((area) => (
            <span key={area} className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">
              {area}
              <button type="button" onClick={(e) => removeTag(area, e)} className="hover:text-red-500 leading-none">✕</button>
            </span>
          ))
        )}
        <span className="ml-auto text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 flex flex-col">
          <div className="p-2 border-b border-gray-100">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div className="overflow-y-auto flex-1">
            {filteredGroups.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No results found</p>
            ) : (
              filteredGroups.map(({ group, areas }) => (
                <div key={group || '_flat'}>
                  {group && (
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide px-3 pt-3 pb-1">
                      {group}
                    </p>
                  )}
                  {areas.map((area) => {
                    const checked = selected.includes(area);
                    return (
                      <div
                        key={area}
                        onClick={() => toggle(area)}
                        className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer text-sm transition
                          ${checked ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-700'}`}
                      >
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition
                          ${checked ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                          {checked && <span className="text-white text-xs leading-none">✓</span>}
                        </div>
                        {area}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {selected.length > 0 && (
            <div className="p-2 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-400">{selected.length} selected</span>
              <button type="button" onClick={() => onChange([])} className="text-xs text-red-500 hover:underline">Clear all</button>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><span>⚠</span>{error}</p>}
    </div>
  );
}
