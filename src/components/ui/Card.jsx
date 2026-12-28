import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  surface: 'surface-card-default',
  elevated: 'surface-card-elevated',
  outline: 'surface-card-outline',
  accent: 'surface-card-accent',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-5 sm:p-6',
  md: 'p-6 sm:p-8',
  lg: 'p-8 sm:p-10',
};

/**
 * Reusable dark editorial container surface with container-query support.
 */
export function Card({
  as = 'div',
  variant = 'surface',
  padding = 'md',
  interactive = false,
  className,
  children,
  ...props
}) {
  const Component = as;

  return (
    <Component
      className={cn(
        'surface-card',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.surface,
        PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
        interactive && 'surface-card-interactive',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
