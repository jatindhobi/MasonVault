import React, { useState } from 'react';

/**
 * Clean, understated responsive header for MasonVault client applications.
 */
export function Header({
  brandName = 'MasonVault',
  subtitle,
  navLinks = [],
  actions = null,
  onBrandClick,
  className = '',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-gold/25 bg-navy/95 text-cream backdrop-blur-md ${className}`.trim()}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Mark */}
        <a
          href="#top"
          onClick={(e) => {
            if (onBrandClick) {
              e.preventDefault();
              onBrandClick(e);
            }
          }}
          className="group flex items-center gap-3 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-navy-800 text-gold-400 transition-colors group-hover:border-gold">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3L4 20h16L12 3zm0 5.5L8.2 17h7.6L12 8.5z"
              />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-lg font-semibold tracking-wide text-cream">
              {brandName}
            </span>
            {subtitle && (
              <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-400/90">
                {subtitle}
              </span>
            )}
          </div>
        </a>

        {/* Desktop navigation */}
        {navLinks.length > 0 && (
          <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href || '#'}
                onClick={(e) => {
                  if (link.onClick) {
                    e.preventDefault();
                    link.onClick(e);
                  }
                }}
                className={`relative py-1 text-sm transition-colors ${
                  link.active
                    ? 'font-medium text-cream after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:bg-gold-400'
                    : 'text-cream/70 hover:text-cream'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        {/* Actions & mobile toggle */}
        <div className="flex items-center gap-3">
          {actions && <div className="hidden items-center gap-2.5 md:flex">{actions}</div>}

          {(navLinks.length > 0 || actions) && (
            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-cream/80 transition-colors hover:bg-white/10 hover:text-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold md:hidden"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (navLinks.length > 0 || actions) && (
        <div className="border-t border-white/10 bg-navy-900 px-4 py-4 md:hidden">
          {navLinks.length > 0 && (
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href || '#'}
                  onClick={(e) => {
                    if (link.onClick) {
                      e.preventDefault();
                      link.onClick(e);
                    }
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    link.active
                      ? 'bg-white/10 font-medium text-gold-400'
                      : 'text-cream/80 hover:bg-white/5 hover:text-cream'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
          {actions && (
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              {actions}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
