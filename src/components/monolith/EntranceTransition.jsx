import { cn } from '../../utils/cn.js';

/**
 * Subtle dark cinematic veil easing the final handoff into the live homepage
 * without flashing or reloading the page.
 */
export function EntranceTransition({ active = false }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 z-30 bg-deep-black transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-200',
        active ? 'opacity-100' : 'opacity-0'
      )}
    />
  );
}
