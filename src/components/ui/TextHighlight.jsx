import { cn } from '../../utils/cn.js';

const HIGHLIGHT_CLASSES = {
  electric: 'text-electric-red',
  crimson: 'text-crimson-red',
  underline: 'text-highlight-underline',
  mark: 'text-highlight-mark',
  muted: 'text-ink-muted',
};

/**
 * Controlled inline text emphasis for headlines and editorial prose.
 */
export function TextHighlight({
  as = 'span',
  variant = 'electric',
  className,
  children,
  ...props
}) {
  const Component = as;

  return (
    <Component
      className={cn(
        HIGHLIGHT_CLASSES[variant] ?? HIGHLIGHT_CLASSES.electric,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
