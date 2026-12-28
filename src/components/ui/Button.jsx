import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-[0.7rem]',
  md: 'px-6 py-3',
  lg: 'px-8 py-3.5 text-[0.8rem]',
};

/**
 * Foundational action button (renders as <button> by default, or <a> via `as="a"`).
 */
export function Button({
  as = 'button',
  variant = 'primary',
  size = 'md',
  type,
  className,
  children,
  ...props
}) {
  const Component = as;
  const isNativeButton = Component === 'button';

  return (
    <Component
      type={isNativeButton ? (type ?? 'button') : undefined}
      className={cn(
        'btn-base',
        VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export function PrimaryButton(props) {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props) {
  return <Button variant="secondary" {...props} />;
}
