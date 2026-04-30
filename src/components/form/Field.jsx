/**
 * Field — label + children + error wrapper
 *
 * Props:
 *   label       string   — field label text
 *   error       string   — error message to display
 *   required    bool     — show red asterisk
 *   className   string   — extra class on wrapper div
 *   labelClass  string   — override label className
 *   errorClass  string   — override error className
 *   children    node
 */
export default function Field({
  label,
  error,
  required,
  className = '',
  labelClass = 'block text-sm font-medium text-gray-700 mb-1',
  errorClass = 'text-red-500 text-xs mt-1 flex items-center gap-1',
  children,
}) {
  return (
    <div className={className}>
      {label && (
        <label className={labelClass}>
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && (
        <p className={errorClass}>
          <span>⚠</span>{error}
        </p>
      )}
    </div>
  );
}
