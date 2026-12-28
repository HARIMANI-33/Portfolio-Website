import { cn } from '../../utils/cn.js';

/**
 * Graceful non-WebGL fallback shown ONLY when WebGL is unavailable or fails.
 */
export function EntranceFallback({ isOpening = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-deep-black"
      aria-hidden="true"
    >
      {/* Portal glow revealed behind parting panels */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: isOpening ? 1 : 0.4,
          background:
            'radial-gradient(ellipse 46% 65% at 50% 50%, rgba(227,38,54,0.75) 0%, rgba(181,18,27,0.34) 40%, rgba(9,9,9,0) 78%)',
        }}
      />

      {/* Symmetrical fallback doors */}
      <div
        className={cn(
          'absolute inset-y-0 left-0 w-1/2 border-r border-electric-red/70 transition-transform duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          isOpening && '-translate-x-full'
        )}
        style={{
          background:
            'linear-gradient(110deg, #090909 0%, #19191c 58%, #242424 100%)',
        }}
      />
      <div
        className={cn(
          'absolute inset-y-0 right-0 w-1/2 border-l border-electric-red/70 transition-transform duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          isOpening && 'translate-x-full'
        )}
        style={{
          background:
            'linear-gradient(250deg, #090909 0%, #19191c 58%, #242424 100%)',
        }}
      />

      {/* Center seam glow */}
      <div
        className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-electric-red transition-opacity duration-500"
        style={{
          opacity: isOpening ? 0 : 0.9,
          boxShadow: '0 0 28px 6px rgba(227, 38, 54, 0.42)',
        }}
      />
    </div>
  );
}
