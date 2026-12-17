import React, { useEffect, useId } from 'react';

const MODAL_SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

/**
 * Minimalist editorial dialog modal.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer = null,
  size = 'md',
  closeOnOverlayClick = true,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = MODAL_SIZES[size] || MODAL_SIZES.md;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      onClick={() => {
        if (closeOnOverlayClick && onClose) {
          onClose();
        }
      }}
    >
      <div
        className={`w-full ${sizeClass} overflow-hidden rounded-2xl border border-navy/10 bg-cream-50 shadow-card`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-navy/10 bg-white px-6 py-5">
          <div>
            {title && (
              <h2 id={titleId} className="font-serif text-xl font-semibold text-navy">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-navy/60">{subtitle}</p>
            )}
          </div>
          {onClose && (
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="rounded-lg p-1.5 text-navy/50 transition-colors hover:bg-navy/5 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="px-6 py-5 text-navy">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-navy/10 bg-white px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
