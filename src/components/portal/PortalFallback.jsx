import { cn } from '../../utils/cn.js';

/**
 * Graceful non-WebGL fallback shown ONLY when WebGL is unavailable or context is lost.
 */
export function PortalFallback({ isEntering = false }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden bg-deep-black"
      aria-hidden="true"
    >
      {/* Concentric CSS fallback portal rings */}
      <div
        className={cn(
          'relative flex aspect-square w-[min(86vw,34rem)] items-center justify-center rounded-full border border-charcoal transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-150',
          isEntering && 'scale-125'
        )}
        style={{
          background:
            'radial-gradient(circle, rgba(227,38,54,0.32) 0%, rgba(181,18,27,0.18) 38%, rgba(9,9,9,0.94) 70%)',
          boxShadow: '0 0 90px -10px rgba(181, 18, 27, 0.5)',
        }}
      >
        <div
          className={cn(
            'aspect-square w-[84%] rounded-full border border-crimson-red/65 transition-transform duration-700',
            isEntering ? 'scale-110 rotate-45' : ''
          )}
        />
        <div
          className="absolute aspect-square w-[68%] rounded-full border border-electric-red/75"
          style={{
            boxShadow: '0 0 38px rgba(227, 38, 54, 0.45) inset',
          }}
        />
        <div
          className={cn(
            'absolute aspect-square w-[54%] rounded-full bg-deep-black/85 transition-opacity duration-500',
            isEntering && 'opacity-20'
          )}
          style={{
            background: isEntering
              ? 'radial-gradient(circle, rgba(255,224,224,0.7) 0%, rgba(227,38,54,0.8) 45%, rgba(9,9,9,0) 100%)'
              : 'radial-gradient(circle, rgba(181,18,27,0.22) 0%, rgba(9,9,9,0.92) 72%)',
          }}
        />
      </div>
    </div>
  );
}
