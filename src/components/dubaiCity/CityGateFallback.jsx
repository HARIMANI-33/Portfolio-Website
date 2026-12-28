import { cn } from '../../utils/cn.js';

/**
 * Graceful non-WebGL CSS skyline fallback shown ONLY when WebGL is unavailable.
 */
export function CityGateFallback({ isEntering = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-deep-black"
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 bottom-0 h-[44%]"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 100%, rgba(181,18,27,0.42) 0%, rgba(9,9,9,0) 75%)',
        }}
      />
      <div
        className={cn(
          'absolute inset-x-0 bottom-0 flex h-[68%] items-end justify-center gap-3 px-4 transition-transform duration-700',
          isEntering && 'scale-125 opacity-60'
        )}
      >
        <div className="h-[46%] w-[10%] border-t border-off-white/25 bg-[#12151c]" />
        <div className="h-[64%] w-[11%] border-t border-electric-red/60 bg-[#171b24]" />
        <div className="h-[92%] w-[8%] border-t border-electric-red bg-[#1c212c]" />
        <div className="h-[68%] w-[12%] rounded-t-full border-t border-off-white/30 bg-[#171b24]" />
        <div className="h-[42%] w-[10%] border-t border-off-white/20 bg-[#12151c]" />
      </div>
    </div>
  );
}
