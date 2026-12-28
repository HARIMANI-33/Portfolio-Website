import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS } from '../data/portfolio.js';
import { ProjectArtwork } from '../components/projects/ProjectArtwork.jsx';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Distinct editorial showcase for Hari's three verified GitHub projects.
 * Alternates layout rhythm (left visual / right visual / full-width monolith)
 * so no two entries feel like identical template cards.
 */
export function ProjectsSection() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('[data-project-item]', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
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

  const [agroflow, cybershield, bloodDonation] = PROJECTS;

  return (
    <section
      id="projects"
      ref={sectionRef}
      aria-labelledby="projects-heading"
      className="relative border-t border-off-white/10 bg-deep-black py-24 sm:py-32"
    >
      <div className="editorial-container">
        <p className="type-eyebrow flex items-center gap-3 text-ink-muted">
          <span className="inline-block h-px w-8 bg-electric-red" aria-hidden="true" />
          <span>04 — Selected Repositories</span>
        </p>

        <h2
          id="projects-heading"
          className="serif-masthead mt-5 text-[clamp(2.4rem,1.2rem+5.8vw,5.75rem)]"
        >
          Projects
        </h2>

        {/* Ref 2 clinical 3-column metadata bar */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-y border-off-white/12 py-5 sm:grid-cols-3">
          <div>
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-ink-muted uppercase">
              Featured
            </p>
            <p className="mt-1 font-mono text-xs text-off-white uppercase">
              03 Public Repositories
            </p>
          </div>
          <div className="sm:text-center">
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-ink-muted uppercase">
              Source
            </p>
            <p className="mt-1 font-mono text-xs text-off-white uppercase">
              github.com/HARIMANI-33
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-[0.65rem] tracking-[0.2em] text-ink-muted uppercase">
              Note
            </p>
            <p className="mt-1 font-mono text-xs text-off-white uppercase">
              Built while learning
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-20 sm:gap-24">
          {/* Project 01 — AgroFlow (Visual Left, Editorial Right) */}
          <article
            data-project-item
            className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <a
              href={agroflow.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${agroflow.title} repository on GitHub`}
              className="project-stage block lg:col-span-7"
            >
              <ProjectArtwork type={agroflow.visualType} />
            </a>

            <div className="flex flex-col items-start gap-4 lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.22em] text-electric-red uppercase">
                {agroflow.index} / {agroflow.category}
              </p>
              <h3 className="font-display text-3xl font-bold tracking-tight text-off-white sm:text-4xl">
                {agroflow.title}
              </h3>
              <p className="max-w-[44ch] text-base leading-relaxed text-ink-muted">
                {agroflow.description}
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {agroflow.tech.map((t) => (
                  <span
                    key={t}
                    className="border border-off-white/14 bg-charcoal/40 px-3 py-1 font-mono text-[0.6875rem] tracking-[0.12em] text-off-white/88 uppercase"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <a
                href={agroflow.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-chamfer mt-4 inline-flex min-h-11 items-center gap-3 bg-crimson-red px-6 py-2.5 font-mono text-xs font-semibold tracking-[0.16em] text-off-white uppercase no-underline transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:bg-off-white focus-visible:text-deep-black focus-visible:outline-none"
              >
                <span>View on GitHub</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
            </div>
          </article>

          <div className="editorial-rule" aria-hidden="true" />

          {/* Project 02 — CyberShield (Editorial Left, Visual Right) */}
          <article
            data-project-item
            className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <div className="order-2 flex flex-col items-start gap-4 lg:order-1 lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.22em] text-electric-red uppercase">
                {cybershield.index} / {cybershield.category}
              </p>
              <h3 className="font-display text-3xl font-bold tracking-tight text-off-white sm:text-4xl">
                {cybershield.title}
              </h3>
              <p className="max-w-[44ch] text-base leading-relaxed text-ink-muted">
                {cybershield.description}
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {cybershield.tech.map((t) => (
                  <span
                    key={t}
                    className="border border-off-white/14 bg-charcoal/40 px-3 py-1 font-mono text-[0.6875rem] tracking-[0.12em] text-off-white/88 uppercase"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <a
                href={cybershield.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-chamfer mt-4 inline-flex min-h-11 items-center gap-3 bg-crimson-red px-6 py-2.5 font-mono text-xs font-semibold tracking-[0.16em] text-off-white uppercase no-underline transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:bg-off-white focus-visible:text-deep-black focus-visible:outline-none"
              >
                <span>View on GitHub</span>
                <span aria-hidden="true">&nearr;</span>
              </a>
            </div>

            <a
              href={cybershield.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${cybershield.title} repository on GitHub`}
              className="project-stage order-1 block lg:order-2 lg:col-span-7"
            >
              <ProjectArtwork type={cybershield.visualType} />
            </a>
          </article>

          <div className="editorial-rule" aria-hidden="true" />

          {/* Project 03 — Blood Donation Management System (Wide Feature Monolith) */}
          <article data-project-item className="group flex flex-col gap-8">
            <a
              href={bloodDonation.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${bloodDonation.title} repository on GitHub`}
              className="project-stage block w-full"
            >
              <ProjectArtwork type={bloodDonation.visualType} />
            </a>

            <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-3 lg:col-span-7">
                <p className="font-mono text-xs tracking-[0.22em] text-electric-red uppercase">
                  {bloodDonation.index} / {bloodDonation.category}
                </p>
                <h3 className="font-display text-3xl font-bold tracking-tight text-off-white sm:text-4xl">
                  {bloodDonation.title}
                </h3>
                <p className="max-w-[56ch] text-base leading-relaxed text-ink-muted">
                  {bloodDonation.description}
                </p>
              </div>

              <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  {bloodDonation.tech.map((t) => (
                    <span
                      key={t}
                      className="border border-off-white/14 bg-charcoal/40 px-3 py-1 font-mono text-[0.6875rem] tracking-[0.12em] text-off-white/88 uppercase"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <a
                  href={bloodDonation.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-chamfer inline-flex min-h-11 items-center gap-3 bg-crimson-red px-6 py-2.5 font-mono text-xs font-semibold tracking-[0.16em] text-off-white uppercase no-underline transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:bg-off-white focus-visible:text-deep-black focus-visible:outline-none"
                >
                  <span>View on GitHub</span>
                  <span aria-hidden="true">&nearr;</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
