import { cn } from '../../utils/cn.js';

/**
 * Editorial section heading with optional index marker, eyebrow label, and description.
 */
export function SectionHeading({
  as = 'h2',
  id,
  index,
  eyebrow,
  title,
  description,
  align = 'start',
  size = 'section',
  className,
  ...props
}) {
  const HeadingTag = as;
  const headingSizeClass =
    size === 'display'
      ? 'type-display'
      : size === 'hero'
        ? 'type-hero'
        : size === 'title'
          ? 'type-title'
          : 'type-section';

  const isCentered = align === 'center';

  return (
    <header
      className={cn(
        'flex flex-col gap-3',
        isCentered ? 'items-center text-center' : 'items-start text-start',
        className
      )}
      {...props}
    >
      {(eyebrow || index !== undefined) && (
        <p className="type-eyebrow flex items-center gap-3 text-ink-muted">
          <span
            className="inline-block h-px w-6 bg-electric-red"
            aria-hidden="true"
          />
          {index !== undefined && (
            <span className="text-electric-red" aria-hidden="true">
              {index}
            </span>
          )}
          {eyebrow && <span>{eyebrow}</span>}
        </p>
      )}

      <HeadingTag id={id} className={cn(headingSizeClass, 'max-w-[18ch]')}>
        {title}
      </HeadingTag>

      {description && (
        <p className={cn('type-lead mt-1 max-w-[60ch]', isCentered && 'mx-auto')}>
          {description}
        </p>
      )}
    </header>
  );
}
