import { BRAND_IDENTITY } from '../data/brand.js';
import { SecondaryButton } from '../components/ui/index.js';

const CORE_PILLARS = [
  {
    index: '01',
    title: 'Software Development',
    description:
      'Building clean, dependable applications with strong architectural thinking and attention to detail.',
  },
  {
    index: '02',
    title: 'Artificial Intelligence',
    description:
      'Exploring intelligent systems and emerging technologies that expand what modern software can do.',
  },
  {
    index: '03',
    title: 'Digital Experiences',
    description:
      'Turning ambitious ideas into expressive, responsive and meaningful interactive products.',
  },
];

/**
 * Restrained editorial band directly below the hero introducing Hari's core focus
 * strictly derived from his provided statement — zero fabricated projects or stats.
 */
export function NextChapterBand({ onReplayEntrance }) {
  return (
    <section
      id="overview"
      aria-labelledby="focus-heading"
      className="relative border-t border-off-white/10 bg-deep-black py-20 sm:py-28"
    >
      <div className="editorial-container">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="type-eyebrow flex items-center gap-3 text-ink-muted">
              <span className="inline-block h-px w-6 bg-electric-red" aria-hidden="true" />
              <span>02 — Focus &amp; Direction</span>
            </p>
            <h2
              id="focus-heading"
              className="type-section mt-4 max-w-[16ch] text-off-white"
            >
              Built Around Curiosity &amp; Craft.
            </h2>
          </div>

          <p className="max-w-[44ch] text-sm leading-relaxed text-ink-muted sm:text-base">
            {BRAND_IDENTITY.statement}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {CORE_PILLARS.map((pillar) => (
            <div key={pillar.index} className="pillar-item flex flex-col gap-3 pt-6">
              <span className="font-mono text-xs tracking-[0.2em] text-electric-red">
                {pillar.index}
              </span>
              <h3 className="type-title text-off-white">{pillar.title}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-off-white/10 pt-10 sm:flex-row sm:items-center">
          <div>
            <p className="type-eyebrow text-ink-muted">Next Chapter</p>
            <p className="mt-2 font-display text-2xl font-bold tracking-[0.08em] text-off-white uppercase sm:text-3xl">
              To Be Continued<span className="text-electric-red">...</span>
            </p>
          </div>

          {onReplayEntrance && (
            <SecondaryButton onClick={onReplayEntrance}>
              Return to Entrance Doors
            </SecondaryButton>
          )}
        </div>
      </div>
    </section>
  );
}
