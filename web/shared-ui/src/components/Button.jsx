import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-navy text-cream hover:bg-navy-800 focus-visible:ring-navy border border-transparent shadow-sm',
  secondary:
    'bg-gold text-cream hover:bg-gold-700 focus-visible:ring-gold border border-transparent shadow-sm',
  outline:
    'bg-transparent text-navy border border-navy/25 hover:border-navy hover:bg-navy hover:text-cream focus-visible:ring-navy',
  ghost:
    'bg-transparent text-navy/80 hover:text-navy hover:bg-navy/5 focus-visible:ring-navy border border-transparent',
  danger:
    'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-600 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-xs tracking-wide',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm tracking-wide',
};

/**
 * Minimalist MasonVault button component.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${variantCls} ${sizeCls} ${className}`.trim()}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
