import { MONOLITH_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Distinctive chamfered crimson CTA button reusing brand tokens.
 * Focus ring sits on the outer wrapper so the chamfer clip-path never clips it.
 */
export function EnterButton({
  visible = false,
  disabled = false,
  isTransitioning = false,
  onClick,
  className,
}) {
  return (
    <div
      className={cn(
        'inline-block rounded-xs transition-[opacity,transform] delay-200 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-off-white motion-reduce:delay-0 motion-reduce:duration-150',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
        className
      )}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isTransitioning}
        aria-busy={isTransitioning}
        className="cta-chamfer inline-flex min-h-12 min-w-[14.5rem] cursor-pointer items-center justify-center gap-3 bg-crimson-red px-8 py-3.5 font-mono text-xs font-semibold tracking-[0.22em] text-off-white uppercase transition-[background-color,color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-off-white hover:text-deep-black focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-full bg-current transition-transform duration-300',
            isTransitioning && 'scale-125'
          )}
          aria-hidden="true"
        />
        <span>
          {isTransitioning ? MONOLITH_COPY.enteringLabel : MONOLITH_COPY.ctaLabel}
        </span>
        {!isTransitioning && <span aria-hidden="true">&rarr;</span>}
      </button>
    </div>
  );
}
