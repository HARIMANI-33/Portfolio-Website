import { BrandMark } from './BrandMark.jsx';
import { PROFILE } from '../../data/portfolio.js';

/**
 * Ultra-minimal dark editorial footer matching Reference 1/2 corner restraint.
 */
export function Footer() {
  return (
    <footer className="border-t border-off-white/10 bg-deep-black">
      <div className="editorial-container flex flex-wrap items-center justify-between gap-4 py-8">
        <div className="flex items-center gap-3">
          <BrandMark className="h-5 w-6" />
          <p className="font-mono text-[0.6875rem] tracking-[0.2em] text-ink-muted uppercase">
            {PROFILE.fullName}
          </p>
        </div>

        <p className="font-mono text-[0.6875rem] tracking-[0.2em] text-off-white/75 uppercase">
          {PROFILE.tagline}
        </p>
      </div>
    </footer>
  );
}
