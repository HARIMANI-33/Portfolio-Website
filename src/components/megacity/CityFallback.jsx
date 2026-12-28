import { cn } from '../../utils/cn.js';

const FALLBACK_TOWERS = [
  { w: '6%', h: '28%', left: '6%' },
  { w: '8%', h: '48%', left: '14%' },
  { w: '7%', h: '64%', left: '24%' },
  { w: '9%', h: '42%', left: '34%' },
  { w: '7%', h: '54%', right: '34%' },
  { w: '9%', h: '68%', right: '22%' },
  { w: '8%', h: '44%', right: '12%' },
  { w: '6%', h: '30%', right: '4%' },
];

/**
 * Graceful non-WebGL CSS skyline fallback rendered ONLY when WebGL is unavailable.
 */
export function CityFallback({ isEntering = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-deep-black"
      aria-hidden="true"
    >
      {/* Horizon crimson ground glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 100%, rgba(181,18,27,0.45) 0%, rgba(9,9,9,0) 75%)',
        }}
      />

      {/* Minimal silhouette skyline towers */}
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 h-[62%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          isEntering && 'scale-125 opacity-60'
        )}
      >
        {FALLBACK_TOWERS.map((t, i) => (
          <div
            key={i}
            className="absolute bottom-0 border-t border-electric-red/50 bg-[#121317]"
            style={{
              width: t.w,
              height: t.h,
              left: t.left,
              right: t.right,
            }}
          />
        ))}
      </div>
    </div>
  );
}
