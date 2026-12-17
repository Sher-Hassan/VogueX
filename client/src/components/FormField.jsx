// Label + input (or select) + error message, styled like the mockups.
// Any extra props (type, value, onChange, placeholder...) go to the input.
export default function FormField({ id, label, error, labelExtra, className = '', children, ...inputProps }) {
  const border = error ? 'border-danger' : 'border-line-strong focus:border-ink';
  const fieldClass = `h-[52px] w-full border bg-white text-[15px] outline-none ${border}`;

  return (
    <div className={`flex flex-col gap-[7px] ${className}`}>
      <div className="flex justify-between">
        <label htmlFor={id} className="text-[13.5px] font-medium">
          {label}
        </label>
        {labelExtra}
      </div>
      {children ? (
        // a <select> with its <option>s
        <select id={id} className={`${fieldClass} px-3`} aria-invalid={!!error} {...inputProps}>
          {children}
        </select>
      ) : (
        <input id={id} className={`${fieldClass} px-4`} aria-invalid={!!error} {...inputProps} />
      )}
      {error && <span className="text-[13px] text-danger">{error}</span>}
    </div>
  );
}
