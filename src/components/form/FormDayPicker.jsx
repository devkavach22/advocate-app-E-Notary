/**
 * FormDayPicker — toggleable day-of-week selector
 *
 * Props:
 *   selected          string[]  — controlled selected days
 *   onChange          fn        — called with updated string[]
 *   error             string    — error message
 *   days              string[]  — list of day names (default: Mon–Sun)
 *   label             string    — field label (default: 'Available Days')
 *   required          bool      — show asterisk
 *   dayFormat         fn        — (day: string) => string display text (default: first 3 chars)
 *   className         string    — extra class on wrapper div
 *   labelClass        string    — override label className
 *   errorClass        string    — override error className
 *   activeClass       string    — button class when selected
 *   inactiveClass     string    — button class when not selected
 *   baseButtonClass   string    — base button classes
 */

const DEFAULT_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function FormDayPicker({
  selected = [],
  onChange,
  error,
  days = DEFAULT_DAYS,
  label = 'Available Days',
  required,
  dayFormat = (d) => d.slice(0, 3),
  className = '',
  labelClass = 'block text-sm font-medium text-gray-700 mb-2',
  errorClass = 'text-red-500 text-xs mt-1',
  baseButtonClass = 'px-3 py-1.5 rounded-lg text-xs font-medium border transition',
  activeClass = 'bg-blue-600 text-white border-blue-600',
  inactiveClass = 'bg-white text-gray-600 border-gray-300 hover:border-blue-400',
}) {
  const toggle = (day) =>
    onChange(selected.includes(day) ? selected.filter((d) => d !== day) : [...selected, day]);

  return (
    <div className={className}>
      <label className={labelClass}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => toggle(day)}
            className={`${baseButtonClass} ${selected.includes(day) ? activeClass : inactiveClass}`}
          >
            {dayFormat(day)}
          </button>
        ))}
      </div>
      {error && <p className={errorClass}>⚠ {error}</p>}
    </div>
  );
}
