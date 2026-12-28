import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CONTACT_LINKS, PROFILE } from '../data/portfolio.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Reference 2–inspired closing atmospheric void:
 * Glowing crimson horizon ring casting stepped dark floor reflections beneath
 * a monumental metallic-silver serif masthead and working direct contact rows.
 */
export function ContactSection({ onReplayEntrance }) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-contact-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback safely: mailto link right beside button remains functional
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative overflow-clip border-t border-off-white/10 bg-deep-black py-28 sm:py-36"
    >
      {/* Ref 2 atmospheric crimson ring & stepped dark floor reflections */}
      <div
        className="portal-horizon-ring pointer-events-none absolute top-[18%] left-1/2 -z-10 h-[28rem] w-[min(92vw,34rem)] -translate-x-1/2 rounded-full opacity-42"
        aria-hidden="true"
      />
      <div
        className="obsidian-steps pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-52 opacity-40"
        aria-hidden="true"
      />

      <div className="editorial-container relative z-10">
        <p data-contact-reveal className="type-eyebrow flex items-center gap-3 text-ink-muted">
          <span className="inline-block h-px w-8 bg-electric-red" aria-hidden="true" />
          <span>06 — Direct Contact</span>
        </p>

        <h2
          id="contact-heading"
          data-contact-reveal
          className="serif-masthead mt-6 text-[clamp(2.5rem,1.2rem+6.4vw,6.25rem)]"
        >
          Let&rsquo;s Connect
        </h2>

        <p
          data-contact-reveal
          className="mt-6 max-w-[50ch] text-base leading-relaxed text-off-white/84 sm:text-lg"
        >
          Open to conversations about software development, artificial
          intelligence, learning opportunities and collaborating on meaningful
          projects.
        </p>

        {/* Clean working contact link rows */}
        <div data-contact-reveal className="mt-14 border-b border-off-white/12">
          {CONTACT_LINKS.map((item) => (
            <div
              key={item.id}
              className="contact-row flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center sm:py-7"
            >
              <div className="flex items-baseline gap-5">
                <span className="font-mono text-xs tracking-[0.2em] text-electric-red">
                  {item.index}
                </span>
                <div>
                  <p className="font-mono text-[0.65rem] tracking-[0.22em] text-ink-muted uppercase">
                    {item.label}
                  </p>
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    className="mt-1 inline-block font-display text-lg font-medium text-off-white no-underline transition-colors hover:text-electric-red sm:text-2xl"
                  >
                    {item.value}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-10 sm:pl-0">
                {item.id === 'email' && (
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-live="polite"
                    className="cursor-pointer border border-off-white/18 bg-charcoal/45 px-4 py-2 font-mono text-[0.6875rem] tracking-[0.16em] text-off-white uppercase transition-colors hover:border-electric-red"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                )}

                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  aria-label={`${item.external ? 'Open' : 'Email'} ${item.label}`}
                  className="cta-chamfer inline-flex min-h-10 items-center gap-2 bg-crimson-red px-5 py-2 font-mono text-[0.6875rem] font-semibold tracking-[0.18em] text-off-white uppercase no-underline transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:bg-off-white focus-visible:text-deep-black focus-visible:outline-none"
                >
                  <span>{item.external ? 'Open' : 'Write'}</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Closing cinematic whisper */}
        <div
          data-contact-reveal
          className="mt-20 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono text-[0.65rem] tracking-[0.26em] text-ink-muted uppercase">
              {PROFILE.identity}
            </p>
            <p className="serif-masthead mt-2 text-2xl sm:text-3xl">
              To Be Continued...
            </p>
          </div>

          {onReplayEntrance && (
            <button
              type="button"
              onClick={onReplayEntrance}
              className="cursor-pointer border border-off-white/22 bg-deep-black/70 px-6 py-3 font-mono text-xs font-medium tracking-[0.18em] text-off-white uppercase backdrop-blur-sm transition-colors duration-300 hover:border-electric-red hover:bg-crimson-red/25"
            >
              Return to AI Portal
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
