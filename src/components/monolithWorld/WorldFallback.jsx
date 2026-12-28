import { cn } from '../../utils/cn.js';

/**
 * Graceful fallback scene shown ONLY when WebGL is unavailable or fails.
 */
export function WorldFallback({ isEntering = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-deep-black"
      aria-hidden="true"
    >
      {/* Cool skylight mist */}
      <div
        className="absolute inset-x-0 top-0 h-[55%]"
        style={{
          background:
            'radial-gradient(ellipse 52% 85% at 50% 0%, rgba(164,190,202,0.28) 0%, rgba(9,9,9,0) 75%)',
        }}
      />

      {/* Towering monolith silhouette with blazing left crimson seam */}
      <div
        className={cn(
          'absolute bottom-[20%] left-1/2 h-[66%] w-24 -translate-x-1/2 bg-[#0c0d10] transition-transform duration-700 sm:w-32',
          isEntering && 'scale-125 opacity-60'
        )}
        style={{
          clipPath: 'polygon(50% 0%, 100% 6%, 100% 100%, 0% 100%, 0% 6%)',
          boxShadow: '-12px 0 42px -6px rgba(227, 38, 54, 0.55)',
        }}
      >
        <div
          className="absolute inset-y-[6%] left-0 w-1 bg-electric-red"
          style={{
            boxShadow: '0 0 24px 6px rgba(227, 38, 54, 0.72)',
          }}
        />
      </div>

      {/* Wet floor reflection strip */}
      <div
        className="absolute inset-x-0 bottom-0 h-[20%] border-t border-off-white/8 bg-[#08090c]"
        style={{
          background:
            'radial-gradient(ellipse 22% 85% at 48% 0%, rgba(227,38,54,0.42) 0%, rgba(9,9,9,0.98) 72%)',
        }}
      />
    </div>
  );
}
