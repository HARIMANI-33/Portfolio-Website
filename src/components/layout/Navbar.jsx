import { useState } from 'react';
import { BrandMark } from './BrandMark.jsx';
import { PROFILE } from '../../data/portfolio.js';
import { cn } from '../../utils/cn.js';

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#journey', label: 'Journey' },
  { href: '#contact', label: 'Contact' },
];

/**
 * Full-width architectural header bar (Reference 1 structure):
 * Left monogram + status indicator, centered/right tracked nav links,
 * flush boxed dark utility button on the far right edge.
 */
export function Navbar({ onReplayEntrance }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-off-white/10 bg-deep-black/78 backdrop-blur-md">
      <div className="flex min-h-16 w-full items-stretch justify-between">
        {/* Left monogram + status */}
        <div className="flex items-center gap-5 px-5 sm:px-8">
          <a
            href="#home"
            aria-label={`${PROFILE.fullName} home`}
            className="flex items-center gap-3 no-underline"
          >
            <BrandMark className="h-6 w-8 transition-transform duration-300 hover:scale-105" />
          </a>

          <span
            className="hidden h-4 w-px bg-off-white/14 sm:inline-block"
            aria-hidden="true"
          />

          <p className="hidden items-center gap-2 font-mono text-[0.6875rem] tracking-[0.14em] text-ink-muted uppercase sm:flex">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-electric-red"
              aria-hidden="true"
            />
            <span>{PROFILE.degree}</span>
          </p>
        </div>

        {/* Desktop navigation + flush right action cell */}
        <div className="hidden items-stretch lg:flex">
          <nav
            aria-label="Primary"
            className="flex items-center gap-7 px-8"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link py-2 text-[0.6875rem] tracking-[0.2em]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {onReplayEntrance ? (
            <button
              type="button"
              onClick={onReplayEntrance}
              className="cursor-pointer border-l border-off-white/12 bg-charcoal/55 px-7 font-mono text-[0.6875rem] font-medium tracking-[0.2em] text-off-white uppercase transition-colors duration-300 hover:bg-crimson-red hover:text-off-white"
            >
              Replay Portal
            </button>
          ) : (
            <a
              href="#contact"
              className="flex items-center border-l border-off-white/12 bg-charcoal/55 px-7 font-mono text-[0.6875rem] font-medium tracking-[0.2em] text-off-white uppercase no-underline transition-colors duration-300 hover:bg-crimson-red"
            >
              Contact
            </a>
          )}
        </div>

        {/* Mobile / tablet toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-16 min-w-16 flex-col items-center justify-center gap-1.5 border-l border-off-white/12 bg-charcoal/30 text-off-white lg:hidden"
        >
          <span
            className={cn(
              'block h-px w-5 bg-off-white transition-transform duration-300',
              menuOpen && 'translate-y-[3.5px] rotate-45'
            )}
          />
          <span
            className={cn(
              'block h-px w-5 bg-electric-red transition-transform duration-300',
              menuOpen && '-translate-y-[3.5px] -rotate-45'
            )}
          />
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        id="mobile-nav-drawer"
        hidden={!menuOpen}
        className="border-t border-off-white/10 bg-deep-black/96 backdrop-blur-lg lg:hidden"
      >
        <nav
          aria-label="Mobile"
          className="flex flex-col divide-y divide-off-white/8 px-6 py-2"
        >
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center justify-between font-mono text-xs tracking-[0.2em] text-off-white/88 uppercase no-underline transition-colors hover:text-electric-red"
            >
              <span>{item.label}</span>
              <span className="text-[0.6875rem] text-electric-red" aria-hidden="true">
                0{idx + 1}
              </span>
            </a>
          ))}
          {onReplayEntrance && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onReplayEntrance();
              }}
              className="my-4 w-full cursor-pointer border border-off-white/18 bg-charcoal/50 py-3 font-mono text-xs font-medium tracking-[0.2em] text-off-white uppercase transition-colors hover:bg-crimson-red"
            >
              Replay Portal
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
