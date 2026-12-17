import React, { forwardRef, useId } from 'react';

/**
 * Clean minimalist form input styled with MasonVault design tokens.
 */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    id,
    required = false,
    className = '',
    inputClassName = '',
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = `${inputId}-helper`;

  return (
    <div className={`w-full ${className}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy/80"
        >
          {label}
          {required && <span className="ml-1 text-gold" aria-hidden="true">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? helperId : undefined}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy placeholder-navy/40 transition-all duration-150 focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-500 focus:border-red-600 focus:ring-red-100'
            : 'border-navy/15 hover:border-navy/30 focus:border-gold focus:ring-gold/15'
        } disabled:cursor-not-allowed disabled:bg-cream-100 ${inputClassName}`.trim()}
        {...props}
      />
      {(error || helperText) && (
        <p
          id={helperId}
          className={`mt-1.5 text-xs ${
            error ? 'font-medium text-red-700' : 'text-navy/60'
          }`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
});
