import { cn } from '../../utils/cn.js';

/**
 * Graceful non-WebGL fallback displaying an abstract fragmented monolith
 * silhouette ONLY when WebGL is unavailable or GPU context is lost.
 */
export function MonolithFallback({ isTransitioning = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-deep-black lg:justify-end lg:pr-[16vw]"
      aria-hidden="true"
    >
      {/* Subtle vertical crimson backlight */}
      <div
        className="absolute h-[28rem] w-48 rounded-full transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(ellipse 60% 70% at 50% 50%, rgba(227,38,54,0.45) 0%, rgba(181,18,27,0.18) 45%, rgba(9,9,9,0) 78%)',
          filter: 'blur(26px)',
          opacity: isTransitioning ? 0.95 : 0.6,
        }}
      />

      {/* Abstract fractured monolith silhouettes parting cleanly on enter */}
      <div className="relative h-[22rem] w-44 sm:h-[26rem] sm:w-52">
        <div
          className={cn(
            'absolute top-0 left-1/2 h-16 w-28 -translate-x-1/2 border-b border-electric-red/80 bg-[#17171b] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
            isTransitioning && '-translate-y-20 opacity-40'
          )}
        />
        <div
          className={cn(
            'absolute top-20 left-2 h-32 w-18 border-r border-electric-red/80 bg-[#121215] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
            isTransitioning && '-translate-x-24 opacity-40'
          )}
        />
        <div
          className={cn(
            'absolute top-24 right-2 h-32 w-18 border-l border-electric-red/80 bg-[#1e1e24] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
            isTransitioning && 'translate-x-24 opacity-40'
          )}
        />
        <div
          className={cn(
            'absolute bottom-2 left-1/2 h-18 w-28 -translate-x-1/2 border-t border-electric-red/80 bg-[#17171b] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
            isTransitioning && 'translate-y-20 opacity-40'
          )}
        />
      </div>
    </div>
  );
}
