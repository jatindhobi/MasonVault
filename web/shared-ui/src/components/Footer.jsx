import React from 'react';

/**
 * Refined minimalist footer for MasonVault client websites.
 */
export function Footer({
  brandName = 'MasonVault',
  description = 'Bespoke ceremonial regalia, solid brass lodgeware, and archival supplies crafted with enduring precision.',
  columns = [],
  year = new Date().getFullYear(),
  className = '',
}) {
  return (
    <footer className={`border-t border-gold/25 bg-navy text-cream ${className}`.trim()}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className={columns.length > 0 ? 'md:col-span-5' : 'md:col-span-12'}>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/50 bg-navy-800 text-gold-400">
                <svg
                  className="h-3.5 w-3.5"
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
              <span className="font-serif text-lg font-semibold tracking-wide text-cream">
                {brandName}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/65">
              {description}
            </p>
          </div>

          {columns.length > 0 && (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
              {columns.map((col) => (
                <div key={col.title}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-400">
                    {col.title}
                  </h3>
                  <ul className="mt-3.5 space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href || '#'}
                          onClick={(e) => {
                            if (link.onClick) {
                              e.preventDefault();
                              link.onClick(e);
                            }
                          }}
                          className="text-sm text-cream/70 transition-colors hover:text-cream"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-cream/55 sm:flex-row">
          <p>&copy; {year} {brandName}. All rights reserved.</p>
          <p>Handcrafted Regalia &amp; Lodge Registry</p>
        </div>
      </div>
    </footer>
  );
}
