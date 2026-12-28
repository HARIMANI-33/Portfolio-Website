import { cn } from '../../utils/cn.js';

/**
 * Editorial navigation link with hairline reveal underline and optional index numeral.
 */
export function NavLink({
  href,
  active = false,
  index,
  className,
  children,
  ...props
}) {
  return (
    <a
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn('nav-link', className)}
      {...props}
    >
      {index !== undefined && (
        <span
          className="font-mono text-[0.6875rem] tracking-[0.12em] text-electric-red"
          aria-hidden="true"
        >
          {index}
        </span>
      )}
      <span>{children}</span>
    </a>
  );
}
