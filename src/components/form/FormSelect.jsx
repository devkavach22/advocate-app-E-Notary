import Field from './Field';

/**
 * FormSelect — labeled select dropdown
 *
 * Props:
 *   label           string              — field label
 *   name            string              — select id & name
 *   value           string              — controlled value
 *   onChange        fn                  — change handler
 *   options         string[] | {value, label}[]
 *   error           string              — error message
 *   required        bool                — show asterisk
 *   placeholder     string              — first empty option text (default: 'Select')
 *   disabled        bool
 *   className       string              — extra class on wrapper div
 *   selectClass     string              — fully override select className
 *   baseClass       string              — base select classes
 *   errorSelectClass  string            — select class when error
 *   normalSelectClass string            — select class when no error
 *   disabledClass   string              — extra class when disabled
 *   labelClass      string              — override label className
 *   errorClass      string              — override error text className
 */
export default function FormSelect({
  label,
  name,
  value,
  onChange,
  options = [],
  error,
  required,
  placeholder = 'Select',
  disabled,
  className,
  selectClass,
  baseClass = 'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition',
  errorSelectClass = 'border-red-400 focus:ring-red-200 bg-red-50',
  normalSelectClass = 'border-gray-300 focus:ring-blue-200',
  disabledClass = 'opacity-60 cursor-not-allowed',
  labelClass,
  errorClass,
}) {
  const resolvedSelectClass =
    selectClass ??
    `${baseClass} ${error ? errorSelectClass : normalSelectClass} ${disabled ? disabledClass : ''}`;

  return (
    <Field
      label={label}
      error={error}
      required={required}
      className={className}
      labelClass={labelClass}
      errorClass={errorClass}
    >
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={resolvedSelectClass}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return <option key={val} value={val}>{lbl}</option>;
        })}
      </select>
    </Field>
  );
}
