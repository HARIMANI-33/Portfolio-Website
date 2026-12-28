import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  default:
    'bg-charcoal/70 text-off-white border border-off-white/14',
  crimson:
    'bg-crimson-red/24 text-off-white border border-crimson-red/60',
  electric:
    'bg-deep-black/90 text-off-white border border-electric-red/60',
  outline:
    'bg-transparent text-ink-muted border border-off-white/18',
};

const DOT_CLASSES = {
  default: 'bg-off-white/60',
  crimson: 'bg-crimson-red',
  electric: 'bg-electric-red',
  outline: 'bg-off-white/40',
};

/**
 * Compact technical label or status badge.
 */
export function Badge({
  variant = 'default',
  dot = false,
  mono = true,
  className,
  children,
  ...props
}) {
  return (
    <span
      className={cn(
        'ui-badge',
        mono ? 'font-mono' : 'font-sans',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default,
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'inline-block h-1.5 w-1.5 rounded-full',
            DOT_CLASSES[variant] ?? DOT_CLASSES.default
          )}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
}
