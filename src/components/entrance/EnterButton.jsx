import { PrimaryButton } from '../ui/index.js';
import { ENTRANCE_COPY } from '../../data/brand.js';
import { cn } from '../../utils/cn.js';

/**
 * Entrance call-to-action button reusing the Phase 02 PrimaryButton primitive.
 */
export function EnterButton({
  onClick,
  disabled = false,
  isOpening = false,
  className,
}) {
  return (
    <PrimaryButton
      size="lg"
      onClick={onClick}
      disabled={disabled || isOpening}
      aria-busy={isOpening}
      className={cn(
        'min-w-[11.5rem] tracking-[0.28em]',
        className
      )}
    >
      <span
        className={cn(
          'inline-block h-1.5 w-1.5 rounded-full bg-off-white transition-transform duration-300',
          isOpening && 'scale-125'
        )}
        aria-hidden="true"
      />
      <span>
        {isOpening ? ENTRANCE_COPY.openingLabel : ENTRANCE_COPY.enterLabel}
      </span>
    </PrimaryButton>
  );
}
