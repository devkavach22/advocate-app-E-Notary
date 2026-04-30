import { useRef } from 'react';

/**
 * FormFile — styled file upload with filename preview
 *
 * Props:
 *   label           string   — field label
 *   name            string   — input name
 *   value           File|null — controlled file value
 *   onChange        fn       — called with File|null
 *   error           string   — error message
 *   required        bool     — show asterisk on label
 *   accept          string   — accepted MIME/extensions (default: 'image/*,.pdf')
 *   hint            string   — hint text when no file selected
 *   className       string   — extra class on wrapper div
 *   labelClass      string   — override label className
 *   errorClass      string   — override error text className
 *   dropClass       string   — fully override drop-zone className
 *   baseDropClass   string   — base drop-zone classes
 *   errorDropClass  string   — drop-zone class when error
 *   successDropClass string  — drop-zone class when file selected
 *   idleDropClass   string   — drop-zone class when idle
 *   successTextClass string  — filename text class
 *   hintTextClass   string   — hint text class
 */
export default function FormFile({
  label,
  name,
  value,
  onChange,
  error,
  required,
  accept = 'image/*,.pdf',
  hint = 'Click to upload · JPG, PNG, PDF · max 5MB',
  className = '',
  labelClass = 'block text-sm font-medium text-gray-700 mb-1',
  errorClass = 'text-red-500 text-xs mt-1 flex items-center gap-1',
  dropClass,
  baseDropClass = 'border-2 border-dashed rounded-lg px-3 py-3 cursor-pointer text-center transition',
  errorDropClass = 'border-red-400 bg-red-50',
  successDropClass = 'border-green-400 bg-green-50',
  idleDropClass = 'border-gray-300 hover:border-blue-400 bg-gray-50',
  successTextClass = 'text-xs text-green-700 font-medium truncate',
  hintTextClass = 'text-xs text-gray-400',
}) {
  const ref = useRef();

  const resolvedDropClass =
    dropClass ??
    `${baseDropClass} ${error ? errorDropClass : value ? successDropClass : idleDropClass}`;

  return (
    <div className={className}>
      <label className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div onClick={() => ref.current.click()} className={resolvedDropClass}>
        {value ? (
          <p className={successTextClass}>✓ {value.name}</p>
        ) : (
          <p className={hintTextClass}>{hint}</p>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        name={name}
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files[0] || null)}
      />
      {error && (
        <p className={errorClass}>
          <span>⚠</span>{error}
        </p>
      )}
    </div>
  );
}
