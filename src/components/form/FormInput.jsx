import Field from './Field';

/**
 * FormInput — labeled input (text / number / date / time / password / email …)
 *
 * Props:
 *   label         string   — field label
 *   name          string   — input id & name
 *   value         string   — controlled value
 *   onChange      fn       — change handler
 *   error         string   — error message
 *   required      bool     — show asterisk
 *   type          string   — input type (default: 'text')
 *   placeholder   string   — placeholder text
 *   className     string   — extra class on wrapper div
 *   inputClass    string   — fully override input className
 *   baseClass     string   — base input classes (merged with error state)
 *   errorInputClass string — input class when error present
 *   normalInputClass string — input class when no error
 *   labelClass    string   — override label className
 *   errorClass    string   — override error text className
 *   ...rest                — any native input attribute (maxLength, min, max, disabled …)
 */
export default function FormInput({
  label,
  name,
  value,
  onChange,
  error,
  required,
  type = 'text',
  placeholder,
  className,
  inputClass,
  baseClass = 'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition',
  errorInputClass = 'border-red-400 focus:ring-red-200 bg-red-50',
  normalInputClass = 'border-gray-300 focus:ring-blue-200',
  labelClass,
  errorClass,
  ...rest
}) {
  const resolvedInputClass =
    inputClass ?? `${baseClass} ${error ? errorInputClass : normalInputClass}`;

  return (
    <Field
      label={label}
      error={error}
      required={required}
      className={className}
      labelClass={labelClass}
      errorClass={errorClass}
    >
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={resolvedInputClass}
        {...rest}
      />
    </Field>
  );
}
