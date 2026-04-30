/**
 * FormSection — section title + optional subtitle with bottom border
 *
 * Props:
 *   title         string   — section heading
 *   subtitle      string   — optional subtext
 *   className     string   — extra class on wrapper div
 *   titleClass    string   — override title className
 *   subtitleClass string   — override subtitle className
 *   dividerClass  string   — override wrapper/divider className
 */
export default function FormSection({
  title,
  subtitle,
  className,
  titleClass = 'text-base font-semibold text-gray-800',
  subtitleClass = 'text-xs text-gray-400 mt-0.5',
  dividerClass = 'mb-4 pb-2 border-b border-gray-100',
}) {
  return (
    <div className={`${dividerClass} ${className ?? ''}`}>
      <h3 className={titleClass}>{title}</h3>
      {subtitle && <p className={subtitleClass}>{subtitle}</p>}
    </div>
  );
}
